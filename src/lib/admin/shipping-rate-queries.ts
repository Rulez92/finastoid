// Server-side reads for the admin Shipping rates page. Import only from
// server components and server actions, never from a "use client" file
// (type imports are fine).

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { countryName } from "@/lib/admin/country-name";

export type ShippingRate = {
  id: string;
  countryCode: string; // ISO code, or "ZZ" for Rest of world
  countryName: string;
  priceUsd: number;
  priceIdr: number | null; // may be empty only for free rates
  isFree: boolean;
  active: boolean;
  updatedAt: string;
};

const REST_OF_WORLD = "ZZ";

export async function listShippingRates(): Promise<ShippingRate[]> {
  await requireRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("shipping_rates")
    .select("id, country_code, price_usd, price_idr, is_free, active, updated_at");

  if (error) throw new Error(`Failed to load shipping rates: ${error.message}`);

  const rates: ShippingRate[] = (data ?? []).map((row) => ({
    id: row.id,
    countryCode: row.country_code,
    countryName:
      row.country_code === REST_OF_WORLD
        ? "Rest of world"
        : countryName(row.country_code),
    priceUsd: Number(row.price_usd) || 0,
    priceIdr: row.price_idr === null ? null : Number(row.price_idr),
    isFree: row.is_free,
    active: row.active,
    updatedAt: row.updated_at,
  }));

  // A to Z by country name, with Rest of world always last.
  return rates.sort((a, b) => {
    if (a.countryCode === REST_OF_WORLD) return 1;
    if (b.countryCode === REST_OF_WORLD) return -1;
    return a.countryName.localeCompare(b.countryName);
  });
}