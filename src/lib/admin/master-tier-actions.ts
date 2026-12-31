"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { TIER_ICON_KEYS } from "@/lib/tier-icons";

const tierInputSchema = z.object({
  name: z.string().trim().min(1, "Enter a tier name").max(80),
  joiningBonusUsd: z.number().finite().min(0).max(1_000_000),
  overridePercent: z.number().finite().min(0).max(100),
    sortOrder: z.number().int().min(0).max(9999),
  iconKey: z.enum(TIER_ICON_KEYS),
});

export type MasterTierInput = z.infer<typeof tierInputSchema>;

const statusSchema = z.enum(["active", "inactive"]);
export type MasterTierStatus = z.infer<typeof statusSchema>;

const idSchema = z.string().uuid();

export type MasterTierResult =
  | { success: true; tierId: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";

function revalidateAll() {
  revalidatePath("/admin/master-tiers");
  revalidatePath("/admin/masters");
}

function invalid(parsed: z.ZodSafeParseError<MasterTierInput>): MasterTierResult {
  return {
    success: false,
    error: "Please fix the highlighted fields.",
    fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
  };
}

export async function createMasterTier(
  input: MasterTierInput,
): Promise<MasterTierResult> {
  await requireRole("admin");
  const parsed = tierInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed);
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_tiers")
    .insert({
      name: d.name,
      joining_bonus_usd: d.joiningBonusUsd,
      override_percent: d.overridePercent,
      sort_order: d.sortOrder,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === UNIQUE_VIOLATION) {
      return {
        success: false,
        error: "A tier with this name already exists.",
        fieldErrors: { name: ["Already in use"] },
      };
    }
    return { success: false, error: `Could not create tier: ${error?.message}` };
  }

  revalidateAll();
  return { success: true, tierId: data.id };
}

export async function updateMasterTier(
  id: string,
  input: MasterTierInput,
): Promise<MasterTierResult> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) {
    return { success: false, error: "Invalid tier." };
  }
  const parsed = tierInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed);
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_tiers")
    .update({
      name: d.name,
      joining_bonus_usd: d.joiningBonusUsd,
      override_percent: d.overridePercent,
      sort_order: d.sortOrder,
      icon_key: d.iconKey,
    })
    .eq("id", id)
    .select("id");

  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return {
        success: false,
        error: "A tier with this name already exists.",
        fieldErrors: { name: ["Already in use"] },
      };
    }
    return { success: false, error: `Could not update tier: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return { success: false, error: "Tier not found." };
  }

  revalidateAll();
  return { success: true, tierId: id };
}

export async function setMasterTierStatus(
  id: string,
  status: MasterTierStatus,
): Promise<MasterTierResult> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) {
    return { success: false, error: "Invalid tier." };
  }
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { success: false, error: "Invalid status." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_tiers")
    .update({ status: parsed.data })
    .eq("id", id)
    .select("id");

  if (error) return { success: false, error: error.message };
  if (!data || data.length === 0) {
    return { success: false, error: "Tier not found." };
  }

  revalidateAll();
  return { success: true, tierId: id };
}

export async function deleteMasterTier(id: string): Promise<MasterTierResult> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) {
    return { success: false, error: "Invalid tier." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_tiers")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    if (error.code === FOREIGN_KEY_VIOLATION) {
      return {
        success: false,
        error: "This tier is used by masters, so it can't be deleted. Deactivate it instead.",
      };
    }
    return { success: false, error: `Could not delete tier: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return { success: false, error: "Tier not found." };
  }

  revalidateAll();
  return { success: true, tierId: id };
}