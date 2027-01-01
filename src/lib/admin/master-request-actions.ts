"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { inviteStockistUser } from "@/lib/admin/stockist-actions";

const idSchema = z.string().uuid();

type Result =
  | { success: true; inviteError?: string }
  | { success: false; error: string };

function fail(error: { code?: string; message: string }): Result {
  // P0001 = messages written by our own SQL functions
  if (error.code === "P0001") return { success: false, error: error.message };
  console.error("[master-requests]", error.code, error.message);
  return { success: false, error: "Something went wrong. Please try again." };
}

export async function approveMasterRequest(id: string, note: string): Promise<Result> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) return { success: false, error: "Invalid request." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("approve_master_associate_request", {
    p_request_id: id,
    p_note: note.trim() || null,
  });
  if (error) return fail(error);

  // The approval is saved. A failed invite must not undo it.
  const row = Array.isArray(data) ? data[0] : data;
  let inviteError: string | undefined;
  try {
    const invite = await inviteStockistUser(row.out_stockist_id, row.out_name, row.out_email);
    if (!invite.success) inviteError = invite.error;
  } catch (e) {
    console.error("[master-requests] invite failed:", e);
    inviteError = "The invite email could not be sent.";
  }

  revalidatePath("/admin/master-requests");
  revalidatePath("/admin/associates");
  return { success: true, inviteError };
}

export async function rejectMasterRequest(id: string, note: string): Promise<Result> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) return { success: false, error: "Invalid request." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("reject_master_associate_request", {
    p_request_id: id,
    p_note: note,
  });
  if (error) return fail(error);

  revalidatePath("/admin/master-requests");
  return { success: true };
}

export async function getMasterProofUrl(id: string): Promise<string | null> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("master_associate_requests")
    .select("proof_path")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;

  const { data: signed } = await supabase.storage
    .from("master-associate-proofs")
    .createSignedUrl(data.proof_path, 60); // valid for 60 seconds
  return signed?.signedUrl ?? null;
}