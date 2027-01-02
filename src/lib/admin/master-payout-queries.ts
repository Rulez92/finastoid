// Server-side reads for the admin MASTER payout screens (list + one
// request). Admin only: requireRole("admin") here and RLS in the database.
// Nothing here calculates money.

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import type { PayoutStatus } from "@/lib/master/master-payout-queries";

export const MASTER_PAYOUT_STATUSES: PayoutStatus[] = [
  "requested",
  "approved",
  "paid",
  "rejected",
];

export type AdminMasterPayoutRow = {
  id: string;
  requestNumber: string;
  status: PayoutStatus;
  masterName: string;
  holderName: string;
  commissionCount: number; // refund adjustments are not counted
  totalUsd: number;
  payoutCurrency: string;
  totalPayoutAmount: number | null;
  requestedAt: string;
};

export type AdminMasterPayoutList = {
  rows: AdminMasterPayoutRow[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminMasterPayoutItem = {
  id: string;
  orderNumber: string;
  kind: "override" | "joining_bonus" | "reversal";
  baseUsd: number | null;
  percent: number | null;
  amountUsd: number; // negative for a reversal
};

export type AdminMasterPayoutEvent = {
  event: "requested" | "approved" | "rejected" | "paid";
  note: string | null;
  createdAt: string;
};

export type AdminMasterPayoutDetail = {
  id: string;
  requestNumber: string;
  status: PayoutStatus;
  masterId: string;
  masterName: string;
  masterEmail: string;
  itemsTotalUsd: number;
  adjustmentsUsd: number;
  totalUsd: number;
  payoutCurrency: string;
  totalPayoutAmount: number | null;
  fxRateToUsd: number | null;
  fxRateUpdatedAt: string | null;
  // Full account number: the admin needs it to make the payment.
  bank: {
    accountHolderName: string;
    bankName: string;
    bankCountry: string;
    accountNumberOrIban: string;
    swiftBic: string | null;
    routingCode: string | null;
    payoutCurrency: string;
  };
  requestedAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  paidAt: string | null;
  paymentReference: string | null;
  paidAmount: number | null;
  paidCurrency: string | null;
  proofUrl: string | null; // short-lived signed link
  items: AdminMasterPayoutItem[];
  events: AdminMasterPayoutEvent[];
};

const PAGE_SIZE = 20;
const PROOF_BUCKET = "payout-proofs";
const PROOF_LINK_SECONDS = 60 * 60;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const numOrNull = (v: unknown): number | null => (v == null ? null : num(v));
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strOrNull = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : null;

// A one-to-one relation can come back as an object or a one-element array.
function embeddedOne<T>(value: unknown): T | null {
  const first = Array.isArray(value) ? value[0] : value;
  return (first as T | null | undefined) ?? null;
}

export async function getAdminMasterPayoutList(params: {
  status?: string;
  search?: string;
  page?: number;
}): Promise<AdminMasterPayoutList> {
  await requireRole("admin");

  const page = Math.max(1, Math.floor(params.page ?? 1) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const supabase = await createClient();

  let query = supabase
    .from("master_payout_requests")
    .select(
      "id, request_number, status, total_usd, payout_currency, total_payout_amount, requested_at, holder:bank_snapshot->>account_holder_name, master:masters ( name ), master_payout_request_items ( kind )",
      { count: "exact" },
    )
    .order("requested_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (
    params.status &&
    MASTER_PAYOUT_STATUSES.includes(params.status as PayoutStatus)
  ) {
    query = query.eq("status", params.status);
  }

  // Remove characters that mean something in a LIKE pattern.
  const term = (params.search ?? "").replace(/[%_,()\\]/g, "").trim();
  if (term) {
    query = query.ilike("request_number", `%${term}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    throw new Error(`Failed to load master payout requests: ${error.message}`);
  }

  const rows: AdminMasterPayoutRow[] = (
    (data ?? []) as unknown as Record<string, unknown>[]
  ).map((r) => {
    const items = (r.master_payout_request_items ?? []) as { kind: string }[];
    return {
      id: r.id as string,
      requestNumber: r.request_number as string,
      status: r.status as PayoutStatus,
      masterName: str(embeddedOne<{ name?: string }>(r.master)?.name),
      holderName: str(r.holder),
      commissionCount: items.filter((i) => i.kind !== "reversal").length,
      totalUsd: num(r.total_usd),
      payoutCurrency: r.payout_currency as string,
      totalPayoutAmount: numOrNull(r.total_payout_amount),
      requestedAt: r.requested_at as string,
    };
  });

  return { rows, total: count ?? 0, page, pageSize: PAGE_SIZE };
}

export async function getAdminMasterPayoutDetail(
  id: string,
): Promise<AdminMasterPayoutDetail | null> {
  await requireRole("admin");

  if (!UUID_RE.test(id)) return null;

  const supabase = await createClient();

  const [requestResult, itemsResult, eventsResult] = await Promise.all([
    supabase
      .from("master_payout_requests")
      .select("*, master:masters ( name, email )")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("master_payout_request_items")
      .select("id, order_number, kind, base_usd, percent, amount_usd")
      .eq("payout_request_id", id)
      .order("order_number", { ascending: true }),
    supabase
      .from("master_payout_events")
      .select("event, note, created_at")
      .eq("payout_request_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (requestResult.error) {
    throw new Error(`Failed to load request: ${requestResult.error.message}`);
  }
  if (itemsResult.error) {
    throw new Error(`Failed to load commissions: ${itemsResult.error.message}`);
  }
  if (eventsResult.error) {
    throw new Error(`Failed to load history: ${eventsResult.error.message}`);
  }

  const r = requestResult.data as Record<string, unknown> | null;
  if (!r) return null;

  const snap = (r.bank_snapshot ?? {}) as Record<string, unknown>;
  const master = embeddedOne<{ name?: string; email?: string }>(r.master);

  let proofUrl: string | null = null;
  const proofPath = strOrNull(r.payment_proof_path);
  if (proofPath) {
    const { data: signed } = await supabase.storage
      .from(PROOF_BUCKET)
      .createSignedUrl(proofPath, PROOF_LINK_SECONDS);
    proofUrl = signed?.signedUrl ?? null;
  }

  return {
    id: r.id as string,
    requestNumber: r.request_number as string,
    status: r.status as PayoutStatus,
    masterId: r.master_id as string,
    masterName: str(master?.name),
    masterEmail: str(master?.email),
    itemsTotalUsd: num(r.items_total_usd),
    adjustmentsUsd: num(r.adjustments_usd),
    totalUsd: num(r.total_usd),
    payoutCurrency: r.payout_currency as string,
    totalPayoutAmount: numOrNull(r.total_payout_amount),
    fxRateToUsd: numOrNull(r.fx_rate_to_usd),
    fxRateUpdatedAt: strOrNull(r.fx_rate_updated_at),
    bank: {
      accountHolderName: str(snap.account_holder_name),
      bankName: str(snap.bank_name),
      bankCountry: str(snap.bank_country),
      accountNumberOrIban: str(snap.account_number_or_iban),
      swiftBic: strOrNull(snap.swift_bic),
      routingCode: strOrNull(snap.routing_code),
      payoutCurrency:
        str(snap.payout_currency) || (r.payout_currency as string),
    },
    requestedAt: r.requested_at as string,
    approvedAt: strOrNull(r.approved_at),
    rejectedAt: strOrNull(r.rejected_at),
    rejectionReason: strOrNull(r.rejection_reason),
    paidAt: strOrNull(r.paid_at),
    paymentReference: strOrNull(r.payment_reference),
    paidAmount: numOrNull(r.paid_amount),
    paidCurrency: strOrNull(r.paid_currency),
    proofUrl,
    items: (itemsResult.data ?? []).map((i) => ({
      id: i.id as string,
      orderNumber: i.order_number as string,
      kind: i.kind as AdminMasterPayoutItem["kind"],
      baseUsd: numOrNull(i.base_usd),
      percent: numOrNull(i.percent),
      amountUsd: num(i.amount_usd),
    })),
    events: (eventsResult.data ?? []).map((e) => ({
      event: e.event as AdminMasterPayoutEvent["event"],
      note: (e.note as string | null) ?? null,
      createdAt: e.created_at as string,
    })),
  };
}