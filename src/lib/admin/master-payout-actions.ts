"use server";

// Admin MASTER payout actions. Each action checks the role and input, then
// calls ONE database function, which checks admin and status again.
//
// The proof file is uploaded by the admin's browser to the private
// payout-proofs bucket at master/<request id>/<file name>. Only the path is
// sent here.

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type MasterPayoutActionResult =
  | { ok: true }
  | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PROOF_NAME_RE = /^[A-Za-z0-9._-]{1,100}$/;
const PROOF_PREFIX = "master";
const NOT_FOUND = { ok: false, error: "Request not found." } as const;

// P0001 = a message the SQL function raised on purpose.
function toResult(
  error: { code?: string; message: string } | null,
): MasterPayoutActionResult {
  if (!error) return { ok: true };
  return {
    ok: false,
    error:
      error.code === "P0001"
        ? error.message
        : "Something went wrong. Please try again.",
  };
}

function refresh(id: string) {
  revalidatePath("/admin/master-payouts");
  revalidatePath(`/admin/master-payouts/${id}`);
  revalidatePath("/master/payouts");
  revalidatePath("/master");
}

export async function approveMasterPayout(
  requestId: string,
): Promise<MasterPayoutActionResult> {
  await requireRole("admin");
  if (!UUID_RE.test(requestId)) return NOT_FOUND;

  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_master_payout", {
    p_request_id: requestId,
  });

  const result = toResult(error);
  if (result.ok) refresh(requestId);
  return result;
}

export async function rejectMasterPayout(
  requestId: string,
  reason: string,
): Promise<MasterPayoutActionResult> {
  await requireRole("admin");
  if (!UUID_RE.test(requestId)) return NOT_FOUND;

  const cleanReason = (typeof reason === "string" ? reason : "").trim();
  if (cleanReason.length < 3) {
    return { ok: false, error: "Please give the master a reason." };
  }
  if (cleanReason.length > 500) {
    return { ok: false, error: "The reason is too long (500 characters max)." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("reject_master_payout", {
    p_request_id: requestId,
    p_reason: cleanReason,
  });

  const result = toResult(error);
  if (result.ok) refresh(requestId);
  return result;
}

export async function markMasterPayoutPaid(input: {
  requestId: string;
  reference: string;
  proofPath: string;
  paidAmount: number;
  paidCurrency: string;
}): Promise<MasterPayoutActionResult> {
  await requireRole("admin");

  const { requestId, proofPath } = input;
  if (!UUID_RE.test(requestId)) return NOT_FOUND;

  const reference = String(input.reference ?? "").trim();
  if (!reference) return { ok: false, error: "Enter the payment reference." };
  if (reference.length > 200) {
    return {
      ok: false,
      error: "The reference is too long (200 characters max).",
    };
  }

  const amount = Number(input.paidAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Enter the amount you sent." };
  }

  const currency = String(input.paidCurrency ?? "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    return {
      ok: false,
      error: "Enter a 3-letter currency code, for example USD.",
    };
  }

  // The path must be exactly "master/<this request id>/<safe file name>".
  const [prefix, folder, fileName, ...rest] = String(proofPath ?? "").split("/");
  if (
    prefix !== PROOF_PREFIX ||
    folder !== requestId ||
    !fileName ||
    rest.length > 0 ||
    !PROOF_NAME_RE.test(fileName) ||
    fileName === "." ||
    fileName === ".."
  ) {
    return { ok: false, error: "Upload the payment proof first." };
  }

  // The database function also checks that the file really exists.
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_master_payout_paid", {
    p_request_id: requestId,
    p_reference: reference,
    p_proof_path: proofPath,
    p_paid_amount: amount,
    p_paid_currency: currency,
  });

  const result = toResult(error);
  if (result.ok) refresh(requestId);
  return result;
}