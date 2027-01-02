// Server-side reads for the master Payouts page. Import only from server
// components and server actions (client files may import the TYPES).
//
// Nothing here calculates money. The eligible commissions and the totals
// come from the database (master-payouts.sql).

import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type PayoutStatus = "requested" | "approved" | "paid" | "rejected";

export type EligibleCommission = {
  commissionId: string;
  orderNumber: string;
  kind: "override" | "joining_bonus";
  associateName: string;
  shippedAt: string | null;
  baseUsd: number | null; // null for a joining bonus
  percent: number | null; // null for a joining bonus
  amountUsd: number;
};

export type MasterEarningsSummary = {
  pendingUsd: number;
  availableUsd: number; // after refund adjustments
  refundAdjustmentsUsd: number; // zero or negative
  inReviewUsd: number;
  paidUsd: number;
};

export type MasterBankSummary = {
  accountHolderName: string;
  bankName: string;
  bankCountry: string;
  accountMasked: string;
  payoutCurrency: string;
};

export type MasterPayoutRequest = {
  id: string;
  requestNumber: string;
  status: PayoutStatus;
  commissionCount: number; // refund adjustments are not counted
  itemsTotalUsd: number;
  adjustmentsUsd: number;
  totalUsd: number;
  payoutCurrency: string;
  totalPayoutAmount: number | null;
  requestedAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  paidAt: string | null;
};

export type MasterPayoutPageData = {
  summary: MasterEarningsSummary;
  eligible: EligibleCommission[];
  bank: MasterBankSummary | null;
  minPayoutUsd: number;
  requests: MasterPayoutRequest[];
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const numOrNull = (v: unknown): number | null => (v == null ? null : num(v));

const maskAccount = (value: string) => {
  const v = value.replace(/\s+/g, "");
  return v.length <= 4 ? "••••" : `•••• ${v.slice(-4)}`;
};

export async function getMasterPayoutPageData(): Promise<MasterPayoutPageData | null> {
  await requireRole("master");

  const supabase = await createClient();

  // The database finds the master from the signed-in user.
  const { data: masterId, error: idError } =
    await supabase.rpc("current_master_id");
  if (idError || !masterId) return null;

  const [summaryResult, eligibleResult, bankResult, requestsResult, minResult] =
    await Promise.all([
      supabase.rpc("master_earnings_summary", { p_master_id: masterId }),
      supabase.rpc("master_payable_commissions", { p_master_id: masterId }),
      supabase
        .from("master_bank_details")
        .select(
          "account_holder_name, bank_name, bank_country, account_number_or_iban, payout_currency",
        )
        .eq("master_id", masterId)
        .maybeSingle(),
      supabase
        .from("master_payout_requests")
        .select(
          "id, request_number, status, items_total_usd, adjustments_usd, total_usd, payout_currency, total_payout_amount, requested_at, approved_at, rejected_at, rejection_reason, paid_at, master_payout_request_items ( kind )",
        )
        .eq("master_id", masterId)
        .order("requested_at", { ascending: false })
        .limit(50),
      supabase.rpc("get_master_min_payout_usd"),
    ]);

  if (summaryResult.error) {
    throw new Error(`Failed to load earnings: ${summaryResult.error.message}`);
  }
  if (eligibleResult.error) {
    throw new Error(
      `Failed to load commissions: ${eligibleResult.error.message}`,
    );
  }
  if (bankResult.error) {
    throw new Error(`Failed to load bank details: ${bankResult.error.message}`);
  }
  if (requestsResult.error) {
    throw new Error(`Failed to load requests: ${requestsResult.error.message}`);
  }

  const s = ((summaryResult.data ?? []) as Record<string, unknown>[])[0] ?? {};

  const eligible: EligibleCommission[] = (
    (eligibleResult.data ?? []) as Record<string, unknown>[]
  ).map((c) => ({
    commissionId: c.commission_id as string,
    orderNumber: c.order_number as string,
    kind: c.kind as EligibleCommission["kind"],
    associateName: (c.associate_name as string | null) ?? "",
    shippedAt: (c.shipped_at as string | null) ?? null,
    baseUsd: numOrNull(c.base_usd),
    percent: numOrNull(c.percent),
    amountUsd: num(c.amount_usd),
  }));

  const bankRow = bankResult.data;
  const bank: MasterBankSummary | null = bankRow
    ? {
        accountHolderName: bankRow.account_holder_name,
        bankName: bankRow.bank_name,
        bankCountry: bankRow.bank_country,
        accountMasked: maskAccount(bankRow.account_number_or_iban),
        payoutCurrency: String(bankRow.payout_currency).toUpperCase(),
      }
    : null;

  const requests: MasterPayoutRequest[] = (requestsResult.data ?? []).map(
    (r) => {
      const items = (r.master_payout_request_items ?? []) as { kind: string }[];
      return {
        id: r.id,
        requestNumber: r.request_number,
        status: r.status as PayoutStatus,
        commissionCount: items.filter((i) => i.kind !== "reversal").length,
        itemsTotalUsd: num(r.items_total_usd),
        adjustmentsUsd: num(r.adjustments_usd),
        totalUsd: num(r.total_usd),
        payoutCurrency: r.payout_currency,
        totalPayoutAmount: numOrNull(r.total_payout_amount),
        requestedAt: r.requested_at,
        approvedAt: r.approved_at,
        rejectedAt: r.rejected_at,
        rejectionReason: r.rejection_reason,
        paidAt: r.paid_at,
      };
    },
  );

  return {
    summary: {
      pendingUsd: num(s.pending_usd),
      availableUsd: num(s.available_usd),
      refundAdjustmentsUsd: num(s.refund_adjustments_usd),
      inReviewUsd: num(s.in_review_usd),
      paidUsd: num(s.paid_usd),
    },
    eligible,
    bank,
    // The database enforces the minimum again when a request is sent.
    minPayoutUsd: minResult.error ? 1 : num(minResult.data),
    requests,
  };
}