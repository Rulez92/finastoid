import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type AssociateTierOption = {
  id: string;
  name: string;
  purchaseAmountUsd: number;
};

export type MyAssociateRequestStatus = "pending" | "approved" | "rejected";

export type MyAssociateRequest = {
  id: string;
  status: MyAssociateRequestStatus;
  associateName: string;
  associateEmail: string;
  associatePhone: string | null;
  tierName: string;
  tierPriceUsd: number;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

export type MyAssociate = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  status: string;
  tierName: string;
  assignedAt: string;
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

type Raw = Record<string, unknown>;

// Tiers the master can pick (id, name and price only).
export async function getAssociateTierOptions(): Promise<AssociateTierOption[]> {
  await requireRole("master");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("master_associate_tier_options");
  if (error) throw new Error(`Failed to load tiers: ${error.message}`);

  return ((data ?? []) as Raw[]).map((r) => ({
    id: r.id as string,
    name: (r.name as string) ?? "",
    purchaseAmountUsd: num(r.purchase_amount),
  }));
}

// The master's own requests, newest first.
export async function getMyAssociateRequests(): Promise<MyAssociateRequest[]> {
  await requireRole("master");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_master_associate_requests");
  if (error) throw new Error(`Failed to load your requests: ${error.message}`);

  return ((data ?? []) as Raw[]).map((r) => ({
    id: r.id as string,
    status: r.status as MyAssociateRequestStatus,
    associateName: (r.associate_name as string) ?? "",
    associateEmail: (r.associate_email as string) ?? "",
    associatePhone: (r.associate_phone as string | null) ?? null,
    tierName: (r.tier_name as string) ?? "",
    tierPriceUsd: num(r.tier_price_usd),
    adminNote: (r.admin_note as string | null) ?? null,
    createdAt: r.created_at as string,
    reviewedAt: (r.reviewed_at as string | null) ?? null,
  }));
}

// Associates already assigned to this master.
export async function getMyAssociates(): Promise<MyAssociate[]> {
  await requireRole("master");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_master_associates");
  if (error) throw new Error(`Failed to load your associates: ${error.message}`);

  return ((data ?? []) as Raw[]).map((r) => ({
    id: r.id as string,
    name: (r.name as string) ?? "",
    email: (r.email as string) ?? "",
    phone: (r.phone as string | null) ?? null,
    country: (r.country as string | null) ?? null,
    status: (r.status as string) ?? "",
    tierName: (r.tier_name as string) ?? "",
    assignedAt: r.assigned_at as string,
  }));
}