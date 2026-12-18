// Server-side reads for the affiliate Settings page. Import only from
// server components and server actions, never from a "use client" file.
//
// "Own data only": the affiliate is always found by profile_id = the
// signed-in auth user. The client never sends an affiliate id, so one
// affiliate can never read another's settings. RLS enforces the same
// rule again at the database.

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

// Bank details exactly as saved. The affiliate sees their own full
// account number and can edit it.
export type MyBankDetails = {
  accountHolderName: string;
  bankName: string;
  bankCountry: string;
  accountNumber: string;
  swiftBic: string | null;
  routingCode: string | null;
  payoutCurrency: string;
};

export type MySettings = {
  affiliateId: string;
  name: string | null;
  email: string; // login identity, shown read-only
  phone: string | null; // +E.164, locked after the first save
  country: string | null;
  countryCode: string | null; // ISO code, e.g. "PK", locked
  displayCurrency: string | null; // set from the country, locked
  profileLocked: boolean; // false = username/phone/country still to be set
  region: string | null;
  avatarUrl: string | null; // short-lived signed link, null = no photo
  commissionPercent: number; // effective rate (tier or override), read-only
   commissionTier: string;
  monthlySales: number; // USD, this WIB month, paid orders
    discountPercent: number; 
  bank: MyBankDetails | null; // null until the affiliate saves them
  countries: string[]; // suggestions for the Country field
};

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
// Same tiers as affiliate-queries.ts. Monthly sales is 0 until Orders
// exists, so everyone resolves to Basic. A non-null override wins.
const COMMISSION_TIERS = [
  { name: "Champion", minSales: 500, percent: 24 },
  { name: "Superior", minSales: 300, percent: 21 },
  { name: "Plus", minSales: 100, percent: 18 },
  { name: "Basic", minSales: 0, percent: 15 },
] as const;

function resolveCommission(
  monthlySales: number,
  override: unknown,
): { tier: string; percent: number } {
  if (override != null) return { tier: "Custom", percent: num(override) };
  const t = COMMISSION_TIERS.find((x) => monthlySales >= x.minSales)!;
  return { tier: t.name, percent: t.percent };
}
// An embedded relation can come back as an object or a one-element array.
function embeddedOne<T>(value: unknown): T | null {
  const first = Array.isArray(value) ? value[0] : value;
  return (first as T | null | undefined) ?? null;
}

type BankRow = {
  account_holder_name: string;
  bank_name: string;
  bank_country: string;
  account_number_or_iban: string;
  swift_bic: string | null;
  routing_code: string | null;
  payout_currency: string;
};

/* ------------------------------------------------------------------ */
/* Read                                                                 */
/* ------------------------------------------------------------------ */

export async function getMySettings(): Promise<MySettings | null> {
  const { user } = await requireRole("affiliate");
  const supabase = await createClient();

    const [affiliateResult, countriesResult, salesResult] = await Promise.all([
    supabase
      .from("affiliates")
      .select(
        "id, name, email, phone, country, country_code, display_currency, profile_locked_at, region, avatar_path, commission_override_percent,referral_discount_percent, affiliate_bank_details ( account_holder_name, bank_name, bank_country, account_number_or_iban, swift_bic, routing_code, payout_currency )",
      )
      .eq("profile_id", user.id)
      .neq("status", "deleted")
      .maybeSingle(),
    supabase.from("countries").select("name").eq("active", true).order("name"),
    supabase.rpc("my_month_sales_usd"),
  ]);

  const { data, error } = affiliateResult;
  if (error) throw new Error(`Failed to load settings: ${error.message}`);
  if (!data) return null;

  const bank = embeddedOne<BankRow>(data.affiliate_bank_details);

  // If the countries table can't be read, the form falls back to typing a
  // country by hand, so this never fails the page.
  const countries = (countriesResult.data ?? [])
    .map((c) => c.name as string)
    .filter(Boolean);

  const monthlySales = salesResult.error ? 0 : num(salesResult.data);
  const commission = resolveCommission(monthlySales, data.commission_override_percent);

  // The bucket is private: make a 1-hour signed link. A failure just
  // means "no photo", it never breaks the page.
  let avatarUrl: string | null = null;
  if (data.avatar_path) {
    const { data: signed } = await supabase.storage
      .from("affiliate-avatars")
      .createSignedUrl(data.avatar_path as string, 60 * 60);
    avatarUrl = signed?.signedUrl ?? null;
  }

  return {
    affiliateId: data.id,
    name: data.name ?? null,
    email: data.email,
    phone: data.phone,
    country: data.country,
    countryCode: data.country_code ?? null,
    displayCurrency: data.display_currency ?? null,
    profileLocked: !!data.profile_locked_at,
    region: data.region,
    avatarUrl,
    commissionPercent: commission.percent,
    // commissionTier: commission.tier,
    commissionTier: commission.tier,
    monthlySales,
    discountPercent: num(data.referral_discount_percent),
    bank: bank
      ? {
          accountHolderName: bank.account_holder_name,
          bankName: bank.bank_name,
          bankCountry: bank.bank_country,
          accountNumber: bank.account_number_or_iban,
          swiftBic: bank.swift_bic,
          routingCode: bank.routing_code,
          payoutCurrency: bank.payout_currency,
        }
      : null,
    countries,
  };
}
