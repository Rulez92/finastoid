import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import type { RequestCounts, RequestStatus } from "@/lib/admin/request-queries";

export type MasterRequestItem = {
  id: string;
  status: RequestStatus;
  masterName: string;
  name: string;
  email: string;
  phone: string;
  tierName: string;
  tierPriceUsd: number;
  commissionPercent: number;
  note: string | null;
  adminNote: string | null;
  createdAt: string;
};

const PAGE_SIZE = 20;

export async function listMasterRequests(status: RequestStatus, page: number) {
  await requireRole("admin");
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;

  const { data, error, count } = await supabase
    .from("master_associate_requests")
    .select(
      `id, status, associate_name, associate_email, associate_phone,
       tier_name, tier_price_usd, tier_commission_percent,
       note, admin_note, created_at, master:masters ( name )`,
      { count: "exact" },
    )
    .eq("status", status)
    .order("created_at", { ascending: status === "pending" })
    .range(from, from + PAGE_SIZE - 1);

  if (error) throw new Error(`Failed to load requests: ${error.message}`);

  const items: MasterRequestItem[] = (data ?? []).map((r: any) => ({
    id: r.id,
    status: r.status,
    masterName: (Array.isArray(r.master) ? r.master[0] : r.master)?.name ?? "-",
    name: r.associate_name,
    email: r.associate_email,
    phone: r.associate_phone,
    tierName: r.tier_name,
    tierPriceUsd: Number(r.tier_price_usd),
    commissionPercent: Number(r.tier_commission_percent),
    note: r.note,
    adminNote: r.admin_note,
    createdAt: r.created_at,
  }));

  return { items, total: count ?? 0, pageSize: PAGE_SIZE };
}

export async function getMasterRequestCounts(): Promise<RequestCounts> {
  await requireRole("admin");
  const supabase = await createClient();

  const countOf = async (status: RequestStatus) => {
    const { count, error } = await supabase
      .from("master_associate_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", status);
    if (error) throw new Error(`Failed to count requests: ${error.message}`);
    return count ?? 0;
  };

  const [pending, approved, rejected] = await Promise.all([
    countOf("pending"),
    countOf("approved"),
    countOf("rejected"),
  ]);
  return { pending, approved, rejected };
}