"use server";

// Admin add, edit and delete for shipping rates. Every action re-checks
// requireRole("admin"), validates with zod and writes through the
// cookie-based client, so RLS applies too.

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

const PAGE_PATH = "/admin/shipping-rates";

const rateSchema = z
  .object({
    countryCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/, "Choose a country"),
    priceUsd: z.number().min(0, "Cannot be negative").max(1000, "Maximum is $1,000"),
    priceIdr: z
      .number()
      .min(0, "Cannot be negative")
      .max(20_000_000, "Maximum is IDR 20,000,000")
      .nullable(),
    isFree: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.isFree) return;
    // A paid rate needs both prices, so nothing becomes free by mistake.
    if (v.priceUsd <= 0) {
      ctx.addIssue({ code: "custom", path: ["priceUsd"], message: "Enter a USD price" });
    }
    if (v.priceIdr === null || v.priceIdr <= 0) {
      ctx.addIssue({ code: "custom", path: ["priceIdr"], message: "Enter an IDR price" });
    }
  });

export type ShippingRateInput = z.input<typeof rateSchema>;

export type ShippingRateResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

function toRow(v: z.output<typeof rateSchema>) {
  return {
    country_code: v.countryCode,
    price_usd: v.isFree ? 0 : v.priceUsd,
    price_idr: v.isFree ? null : v.priceIdr,
    is_free: v.isFree,
    active: v.active,
  };
}

function invalid(error: z.ZodError): ShippingRateResult {
  return {
    success: false,
    error: "Please check the form.",
    fieldErrors: error.flatten().fieldErrors as Record<string, string[]>,
  };
}

function failed(error: { code?: string; message: string }): ShippingRateResult {
  if (error.code === "23505") {
    return { success: false, error: "This country already has a rate. Edit it instead." };
  }
  console.error("[shipping-rates]", error.message);
  return { success: false, error: "Could not save. Please try again." };
}

export async function createShippingRate(
  input: ShippingRateInput,
): Promise<ShippingRateResult> {
  await requireRole("admin");
  const parsed = rateSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.from("shipping_rates").insert(toRow(parsed.data));
  if (error) return failed(error);

  revalidatePath(PAGE_PATH);
  return { success: true };
}

export async function updateShippingRate(
  id: string,
  input: ShippingRateInput,
): Promise<ShippingRateResult> {
  await requireRole("admin");
  if (!z.string().uuid().safeParse(id).success) {
    return { success: false, error: "Rate not found." };
  }
  const parsed = rateSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shipping_rates")
    .update(toRow(parsed.data))
    .eq("id", id)
    .select("id");
  if (error) return failed(error);
  if (!data?.length) return { success: false, error: "Rate not found." };

  revalidatePath(PAGE_PATH);
  return { success: true };
}

export async function deleteShippingRate(id: string): Promise<ShippingRateResult> {
  await requireRole("admin");
  if (!z.string().uuid().safeParse(id).success) {
    return { success: false, error: "Rate not found." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("shipping_rates").delete().eq("id", id);
  if (error) return failed(error);

  revalidatePath(PAGE_PATH);
  return { success: true };
}