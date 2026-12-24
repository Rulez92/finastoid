import "server-only";
import { createClient } from "@/lib/supabase/server";

// The ONE place the shipping price is looked up. The checkout page (through
// shipping-actions.ts) and createOrder both use it, so the price shown is the
// price charged. The rule itself lives in the database: shipping_quote().

export type ShippingCurrency = "USD" | "IDR";

export type ShippingQuote =
  | {
      available: true;
      country: string;
      currency: ShippingCurrency;
      isFree: boolean;
      amount: number; // in `currency`
      usd: number; // always USD, the reference value
    }
  | {
      available: false;
      country: string;
      currency: ShippingCurrency;
      reason: "invalid_country" | "not_deliverable" | "unavailable";
    };

// Only USD and IDR have fixed prices. Anything else is charged in USD.
export function toShippingCurrency(
  value: string | null | undefined,
): ShippingCurrency {
  return String(value ?? "").toUpperCase() === "IDR" ? "IDR" : "USD";
}

export async function getShippingQuote(
  country: string,
  currency: ShippingCurrency,
): Promise<ShippingQuote> {
  const code = String(country ?? "").trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(code)) {
    return { available: false, country: code, currency, reason: "invalid_country" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("shipping_quote", {
    p_country: code,
    p_currency: currency,
  });

  if (error || !data || typeof data !== "object") {
    console.error("[shipping] quote failed:", error?.message);
    return { available: false, country: code, currency, reason: "unavailable" };
  }

  const d = data as Record<string, unknown>;

  if (d.available !== true) {
    return {
      available: false,
      country: code,
      currency,
      reason: d.reason === "invalid_country" ? "invalid_country" : "not_deliverable",
    };
  }

  const isFree = d.is_free === true;

  // A paid rate must have a price. Never treat a missing price as free.
  if (!isFree && (d.amount === null || d.amount === undefined)) {
    return { available: false, country: code, currency, reason: "unavailable" };
  }

  return {
    available: true,
    country: code,
    currency,
    isFree,
    amount: isFree ? 0 : Number(d.amount) || 0,
    usd: isFree ? 0 : Number(d.usd) || 0,
  };
}