// Server-side read for the master Settings page. Import only from server
// components and server actions, never from a "use client" file (client
// files may import the TYPES below, which are erased at build).
//
// The profile comes from my_master_profile(), which returns only the
// signed-in master's own safe columns. The browser never sends an id.

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type MyMasterProfile = {
  id: string;
  name: string;
  email: string; // login identity, shown read-only
  phone: string | null;
  country: string | null;
  region: string | null;
  status: string;
  tierName: string; // set by the admin, shown read-only
  tierIcon: string | null;
  joiningBonusUsd: number;
  overridePercent: number;
  avatarUrl: string | null; // short-lived signed link, null = no photo
  bank: MyBankDetails | null; // null until the master saves them
  countries: string[]; // suggestions for the bank country field
};

// Bank details exactly as saved. The master sees and can edit their own
// full account number.
export type MyBankDetails = {
  accountHolderName: string;
  bankName: string;
  bankCountry: string;
  accountNumber: string;
  swiftBic: string | null;
  routingCode: string | null;
  payoutCurrency: string;
};

type RawProfile = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  region: string | null;
  status: string | null;
  tier_name: string | null;
  tier_icon: string | null;
  joining_bonus_usd: number | string | null;
  override_percent: number | string | null;
};

type BankRow = {
  account_holder_name: string;
  bank_name: string;
  bank_country: string;
  account_number_or_iban: string;
  swift_bic: string | null;
  routing_code: string | null;
  payout_currency: string;
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// Returns null when the login has no master row.
export async function getMyMasterProfile(): Promise<MyMasterProfile | null> {
  await requireRole("master");
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("my_master_profile");
  if (error) {
    throw new Error(`Failed to load your profile: ${error.message}`);
  }

  // A function that returns a table comes back as a list of rows.
  const row = (data as RawProfile[] | null)?.[0];
  if (!row) return null;

  // Independent reads, so run them together.
  const [bankResult, countriesResult, avatarResult] = await Promise.all([
    supabase
      .from("master_bank_details")
      .select(
        "account_holder_name, bank_name, bank_country, account_number_or_iban, swift_bic, routing_code, payout_currency",
      )
      .eq("master_id", row.id)
      .maybeSingle(),
    supabase.from("countries").select("name").eq("active", true).order("name"),
    supabase.rpc("my_master_avatar_path"),
  ]);

  if (bankResult.error) {
    throw new Error(`Failed to load bank details: ${bankResult.error.message}`);
  }
  const bank = bankResult.data as BankRow | null;

  // The bucket is private: make a 1-hour signed link. A photo problem never
  // fails the page.
  const avatarPath = avatarResult.data as string | null;
  const signedAvatar = avatarPath
    ? await supabase.storage
        .from("master-avatars")
        .createSignedUrl(avatarPath, 60 * 60)
    : null;

  // If countries can't be read, the form falls back to typing by hand.
  const countries = (countriesResult.data ?? [])
    .map((c) => c.name as string)
    .filter(Boolean);

  return {
    id: row.id,
    name: row.name ?? "",
    email: row.email ?? "",
    phone: row.phone,
    country: row.country,
    region: row.region,
    status: row.status ?? "",
    tierName: row.tier_name ?? "Master",
    tierIcon: row.tier_icon,
    joiningBonusUsd: num(row.joining_bonus_usd),
    overridePercent: num(row.override_percent),
    avatarUrl: signedAvatar?.data?.signedUrl ?? null,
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