import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import type { MasterTierStatus } from "@/lib/admin/master-tier-actions";

const MISSING_CODES = new Set(["PGRST205", "PGRST204", "42P01", "42703"]);
const isMissing = (e: { code?: string } | null) =>
  !!e?.code && MISSING_CODES.has(e.code);

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/* ------------------------------ Tiers ------------------------------ */

export type MasterTierListItem = {
  id: string;
  name: string;
  joiningBonusUsd: number;
  overridePercent: number;
  sortOrder: number;
  status: MasterTierStatus;
  masterCount: number;
  updatedAt: string;
  iconKey: string;
};

export async function listMasterTiers(): Promise<MasterTierListItem[]> {
  await requireRole("admin");
  const supabase = await createClient();

  const [tiers, masters] = await Promise.all([
    supabase
      .from("master_tiers")
      .select("id, name, joining_bonus_usd, override_percent, sort_order, status, updated_at, icon_key")
      .order("sort_order")
      .order("created_at"),
    supabase.from("masters").select("tier_id").neq("status", "deleted"),
  ]);

  if (tiers.error) {
    if (isMissing(tiers.error)) return [];
    throw new Error(`Failed to load master tiers: ${tiers.error.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of masters.data ?? []) {
    counts.set(row.tier_id, (counts.get(row.tier_id) ?? 0) + 1);
  }

  return (tiers.data ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    joiningBonusUsd: num(t.joining_bonus_usd),
    overridePercent: num(t.override_percent),
    sortOrder: t.sort_order,
    status: t.status,
    masterCount: counts.get(t.id) ?? 0,
    updatedAt: t.updated_at,
    iconKey: t.icon_key,
  }));
}

export type MasterTierOption = {
  id: string;
  name: string;
  joiningBonusUsd: number;
  overridePercent: number;
  status: MasterTierStatus;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Active tiers, plus the master's CURRENT tier even if it was deactivated,
// so editing an existing master never shows a blank select.
export async function listMasterTierOptions(
  currentTierId?: string | null,
): Promise<MasterTierOption[]> {
  await requireRole("admin");
  const supabase = await createClient();

  let query = supabase
    .from("master_tiers")
    .select("id, name, joining_bonus_usd, override_percent, status")
    .order("sort_order")
    .order("created_at");

  if (currentTierId && UUID_RE.test(currentTierId)) {
    query = query.or(`status.eq.active,id.eq.${currentTierId}`);
  } else {
    query = query.eq("status", "active");
  }

  const { data, error } = await query;
  if (error) {
    if (isMissing(error)) return [];
    throw new Error(`Failed to load master tiers: ${error.message}`);
  }

  return (data ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    joiningBonusUsd: num(t.joining_bonus_usd),
    overridePercent: num(t.override_percent),
    status: t.status,
  }));
}

/* ----------------------------- Masters ----------------------------- */

export type MasterStatus = "active" | "inactive";

type TierJoin = {
  name: string;
  joining_bonus_usd: number | string;
  override_percent: number | string;
};
function pickTier(t: unknown): TierJoin | null {
  const row = Array.isArray(t) ? t[0] : t;
  return (row as TierJoin | null | undefined) ?? null;
}

export type MasterListItem = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  region: string | null;
  status: MasterStatus;
  tierId: string;
  tierName: string;
  joiningBonusUsd: number;
  overridePercent: number;
  associateCount: number;
  updatedAt: string;
  hasAccount: boolean;
};

export type MasterListResult = {
  items: MasterListItem[];
  total: number;
  page: number;
  pageSize: number;
};

const DEFAULT_PAGE_SIZE = 20;

export async function listMasters(params: {
  search?: string;
  status?: MasterStatus | "all";
  page?: number;
  pageSize?: number;
}): Promise<MasterListResult> {
  await requireRole("admin");

  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const supabase = await createClient();

  let query = supabase
    .from("masters")
    .select(
      "id, name, email, phone, country, region, status, tier_id, profile_id, updated_at, tier:master_tiers ( name, joining_bonus_usd, override_percent )",
      { count: "exact" },
    )
    .neq("status", "deleted")
    .order("updated_at", { ascending: false })
    .range(from, to);

  const search = params.search?.trim().replace(/[,()]/g, " ");
  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }
  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status);
  }

  const { data, error, count } = await query;
  if (error) {
    if (isMissing(error)) return { items: [], total: 0, page, pageSize };
    throw new Error(`Failed to load masters: ${error.message}`);
  }

  // One query for all associate counts on this page (no per-row queries).
  const ids = (data ?? []).map((r) => r.id);
  const counts = new Map<string, number>();
  if (ids.length > 0) {
    const { data: rows } = await supabase
      .from("stockists")
      .select("master_id")
      .in("master_id", ids)
      .neq("status", "deleted");
    for (const r of rows ?? []) {
      if (r.master_id) counts.set(r.master_id, (counts.get(r.master_id) ?? 0) + 1);
    }
  }

  const items: MasterListItem[] = (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    country: row.country,
    region: row.region,
    status: row.status,
    tierId: row.tier_id,
    tierName: pickTier(row.tier)?.name ?? "—",
    joiningBonusUsd: num(pickTier(row.tier)?.joining_bonus_usd),
    overridePercent: num(pickTier(row.tier)?.override_percent),
    associateCount: counts.get(row.id) ?? 0,
    updatedAt: row.updated_at,
    hasAccount: row.profile_id != null,
  }));

  return { items, total: count ?? 0, page, pageSize };
}

export type MasterDetail = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  region: string | null;
  status: MasterStatus;
  tierId: string;
  tierName: string;
  notes: string | null;
  hasAccount: boolean;
  associates: { id: string; name: string; status: string }[];
  createdAt: string;
  updatedAt: string;
};

export async function getMasterById(id: string): Promise<MasterDetail | null> {
  await requireRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("masters")
    .select(
      "id, name, email, phone, country, region, status, tier_id, profile_id, notes, created_at, updated_at, tier:master_tiers ( name, joining_bonus_usd, override_percent )",
    )
    .eq("id", id)
    .neq("status", "deleted")
    .maybeSingle();

  if (error) {
    if (isMissing(error)) return null;
    throw new Error(`Failed to load master: ${error.message}`);
  }
  if (!data) return null;

  const { data: assoc } = await supabase
    .from("stockists")
    .select("id, name, status")
    .eq("master_id", id)
    .neq("status", "deleted")
    .order("name");

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    region: data.region,
    status: data.status,
    tierId: data.tier_id,
    tierName: pickTier(data.tier)?.name ?? "—",
    notes: data.notes,
    hasAccount: data.profile_id != null,
    associates: (assoc ?? []).map((a) => ({
      id: a.id,
      name: a.name,
      status: a.status,
    })),
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function isMasterEmailTaken(
  email: string,
  excludeId?: string,
): Promise<boolean> {
  await requireRole("admin");
  const supabase = await createClient();

  let query = supabase
    .from("masters")
    .select("id")
    .eq("email", email.trim().toLowerCase())
    .limit(1);
  if (excludeId) query = query.neq("id", excludeId);

  const { data, error } = await query;
  if (error) {
    if (isMissing(error)) return false;
    throw new Error(`Failed to check email: ${error.message}`);
  }
  return (data?.length ?? 0) > 0;
}

export type MasterFieldSuggestions = { country: string[]; region: string[] };

export async function getMasterFieldSuggestions(): Promise<MasterFieldSuggestions> {
  await requireRole("admin");
  const supabase = await createClient();

  const [masters, countries] = await Promise.all([
    supabase.from("masters").select("country, region"),
    supabase.from("countries").select("name").eq("active", true),
  ]);

  const uniq = (arr: (string | null | undefined)[]) => {
    const seen = new Map<string, string>();
    for (const raw of arr) {
      const value = raw?.trim();
      if (value && !seen.has(value.toLowerCase())) {
        seen.set(value.toLowerCase(), value);
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
  };

  const rows = masters.data ?? [];
  return {
    country: uniq([
      ...rows.map((r) => r.country),
      ...(countries.data ?? []).map((c) => c.name),
    ]),
    region: uniq(rows.map((r) => r.region)),
  };
}