"use server";

// src/lib/admin/order-code-actions.ts
//
// Server Actions for admin Order Codes. Every action re-checks
// requireRole("admin"), validates input with zod, and writes through the
// cookie-based client so RLS still applies (never the service-role key).

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

const money = z
  .number()
  .positive("Price must be more than 0")
  .max(9_999_999_999);

const createSchema = z.object({
  variantId: z.string().uuid("Select a pack"),
  assignedTo: z.string().uuid("Select a partner"),
  quantity: z.number().int().min(1).max(10000),
  priceUsd: money,
  priceIdr: money,
  // Each code is single-use, so "count" means how many codes to generate.
  count: z.number().int().min(1).max(50),
  expiresAt: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .refine((v) => !v || Date.parse(v) > Date.now(), "Expiry must be in the future"),
});

export type CreateOrderCodesInput = z.infer<typeof createSchema>;

export type OrderCodeActionResult =
  | { success: true; codes?: string[] }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

function refresh() {
  revalidatePath("/admin/order-codes");
  revalidatePath("/affiliate/order-codes");
  revalidatePath("/stockist/order-codes");
}

export async function createOrderCodes(
  input: CreateOrderCodesInput,
): Promise<OrderCodeActionResult> {
  await requireRole("admin");

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >,
    };
  }
  const d = parsed.data;

  const supabase = await createClient();

  // code, product_id and names are filled by the database.
  const rows = Array.from({ length: d.count }, () => ({
    variant_id: d.variantId,
    assigned_to: d.assignedTo,
    quantity: d.quantity,
    price_usd: d.priceUsd,
    price_idr: d.priceIdr,
    expires_at: d.expiresAt,
  }));

  // One insert statement: all codes are created, or none.
  const { data, error } = await supabase
    .from("order_codes")
    .insert(rows)
    .select("code");

  if (error) {
    return { success: false, error: `Could not create codes: ${error.message}` };
  }

  refresh();
  return { success: true, codes: (data ?? []).map((r) => r.code as string) };
}

// Only an unused code can be cancelled. A reserved code is released by
// cancelling its order instead.
export async function cancelOrderCode(
  id: string,
): Promise<OrderCodeActionResult> {
  await requireRole("admin");

  if (!z.string().uuid().safeParse(id).success) {
    return { success: false, error: "Invalid code id." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("order_codes")
    .update({ status: "cancelled" })
    .eq("id", id)
    .eq("status", "active") // guard: never cancel a code that was just redeemed
    .select("id");

  if (error) return { success: false, error: error.message };
  if (!data || data.length === 0) {
    return {
      success: false,
      error: "Only an unused code can be cancelled. Refresh and check its status.",
    };
  }

  refresh();
  return { success: true };
}