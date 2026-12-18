// src/lib/admin/order-code-queries.ts
//
// Server-side reads for the admin Order Codes section. Import only from
// server components and server actions, never from a "use client" file
// (type imports are fine). Re-checks requireRole("admin"), same pattern as
// partner-announcement-queries.ts.

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

const MISSING_CODES = new Set(["PGRST205", "PGRST204", "42P01", "42703"]);

function isMissingTableOrColumn(error: { code?: string } | null): boolean {
  return !!error?.code && MISSING_CODES.has(error.code);
}

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

export type OrderCodeStatus = "active" | "reserved" | "used" | "cancelled";

export type PartnerType = "affiliate" | "associate";

export type OrderCodeItem = {
  id: string;
  code: string;
  variantId: string;
  productName: string;
  variantName: string;
  quantity: number;
  priceUsd: number;
  
  assignedTo: string;
  partnerName: string;
  partnerType: PartnerType | null;
  status: OrderCodeStatus;
  orderId: string | null;
  orderNumber: string | null;
  expiresAt: string | null;
  reservedAt: string | null;
  usedAt: string | null;
  createdAt: string;
};

export type PartnerOption = {
  profileId: string; // saved in order_codes.assigned_to
  name: string;
  email: string;
  type: PartnerType;
};

export type VariantOption = {
  id: string;
  productName: string;
  variantName: string;
  priceUsd: number;
  priceIdr: number | null;
  stock: number;
};

/* ------------------------------------------------------------------ */
/* Partners                                                             */
/* ------------------------------------------------------------------ */

// Active partners that have a login. An associate can also have an affiliate
// row with the same profile_id, so the associate entry wins.
async function loadPartners(activeOnly: boolean): Promise<PartnerOption[]> {
  const supabase = await createClient();

  const load = (table: "affiliates" | "stockists") => {
    let query = supabase
      .from(table)
      .select("profile_id, name, email")
      .not("profile_id", "is", null);
    if (activeOnly) query = query.eq("status", "active");
    return query;
  };

  const [affiliates, stockists] = await Promise.all([
    load("affiliates"),
    load("stockists"),
  ]);

  const error = affiliates.error ?? stockists.error;
  if (error) throw new Error(`Failed to load partners: ${error.message}`);

  const byId = new Map<string, PartnerOption>();
  const add = (
    rows: { profile_id: string; name: string; email: string }[],
    type: PartnerType,
  ) => {
    for (const r of rows) {
      byId.set(r.profile_id, {
        profileId: r.profile_id,
        name: r.name,
        email: r.email,
        type,
      });
    }
  };

  add(affiliates.data ?? [], "affiliate");
  add(stockists.data ?? [], "associate");

  return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// Order codes are assigned to affiliates only. Existing codes of an
// associate still show their name in the list (see listOrderCodes).
export async function listPartnerOptions(): Promise<PartnerOption[]> {
  await requireRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("affiliates")
    .select("profile_id, name, email")
    .eq("status", "active")
    .not("profile_id", "is", null)
    .order("name");

  if (error) throw new Error(`Failed to load affiliates: ${error.message}`);

  return (data ?? []).map((r) => ({
    profileId: r.profile_id as string,
    name: r.name as string,
    email: r.email as string,
    type: "affiliate" as const,
  }));
}

/* ------------------------------------------------------------------ */
/* Packs for the create form                                            */
/* ------------------------------------------------------------------ */

export async function listVariantOptions(): Promise<VariantOption[]> {
  await requireRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("product_variants")
    .select("id, name, price, price_idr, stock, products!inner ( name, status )")
    .eq("status", "active")
    .eq("products.status", "active");

  if (error) throw new Error(`Failed to load packs: ${error.message}`);

  return (data ?? [])
    .map((v) => {
      const product = Array.isArray(v.products) ? v.products[0] : v.products;
      return {
        id: v.id,
        productName: product?.name ?? "Unknown",
        variantName: v.name,
        priceUsd: Number(v.price),
        priceIdr: v.price_idr != null ? Number(v.price_idr) : null,
        stock: v.stock,
      };
    })
    .sort(
      (a, b) =>
        a.productName.localeCompare(b.productName) ||
        a.variantName.localeCompare(b.variantName),
    );
}

/* ------------------------------------------------------------------ */
/* Admin list                                                           */
/* ------------------------------------------------------------------ */

export async function listOrderCodes(): Promise<OrderCodeItem[]> {
  await requireRole("admin");
  const supabase = await createClient();

  // orders and order_codes are linked twice, so the foreign key is named.
  const { data, error } = await supabase
    .from("order_codes")
    .select(
      "id, code, variant_id, product_name, variant_name, quantity, price_usd, assigned_to, status, order_id, expires_at, reserved_at, used_at, created_at, orders!order_codes_order_id_fkey ( order_number )",
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    if (isMissingTableOrColumn(error)) return [];
    throw new Error(`Failed to load order codes: ${error.message}`);
  }

  // All partners, so codes of a deactivated partner still show a name.
  const partners = new Map(
    (await loadPartners(false)).map((p) => [p.profileId, p]),
  );

  return (data ?? []).map((r) => {
    const order = Array.isArray(r.orders) ? r.orders[0] : r.orders;
    const partner = partners.get(r.assigned_to);

    return {
      id: r.id,
      code: r.code,
      variantId: r.variant_id,
      productName: r.product_name,
      variantName: r.variant_name,
      quantity: r.quantity,
      priceUsd: Number(r.price_usd),
     
      assignedTo: r.assigned_to,
      partnerName: partner?.name ?? "Unknown partner",
      partnerType: partner?.type ?? null,
      status: r.status as OrderCodeStatus,
      orderId: r.order_id,
      orderNumber: order?.order_number ?? null,
      expiresAt: r.expires_at,
      reservedAt: r.reserved_at,
      usedAt: r.used_at,
      createdAt: r.created_at,
    };
  });
}