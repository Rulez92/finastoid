// src/lib/partner/order-code-queries.ts
//
// Server-side read of the logged-in partner's own order codes, shared by the
// affiliate and associate (stockists table) pages. Import only from server
// components and server actions (type imports are fine anywhere).
//
// RLS already limits partners to their own rows. The assigned_to filter is
// still needed, so an admin opening these pages does not see every code.

import { createClient } from "@/lib/supabase/server";

const MISSING_CODES = new Set(["PGRST205", "PGRST204", "42P01", "42703"]);

export type MyOrderCodeStatus =
  | "active"
  | "reserved"
  | "used"
  | "cancelled"
  | "expired"; // display only: active in the database, but past its expiry

export type MyOrderCode = {
  id: string;
  code: string;
  productName: string;
  variantName: string;
  quantity: number;
  priceUsd: number;
  priceIdr: number;
  status: MyOrderCodeStatus;
  orderNumber: string | null;
  expiresAt: string | null;
  createdAt: string;
};

export async function listMyOrderCodes(): Promise<MyOrderCode[]> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  // orders and order_codes are linked twice, so the foreign key is named.
  const { data, error } = await supabase
    .from("order_codes")
    .select(
      "id, code, product_name, variant_name, quantity, price_usd, price_idr, status, expires_at, created_at, orders!order_codes_order_id_fkey ( order_number )",
    )
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    if (error.code && MISSING_CODES.has(error.code)) return [];
    throw new Error(`Failed to load your order codes: ${error.message}`);
  }

  const now = Date.now();

  return (data ?? []).map((r) => {
    const order = Array.isArray(r.orders) ? r.orders[0] : r.orders;
    const expired =
      r.status === "active" &&
      !!r.expires_at &&
      Date.parse(r.expires_at) <= now;

    return {
      id: r.id,
      code: r.code,
      productName: r.product_name,
      variantName: r.variant_name,
      quantity: r.quantity,
      priceUsd: Number(r.price_usd),
      priceIdr: Number(r.price_idr),
      status: expired ? "expired" : (r.status as MyOrderCodeStatus),
      // null if the partner is not allowed to read that order row.
      orderNumber: order?.order_number ?? null,
      expiresAt: r.expires_at,
      createdAt: r.created_at,
    };
  });
}