"use client";

// One master payout request: amounts, bank details, commissions, history
// and the action buttons.

import Link from "next/link";
import {
  Alert,
  Breadcrumb,
  Descriptions,
  Table,
  Timeline,
  Typography,
} from "antd";
import type { TableColumnsType } from "antd";
import type { ReactNode } from "react";
import type {
  AdminMasterPayoutDetail,
  AdminMasterPayoutItem,
} from "@/lib/admin/master-payout-queries";
import PayoutStatusBadge from "@/components/associate/payouts/payout-status-badge";
import MasterPayoutActions from "./payout-actions";

const money = (amount: number, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
};

const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }) + " (Jakarta)"
    : "-";

const EVENT_LABEL = {
  requested: "Requested by master",
  approved: "Approved",
  rejected: "Rejected",
  paid: "Marked as paid",
};

const EVENT_COLOR = {
  requested: "#ac834e",
  approved: "#0a210c",
  rejected: "#dc2626",
  paid: "#0a210c",
};

const KIND_LABEL = {
  override: "Override",
  joining_bonus: "Joining bonus",
  reversal: "Refund adjustment",
};

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="aff-card rounded-2xl border border-aff-border bg-white p-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-6">
      <h2 className="mb-4 font-display text-[18px] font-semibold text-aff-green-900">
        {title}
      </h2>
      {children}
    </section>
  );
}

const columns: TableColumnsType<AdminMasterPayoutItem> = [
  { title: "Order", dataIndex: "orderNumber", width: 180 },
  {
    title: "Type",
    dataIndex: "kind",
    width: 150,
    render: (v: AdminMasterPayoutItem["kind"]) => KIND_LABEL[v],
  },
  {
    title: "Order amount",
    dataIndex: "baseUsd",
    align: "right",
    width: 130,
    render: (v: number | null) => (v == null ? "-" : money(v)),
  },
  {
    title: "Rate",
    dataIndex: "percent",
    align: "right",
    width: 80,
    render: (v: number | null) => (v == null ? "-" : `${v}%`),
  },
  {
    title: "Earning",
    dataIndex: "amountUsd",
    align: "right",
    width: 120,
    render: (v: number) => <strong className="tabular-nums">{money(v)}</strong>,
  },
];

export default function MasterPayoutDetail({
  detail: d,
}: {
  detail: AdminMasterPayoutDetail;
}) {
  const b = d.bank;

  return (
    <>
      <div className="aff-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-aff-border bg-white px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Breadcrumb
            items={[
              { title: <Link href="/admin/master-payouts">Master Payouts</Link> },
              { title: d.requestNumber },
            ]}
          />
          <PayoutStatusBadge status={d.status} />
        </div>
        <MasterPayoutActions
          requestId={d.id}
          status={d.status}
          totalUsd={d.totalUsd}
          payoutCurrency={d.payoutCurrency}
          totalPayoutAmount={d.totalPayoutAmount}
        />
      </div>

      {d.status === "rejected" && (
        <Alert
          type="error"
          showIcon
          message="Request rejected"
          description={d.rejectionReason || "No reason was recorded."}
        />
      )}

      <SectionCard title="Master">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Name">
            {d.masterName || "Unnamed master"}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            <Typography.Text copyable>{d.masterEmail || "-"}</Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label="Requested at">
            {dateTime(d.requestedAt)}
          </Descriptions.Item>
        </Descriptions>
      </SectionCard>

      <SectionCard title="Amounts">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Earnings (USD)">
            {money(d.itemsTotalUsd)}
          </Descriptions.Item>
          <Descriptions.Item label="Refund adjustments">
            {d.adjustmentsUsd < 0 ? money(d.adjustmentsUsd) : "None"}
          </Descriptions.Item>
          <Descriptions.Item label="Total to pay (USD)">
            <Typography.Text strong>{money(d.totalUsd)}</Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label={`Approx. in ${d.payoutCurrency}`}>
            {d.totalPayoutAmount == null
              ? "No fresh exchange rate was available"
              : money(d.totalPayoutAmount, d.payoutCurrency)}
          </Descriptions.Item>
          {d.fxRateToUsd != null && (
            <Descriptions.Item label="Rate used">
              1 {d.payoutCurrency} = {d.fxRateToUsd} USD (updated{" "}
              {dateTime(d.fxRateUpdatedAt)})
            </Descriptions.Item>
          )}
        </Descriptions>
      </SectionCard>

      <SectionCard title="Bank details (saved with this request)">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Account holder">
            <Typography.Text copyable>{b.accountHolderName}</Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label="Bank">
            {b.bankName} ({b.bankCountry})
          </Descriptions.Item>
          <Descriptions.Item label="Account / IBAN">
            <Typography.Text copyable style={{ wordBreak: "break-all" }}>
              {b.accountNumberOrIban}
            </Typography.Text>
          </Descriptions.Item>
          {b.swiftBic && (
            <Descriptions.Item label="SWIFT / BIC">{b.swiftBic}</Descriptions.Item>
          )}
          {b.routingCode && (
            <Descriptions.Item label="Routing code">{b.routingCode}</Descriptions.Item>
          )}
          <Descriptions.Item label="Payout currency">
            {b.payoutCurrency}
          </Descriptions.Item>
        </Descriptions>
      </SectionCard>

      {d.status === "paid" && (
        <SectionCard title="Payment">
          <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="Paid at">{dateTime(d.paidAt)}</Descriptions.Item>
            {d.paidAmount != null && d.paidCurrency && (
              <Descriptions.Item label="Amount sent">
                {money(d.paidAmount, d.paidCurrency)}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Reference">
              {d.paymentReference || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Proof">
              {d.proofUrl ? (
                <a href={d.proofUrl} target="_blank" rel="noopener noreferrer">
                  View proof
                </a>
              ) : (
                "Unavailable"
              )}
            </Descriptions.Item>
          </Descriptions>
        </SectionCard>
      )}

      <SectionCard title={`Commissions (${d.items.length})`}>
        <Table<AdminMasterPayoutItem>
          size="middle"
          rowKey="id"
          columns={columns}
          dataSource={d.items}
          pagination={false}
          scroll={{ x: 660, y: 420 }}
        />
      </SectionCard>

      <SectionCard title="History">
        <Timeline
          items={d.events.map((e) => ({
            color: EVENT_COLOR[e.event],
            children: (
              <div>
                <Typography.Text strong>{EVENT_LABEL[e.event]}</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {dateTime(e.createdAt)}
                </Typography.Text>
                {e.note && (
                  <>
                    <br />
                    <Typography.Text>{e.note}</Typography.Text>
                  </>
                )}
              </div>
            ),
          }))}
        />
      </SectionCard>
    </>
  );
}