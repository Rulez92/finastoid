"use server";

// src/lib/checkout/offline-order-actions.ts
//
// Step 2 of the offline flow: server actions for order codes at checkout.
// Normal (guest or customer) orders keep using createOrder() unchanged.
//
//  - getCodeAccess():   may this login use order codes? (shows the code box)
//  - lookupOrderCode(): preview of the logged-in partner's own code
//  - redeemCodeOrder(): creates the order through redeem_order_code(), which
//    checks the partner, locks the code and reserves it in one transaction.
//
// Only the code and the shipping details come from the browser. Product,
// quantity and price are read from the code row in the database.

import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStorefrontCurrencyContext } from "@/lib/rates";
import { priceForCurrency, type RawVariant } from "@/lib/variant-pricing";

const NOT_VALID = "This code is not valid or was already used.";
const CODE_RE = /^[A-Z0-9-]{6,40}$/;

// Same list as checkout-actions.ts: countries where a postal code is needed.
const POSTAL_REQUIRED = new Set([
  "US", "CA", "GB", "AU", "NZ", "DE", "FR", "IT", "ES", "NL",
  "IN", "PK", "ID", "MY", "TR", "SG", "JP", "BR", "MX",
]);

/* ------------------------------------------------------------------ */
/* Who may use codes                                                   */
/* ------------------------------------------------------------------ */
export async function getCodeAccess(): Promise<{ canUseCodes: boolean }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("can_use_order_codes");

  if (error) console.error("can_use_order_codes failed:", error.message);
  return { canUseCodes: data === true };
}
// export async function getCodeAccess(): Promise<{ canUseCodes: boolean }> {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) return { canUseCodes: false };

//   const check = (table: "affiliates" | "stockists") =>
//     supabase
//       .from(table)
//       .select("profile_id", { count: "exact", head: true })
//       .eq("profile_id", user.id)
//       .eq("status", "active");

//   const [affiliate, stockist] = await Promise.all([
//     check("affiliates"),
//     check("stockists"),
//   ]);

//   return { canUseCodes: (affiliate.count ?? 0) + (stockist.count ?? 0) > 0 };
// }

/* ------------------------------------------------------------------ */
/* Preview a code                                                      */
/* ------------------------------------------------------------------ */

export type CodePreview = {
  code: string;
  productName: string;
  variantName: string;
  quantity: number;
   currency: "USD" | "IDR";
  total: number;
  regularTotal: number | null; // normal shop price for the same quantity
};

export type LookupCodeResult =
  | { success: true; preview: CodePreview }
  | { success: false; error: string };

export async function lookupOrderCode(
  rawCode: string,
): Promise<LookupCodeResult> {
  const code = String(rawCode ?? "").trim().toUpperCase();
  if (!CODE_RE.test(code)) return { success: false, error: NOT_VALID };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      success: false,
      error: "Sign in as an affiliate or associate to use a code.",
    };
  }

  // RLS and this filter both limit the read to the partner's own codes, so
  // other people's codes cannot be probed.
  const { data, error } = await supabase
    .from("order_codes")
    .select(
      "code, variant_id, product_name, variant_name, quantity, price_usd, price_idr, status, expires_at",
    )
    .eq("code", code)
    .eq("assigned_to", user.id)
    .maybeSingle();

  if (error) {
    return {
      success: false,
      error: "Could not check this code. Please try again.",
    };
  }
  if (
    !data ||
    data.status !== "active" ||
    (data.expires_at && Date.parse(data.expires_at) <= Date.now())
  ) {
    return { success: false, error: NOT_VALID };
  }

  const { currency } = await getStorefrontCurrencyContext();
  const orderCurrency: "USD" | "IDR" = currency === "IDR" ? "IDR" : "USD";

  const { data: variant } = await supabase
    .from("product_variants")
    .select(
      "id, name, sku, price, price_idr, sale_price, sale_price_idr, sale_starts_at, sale_ends_at, stock, status",
    )
    .eq("id", data.variant_id)
    .maybeSingle();

  const unitPrice = variant
    ? priceForCurrency(variant as RawVariant, orderCurrency)
    : null;

  return {
    success: true,
    preview: {
      code: data.code,
      productName: data.product_name,
      variantName: data.variant_name,
      quantity: data.quantity,
      currency: orderCurrency,
      total: Number(orderCurrency === "IDR" ? data.price_idr : data.price_usd),
      regularTotal: unitPrice === null ? null : unitPrice * data.quantity,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Place the order                                                     */
/* ------------------------------------------------------------------ */

const redeemSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(CODE_RE, NOT_VALID),
    customerName: z.string().trim().min(1).max(120),
    customerEmail: z.string().trim().toLowerCase().email(),
    customerPhone: z
      .string()
      .trim()
      .refine((v) => isValidPhoneNumber(v), "Enter a valid phone number"),
    shippingCountry: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/, "Select a country"),
    shippingLine1: z.string().trim().min(3, "Enter your street address").max(200),
    shippingLine2: z.string().trim().max(200).optional(),
    shippingCity: z.string().trim().min(1, "Enter your city").max(100),
    shippingState: z.string().trim().max(100).optional(),
    shippingPostalCode: z.string().trim().max(20).optional(),
  })
  .superRefine((v, ctx) => {
    const postal = v.shippingPostalCode ?? "";
    if (POSTAL_REQUIRED.has(v.shippingCountry) && postal === "") {
      ctx.addIssue({
        code: "custom",
        path: ["shippingPostalCode"],
        message: "Enter your postal code",
      });
    }
    if (
      postal !== "" &&
      !/^[A-Za-z0-9][A-Za-z0-9 -]{0,18}[A-Za-z0-9]$/.test(postal)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["shippingPostalCode"],
        message: "Enter a valid postal code",
      });
    }
  });

export type RedeemCodeInput = z.input<typeof redeemSchema>;

export type RedeemCodeResult =
  | {
      success: true;
      orderId: string;
      trackingCode: string;
      orderCurrency: "USD" | "IDR";
      total: number;
    }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function redeemCodeOrder(
  input: RedeemCodeInput,
): Promise<RedeemCodeResult> {
  const parsed = redeemSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check your details and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >,
    };
  }
  const d = parsed.data;

  const { currency } = await getStorefrontCurrencyContext();
  const orderCurrency: "USD" | "IDR" = currency === "IDR" ? "IDR" : "USD";

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("redeem_order_code", {
    p_code: d.code,
    p_currency: orderCurrency,
    p_name: d.customerName,
    p_email: d.customerEmail,
    p_phone: d.customerPhone,
    p_country: d.shippingCountry,
    p_line1: d.shippingLine1,
    p_line2: d.shippingLine2 || null,
    p_city: d.shippingCity,
    p_state: d.shippingState || null,
    p_postal_code: d.shippingPostalCode || null,
  });

  if (error) {
    // P0001 = a message the database function raised on purpose (safe to
    // show). Anything else could contain internals, so it stays generic.
    return {
      success: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Could not place your order. Please try again.",
    };
  }

  const r = data as {
    orderId?: string;
    trackingCode?: string;
    total?: number | string;
  } | null;
  if (!r?.orderId || !r.trackingCode) {
    return {
      success: false,
      error: "Could not place your order. Please try again.",
    };
  }

  revalidatePath("/affiliate/order-codes");
  revalidatePath("/associate/order-codes");
  revalidatePath("/admin/order-codes");

  return {
    success: true,
    orderId: r.orderId,
    trackingCode: r.trackingCode,
    orderCurrency,
    total: Number(r.total),
  };
}