// Server-side read for the master Dashboard. Client files may import the
// TYPES only. Save as: lib/master/dashboard-queries.ts
//
// Nothing is calculated here: everything comes from my_master_dashboard().

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_RANGE,
  type CustomRange,
  type DashboardRange,
} from "@/lib/affiliate/dashboard-ranges";

export type MasterDashboardDay = {
  day: string; // UTC day; first day of the month for 12m
  earningsUsd: number;
  orders: number;
};

export type TopAssociate = {
  name: string;
  orders: number;
  salesUsd: number;
  earningsUsd: number;
};

export type EarningStatus =
  | "pending"
  | "available"
  | "in_review"
  | "paid"
  | "refunded"
  | "cancelled";

export type RecentEarning = {
  id: string;
  orderNumber: string;
  kind: "override" | "joining_bonus";
  associateName: string;
  amountUsd: number;
  createdAt: string;
  status: EarningStatus;
};

export type MasterDashboard = {
  range: DashboardRange;
  bucket: "day" | "month";
  summary: {
    availableUsd: number;
    pendingUsd: number;
    inReviewUsd: number;
    paidUsd: number;
  };
  activeAssociates: number;
  period: { earningsUsd: number; orders: number; salesUsd: number };
  daily: MasterDashboardDay[];
  topAssociates: TopAssociate[];
  recent: RecentEarning[];
};

type Num = number | string;

type Raw = {
  bucket?: string;
  summary?: {
    available_usd?: Num;
    pending_usd?: Num;
    in_review_usd?: Num;
    paid_usd?: Num;
  };
  active_associates?: Num;
  period?: { earnings_usd?: Num; orders?: Num; sales_usd?: Num };
  daily?: { day: string; earnings_usd: Num; orders: Num }[];
  top_associates?: {
    name: string;
    orders: Num;
    sales_usd: Num;
    earnings_usd: Num;
  }[];
  recent?: {
    id: string;
    order_number: string;
    kind: RecentEarning["kind"];
    associate_name: string;
    amount_usd: Num;
    created_at: string;
    status: EarningStatus;
  }[];
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export async function getMyMasterDashboard(
  range: DashboardRange = DEFAULT_RANGE,
  custom: CustomRange | null = null,
): Promise<MasterDashboard> {
  await requireRole("master");
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("my_master_dashboard", {
    p_range: custom ? "custom" : range,
    p_from: custom?.from ?? null,
    p_to: custom?.to ?? null,
  });

  if (error) {
    throw new Error(`Failed to load dashboard: ${error.message}`);
  }

  const d = (data ?? {}) as Raw;

  return {
    range,
    bucket: d.bucket === "month" ? "month" : "day",
    summary: {
      availableUsd: num(d.summary?.available_usd),
      pendingUsd: num(d.summary?.pending_usd),
      inReviewUsd: num(d.summary?.in_review_usd),
      paidUsd: num(d.summary?.paid_usd),
    },
    activeAssociates: num(d.active_associates),
    period: {
      earningsUsd: num(d.period?.earnings_usd),
      orders: num(d.period?.orders),
      salesUsd: num(d.period?.sales_usd),
    },
    daily: (d.daily ?? []).map((p) => ({
      day: p.day,
      earningsUsd: num(p.earnings_usd),
      orders: num(p.orders),
    })),
    topAssociates: (d.top_associates ?? []).map((a) => ({
      name: a.name,
      orders: num(a.orders),
      salesUsd: num(a.sales_usd),
      earningsUsd: num(a.earnings_usd),
    })),
    recent: (d.recent ?? []).map((r) => ({
      id: r.id,
      orderNumber: r.order_number,
      kind: r.kind,
      associateName: r.associate_name,
      amountUsd: num(r.amount_usd),
      createdAt: r.created_at,
      status: r.status,
    })),
  };
}