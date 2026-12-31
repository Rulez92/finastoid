"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMasterEmailTaken } from "@/lib/admin/master-queries";

const statusSchema = z.enum(["active", "inactive", "deleted"]);

const masterInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().max(30).nullable(),
  country: z.string().trim().max(60).nullable(),
  region: z.string().trim().max(60).nullable(),
  tierId: z.string().uuid("Choose a tier"),
  notes: z.string().trim().max(2000).nullable(),
  status: z.enum(["active", "inactive"]),
});

export type MasterInput = z.infer<typeof masterInputSchema>;

export type MasterActionResult =
  | { success: true; masterId: string; warning?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

// Our own database triggers (duplicate email across roles) raise with this code.
const RAISE_EXCEPTION = "P0001";

async function checkTierAssignable(
  tierId: string,
  masterId?: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data: tier, error } = await supabase
    .from("master_tiers")
    .select("id, status")
    .eq("id", tierId)
    .maybeSingle();

  if (error) return `Could not verify the tier: ${error.message}`;
  if (!tier) return "That tier no longer exists.";
  if (tier.status === "active") return null;

  if (masterId) {
    const { data: current } = await supabase
      .from("masters")
      .select("tier_id")
      .eq("id", masterId)
      .maybeSingle();
    if (current?.tier_id === tierId) return null;
  }
  return "That tier is inactive. Choose an active tier.";
}

function invalid(error: z.ZodError): MasterActionResult {
  return {
    success: false,
    error: "Please fix the highlighted fields.",
    fieldErrors: error.flatten().fieldErrors as Record<string, string[]>,
  };
}

// The sign-in action checks profiles.status, so it must follow the master's
// status. "deleted" blocks the login the same way as "inactive".
async function syncProfileStatus(
  masterId: string,
  status: "active" | "inactive" | "deleted",
): Promise<string | null> {
  const admin = createAdminClient();

  const { data: m, error: readError } = await admin
    .from("masters")
    .select("profile_id")
    .eq("id", masterId)
    .maybeSingle();
  if (readError) return readError.message;
  if (!m?.profile_id) return null; // no login yet, nothing to block

  const { error } = await admin
    .from("profiles")
    .update({ status: status === "active" ? "active" : "inactive" })
    .eq("id", m.profile_id);
  return error ? error.message : null;
}

/* ------------------------------ Create ------------------------------ */

export async function createMaster(
  input: MasterInput,
): Promise<MasterActionResult> {
  await requireRole("admin");

  const parsed = masterInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  if (await isMasterEmailTaken(data.email)) {
    return {
      success: false,
      error: "A master with this email already exists.",
      fieldErrors: { email: ["Already in use"] },
    };
  }

  const tierError = await checkTierAssignable(data.tierId);
  if (tierError) {
    return { success: false, error: tierError, fieldErrors: { tierId: [tierError] } };
  }

  // The master row is created BEFORE the login, so the database email guard
  // can reject an email that already belongs to another role.
  const supabase = await createClient();
  const { data: master, error } = await supabase
    .from("masters")
    .insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      country: data.country,
      region: data.region,
      tier_id: data.tierId,
      notes: data.notes,
      status: data.status,
    })
    .select("id")
    .single();

  if (error || !master) {
    if (error?.code === RAISE_EXCEPTION) {
      return {
        success: false,
        error: error.message,
        fieldErrors: { email: [error.message] },
      };
    }
    return { success: false, error: `Could not create master: ${error?.message}` };
  }

  const invite = await inviteMasterUser(master.id, data.name, data.email);

  revalidatePath("/admin/masters");

  if (!invite.success) {
    return {
      success: true,
      masterId: master.id,
      warning: `Master created, but the invite failed (${invite.error}). Use "Resend invite" in the list.`,
    };
  }
  return { success: true, masterId: master.id };
}

/* ------------------------------ Invite ------------------------------ */

export async function inviteMasterUser(
  masterId: string,
  name: string,
  email: string,
): Promise<{ success: boolean; error?: string }> {
  await requireRole("admin");

  const admin = createAdminClient();

  const { data: invited, error: inviteError } =
    await admin.auth.admin.inviteUserByEmail(email, {
      data: { name, role: "master" },
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/accept`,
    });

  if (inviteError || !invited.user) {
    return { success: false, error: `Invite could not be sent: ${inviteError?.message}` };
  }

  const { error: metaError } = await admin.auth.admin.updateUserById(
    invited.user.id,
    { app_metadata: { role: "master" } },
  );
  if (metaError) {
    return { success: false, error: `Could not set master role: ${metaError.message}` };
  }

  const supabase = await createClient();
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: invited.user.id,
    role: "master",
    name,
    email,
    status: "active",
  });
  if (profileError) {
    return { success: false, error: `Could not create master profile: ${profileError.message}` };
  }

  const { error: linkError } = await supabase
    .from("masters")
    .update({ profile_id: invited.user.id })
    .eq("id", masterId);
  if (linkError) {
    return { success: false, error: `Could not link master account: ${linkError.message}` };
  }

  return { success: true };
}

/* ------------------------------ Update ------------------------------ */

// Email is the login identity, so it is never changed here.
export async function updateMaster(
  id: string,
  input: MasterInput,
): Promise<MasterActionResult> {
  await requireRole("admin");

  if (!z.string().uuid().safeParse(id).success) {
    return { success: false, error: "Invalid master." };
  }
  const parsed = masterInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const tierError = await checkTierAssignable(data.tierId, id);
  if (tierError) {
    return { success: false, error: tierError, fieldErrors: { tierId: [tierError] } };
  }

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("masters")
    .update({
      name: data.name,
      phone: data.phone,
      country: data.country,
      region: data.region,
      tier_id: data.tierId,
      notes: data.notes,
      status: data.status,
    })
    .eq("id", id)
    .select("id");

  if (error) return { success: false, error: `Could not update master: ${error.message}` };
  if (!updated || updated.length === 0) {
    return { success: false, error: "Master not found." };
  }

  const syncError = await syncProfileStatus(id, data.status);
  if (syncError) {
    return {
      success: false,
      error: `Saved, but the login status could not be updated: ${syncError}`,
    };
  }

  revalidatePath("/admin/masters");
  revalidatePath(`/admin/masters/${id}`);
  return { success: true, masterId: id };
}

/* ------------------------------ Status ------------------------------ */

export async function setMasterStatus(
  id: string,
  status: z.infer<typeof statusSchema>,
): Promise<MasterActionResult> {
  await requireRole("admin");

  if (!z.string().uuid().safeParse(id).success) {
    return { success: false, error: "Invalid master." };
  }
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { success: false, error: "Invalid status." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("masters")
    .update({ status: parsed.data })
    .eq("id", id);

  if (error) return { success: false, error: error.message };

  const syncError = await syncProfileStatus(id, parsed.data);
  if (syncError) {
    return {
      success: false,
      error: `Status saved, but the login status could not be updated: ${syncError}`,
    };
  }

  revalidatePath("/admin/masters");
  return { success: true, masterId: id };
}