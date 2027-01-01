"use server";

import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "master-associate-proofs";

// Postgres code for "raise exception": our database messages are written for
// the master, so they are shown as they are. Anything else is logged and
// replaced by a generic message.
const RAISE_EXCEPTION = "P0001";

const submitSchema = z.object({
  requestId: z.string().uuid(),
  associateName: z
    .string()
    .trim()
    .min(2, "Enter the associate's name")
    .max(100, "Keep the name under 100 characters"),
  associateEmail: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter the associate's email")
    .max(254, "That email is too long")
    .email("Enter a valid email address"),
  associatePhone: z
    .string()
    .trim()
    .refine((v) => isValidPhoneNumber(v), "Enter a valid phone number"),
  tierId: z.string().uuid("Choose a tier"),
  proofPath: z.string().min(10).max(300),
  note: z.string().trim().max(500, "Keep the note under 500 characters").optional(),
});

export type SubmitAssociateRequestInput = z.input<typeof submitSchema>;

export type SubmitAssociateRequestResult =
  | { success: true; requestId: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitMasterAssociateRequest(
  input: SubmitAssociateRequestInput,
): Promise<SubmitAssociateRequestResult> {
  await requireRole("master");

  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      (fieldErrors[key] ??= []).push(issue.message);
    }
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_master_associate_request", {
    p_request_id: d.requestId,
    p_name: d.associateName,
    p_email: d.associateEmail,
    p_phone: d.associatePhone,
    p_tier_id: d.tierId,
    p_proof_path: d.proofPath,
    p_note: d.note ? d.note : null,
  });

  if (error) {
    // Remove the file that was just uploaded. The storage policy refuses to
    // delete a file that already belongs to a saved request, so a double click
    // can never remove the proof of the first request.
    await supabase.storage.from(BUCKET).remove([d.proofPath]);

    if (error.code === RAISE_EXCEPTION) {
      return { success: false, error: error.message };
    }
    console.error("[master-requests] submit failed:", error.code, error.message);
    return {
      success: false,
      error: "Could not send your request. Please try again.",
    };
  }

  revalidatePath("/master/my-associates");
  revalidatePath("/admin/master-requests");

  return { success: true, requestId: data as string };
}