// Server-side reads for the admin Orders section. Import only from
// server components, route handlers and server actions.
//
// This is a pure read + status-management layer, exactly as we agreed —
// it never recalculates money. Every money figure here is whatever was
// snapshotted onto the order at checkout time (checkout-actions.ts),
// never re-derived from current affiliate/stockist rates.

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

const MISSING_CODES = new Set(["PGRST205", "42P01"]);

function isMissingTable(error: { code?: string } | null): boolean {
  return !!error?.code && MISSING_CODES.has(error.code);
}

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type OrderListItem = {
  id: string;
  trackingCode: string;
  customerName: string;
  customerEmail: string;
  currency: string;
  totalOriginal: number;
  discountPercent: number;
  discountAmount: number;
  shippingAmount: number;
  shippingIsFree: boolean;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  affiliateName: string | null;
  stockistName: string | null;
  itemCount: number;
  items: { productName: string; variantName: string; quantity: number }[];
  orderCode: string | null;
  createdAt: string;
};

export type OrderListResult = {
  items: OrderListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type OrderItemDetail = {
  id: string;
  productName: string;
  variantName: string;
  quantity: number;
  unitPriceUsd: number;
  totalUsd: number;
  unitPriceOriginal: number; // price in the order's own currency (Rp for IDR)
  totalOriginal: number;
};

export type OrderDetail = {
  id: string;
  trackingCode: string;
  customerName: string;
  customerEmail: string;
  currency: string;
   totalUsd: number;
  totalOriginal: number;
   subtotalAmount: number; // product price before the discount
  discountPercent: number;
  discountAmount: number;
  customerPhone: string | null;
  shippingCountry: string | null;
  shippingLine1: string | null;
  shippingLine2: string | null;
  shippingCity: string | null;
  shippingState: string | null;
  shippingPostalCode: string | null;
  shippingAmount: number; // in the order's currency
  shippingIsFree: boolean;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItemDetail[];
  // Snapshotted at checkout — never re-derived from current rates.
  affiliateId: string | null;
  affiliateName: string | null;
  affiliateCommissionPercent: number | null;
  stockistId: string | null;
  stockistName: string | null;
  stockistProfitPercent: number | null;
  orderCode: string | null;
  createdAt: string;
  updatedAt: string;
};

/* ------------------------------------------------------------------ */
/* List                                                                 */
/* ------------------------------------------------------------------ */

const DEFAULT_PAGE_SIZE = 20;
async function loadPartnerNames(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profileIds: string[],
) {
  const affiliates = new Map<string, string>();
  const stockists = new Map<string, string>();
  if (profileIds.length === 0) return { affiliates, stockists };

  const [aff, stk] = await Promise.all([
    supabase.from("affiliates").select("profile_id, name").in("profile_id", profileIds),
    supabase.from("stockists").select("profile_id, name").in("profile_id", profileIds),
  ]);
  for (const r of aff.data ?? []) if (r.profile_id) affiliates.set(r.profile_id, r.name);
  for (const r of stk.data ?? []) if (r.profile_id) stockists.set(r.profile_id, r.name);
  return { affiliates, stockists };
}
export async function listOrders(params: {
  search?: string;
  orderStatus?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
  page?: number;
  pageSize?: number;
}): Promise<OrderListResult> {
  await requireRole("admin");

  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      `
      id, order_number, customer_name, customer_email, order_currency, total_amount,
      referral_discount_percent, discount_amount, shipping_amount, shipping_is_free,
      status, payment_status, created_at,
              affiliate_id, stockist_id,
       order_items ( product_name, variant_name, quantity ),
       order_codes!order_code_id ( code )
    `,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const search = params.search?.trim();
  if (search) {
    query = query.or(
      `order_number.ilike.%${search}%,customer_name.ilike.%${search}%,customer_email.ilike.%${search}%`,
    );
  }
  if (params.orderStatus && params.orderStatus !== "all") {
    query = query.eq("status", params.orderStatus);
  }
  if (params.paymentStatus && params.paymentStatus !== "all") {
    query = query.eq("payment_status", params.paymentStatus);
  }

  const { data, error, count } = await query;

  if (error) {
    if (isMissingTable(error)) {
      return { items: [], total: 0, page, pageSize };
    }
    throw new Error(`Failed to load orders: ${error.message}`);
  }

    const names = await loadPartnerNames(
    supabase,
    (data ?? [])
      .flatMap((r) => [r.affiliate_id, r.stockist_id])
      .filter((id): id is string => !!id),
  );

  const items: OrderListItem[] = (data ?? []).map((row) => ({
    id: row.id,
    trackingCode: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    currency: row.order_currency,
    totalOriginal: num(row.total_amount),
    discountPercent: num(row.referral_discount_percent),
    discountAmount: num(row.discount_amount),
    shippingAmount: num(row.shipping_amount),
    shippingIsFree: row.shipping_is_free === true,
    orderStatus: row.status,
    paymentStatus: row.payment_status,
    affiliateName: row.affiliate_id
      ? names.affiliates.get(row.affiliate_id) ?? "Affiliate"
      : null,
    stockistName: row.stockist_id
      ? names.stockists.get(row.stockist_id) ?? null
      : null,
    itemCount: Array.isArray(row.order_items) ? row.order_items.length : 0,
    items: (row.order_items ?? []).map((i) => ({
      productName: i.product_name,
      variantName: i.variant_name ?? "",
      quantity: i.quantity,
    })),
    orderCode:
      (Array.isArray(row.order_codes) ? row.order_codes[0] : row.order_codes)
        ?.code ?? null,
    createdAt: row.created_at,
  }));

  return { items, total: count ?? 0, page, pageSize };
}

/* ------------------------------------------------------------------ */
/* Single order                                                         */
/* ------------------------------------------------------------------ */

export async function getOrderById(id: string): Promise<OrderDetail | null> {
  await requireRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id, order_number, customer_name, customer_email, order_currency,
      customer_phone, country, shipping_line1, shipping_line2,
      shipping_city, shipping_state, shipping_postal_code,
           subtotal_amount, referral_discount_percent, discount_amount,
      total_base, total_amount, shipping_amount, shipping_is_free, status, payment_status,
      affiliate_id, affiliate_commission_percent,
      stockist_id, stockist_profit_percent,
      created_at, updated_at,
      order_codes!order_code_id ( code ),
      order_items ( id, product_name, variant_name, quantity, unit_price, line_total, original_unit_price )
    `,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error)) return null;
    throw new Error(`Failed to load order: ${error.message}`);
  }
  if (!data) return null;

  const names = await loadPartnerNames(
    supabase,
    [data.affiliate_id, data.stockist_id].filter((v): v is string => !!v),
  );

  return {
    id: data.id,
    trackingCode: data.order_number,
    customerName: data.customer_name,
    customerEmail: data.customer_email,
    currency: data.order_currency,
    totalUsd: num(data.total_base),
    totalOriginal: num(data.total_amount),
        subtotalAmount: num(data.subtotal_amount),
    discountPercent: num(data.referral_discount_percent),
    discountAmount: num(data.discount_amount),
    customerPhone: data.customer_phone ?? null,
    shippingCountry: data.country ?? null,
    shippingLine1: data.shipping_line1 ?? null,
    shippingLine2: data.shipping_line2 ?? null,
    shippingCity: data.shipping_city ?? null,
    shippingState: data.shipping_state ?? null,
        shippingPostalCode: data.shipping_postal_code ?? null,
    shippingAmount: num(data.shipping_amount),
    shippingIsFree: data.shipping_is_free === true,
    orderStatus: data.status,
    paymentStatus: data.payment_status,
    items: (data.order_items ?? []).map((i) => ({
      id: i.id,
      productName: i.product_name,
      variantName: i.variant_name,
      quantity: i.quantity,
      unitPriceUsd: num(i.unit_price),
      totalUsd: num(i.line_total),
       unitPriceOriginal: num(i.original_unit_price),
      totalOriginal: num(i.original_unit_price) * i.quantity,
    })),
    affiliateId: data.affiliate_id,
    affiliateName: data.affiliate_id
      ? names.affiliates.get(data.affiliate_id) ?? "Affiliate"
      : null,
    affiliateCommissionPercent:
      data.affiliate_commission_percent != null
        ? num(data.affiliate_commission_percent)
        : null,
    stockistId: data.stockist_id,
    stockistName: data.stockist_id
      ? names.stockists.get(data.stockist_id) ?? null
      : null,
    stockistProfitPercent:
      data.stockist_profit_percent != null
        ? num(data.stockist_profit_percent)
        : null,
    orderCode:
      (Array.isArray(data.order_codes) ? data.order_codes[0] : data.order_codes)
        ?.code ?? null,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
