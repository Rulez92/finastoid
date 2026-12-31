import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type MyMasterProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  region: string | null;
  status: string;
  tierName: string;
  tierIcon: string | null;
  joiningBonusUsd: number;
  overridePercent: number;
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// Calls my_master_profile(): returns only the signed-in master's own row,
// with the tier's bonus and override. No notes, no other masters.
export async function getMyMasterProfile(): Promise<MyMasterProfile | null> {
  await requireRole("master");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_master_profile");
  if (error) throw new Error(`Failed to load your profile: ${error.message}`);

  const row = (Array.isArray(data) ? data[0] : data) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;

  return {
    id: row.id as string,
    name: (row.name as string) ?? "",
    email: (row.email as string) ?? "",
    phone: (row.phone as string | null) ?? null,
    country: (row.country as string | null) ?? null,
    region: (row.region as string | null) ?? null,
    status: (row.status as string) ?? "",
    tierName: (row.tier_name as string) ?? "Master",
    tierIcon: (row.tier_icon as string | null) ?? null,
    joiningBonusUsd: num(row.joining_bonus_usd),
    overridePercent: num(row.override_percent),
  };
}