"use client";

// Earnings cards, the commissions the master can tick, and the request
// button. The total here is only a PREVIEW.

import { useState } from "react";
import Link from "next/link";
import { Alert, Button, Card, Space, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import type {
  EligibleCommission,
  MasterBankSummary,
  MasterEarningsSummary,
} from "@/lib/master/master-payout-queries";
import EarningsCards from "./earnings-card";
import RequestPayoutDialog from "./request-payout-dialog";

const MAX_ITEMS = 200;
const SETTINGS_PATH = "/master/settings";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );

const shortDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
    : "-";

const columns: TableColumnsType<EligibleCommission> = [
  { title: "Order", dataIndex: "orderNumber", width: 170 },
  { title: "Associate", dataIndex: "associateName", width: 160 },
  {
    title: "Type",
    dataIndex: "kind",
    width: 130,
    render: (v: EligibleCommission["kind"]) =>
      v === "joining_bonus" ? (
        <Tag color="gold">Joining bonus</Tag>
      ) : (
        <Tag color="green">Override</Tag>
      ),
  },
  { title: "Shipped", dataIndex: "shippedAt", width: 120, render: shortDate },
  {
    title: "Order amount",
    dataIndex: "baseUsd",
    width: 130,
    render: (v: number | null) => (v == null ? "-" : usd(v)),
  },
  {
    title: "Rate",
    dataIndex: "percent",
    width: 80,
    render: (v: number | null) => (v == null ? "-" : `${v}%`),
  },
  {
    title: "Earning",
    dataIndex: "amountUsd",
    width: 120,
    render: (v: number) => <strong>{usd(v)}</strong>,
  },
];

type Props = {
  summary: MasterEarningsSummary;
  eligible: EligibleCommission[];
  bank: MasterBankSummary | null;
  minPayoutUsd: number;
};

export default function EligibleCommissionsTable({
  summary,
  eligible,
  bank,
  minPayoutUsd,
}: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Only ids that are still eligible count, in case the data was refreshed.
  const picked = eligible.filter((c) => selected.includes(c.commissionId));
  const itemsTotal =
    Math.round(picked.reduce((sum, c) => sum + c.amountUsd, 0) * 100) / 100;
  const total =
    Math.round((itemsTotal + summary.refundAdjustmentsUsd) * 100) / 100;

  const disabledReason = !bank
    ? "Add your bank details in Settings first."
    : eligible.length === 0
      ? "No earnings are ready for payout yet."
      : picked.length === 0
        ? "Select at least one commission to request a payout."
        : picked.length > MAX_ITEMS
          ? `Select at most ${MAX_ITEMS} commissions.`
          : total <= 0
            ? "Your total after refund adjustments is not positive yet."
            : total < minPayoutUsd
              ? `Minimum payout is ${usd(minPayoutUsd)}.`
              : null;

  const selectable = eligible.slice(0, MAX_ITEMS).map((c) => c.commissionId);
  const allSelected =
    selectable.length > 0 && picked.length === selectable.length;

  return (
    <>
      <EarningsCards summary={summary} />

      <Card
        className="aff-card aff-payout-card"
        bordered={false}
        title="Earnings Eligible for Payout"
      >
        {!bank && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Add your bank details first"
            description={<Link href={SETTINGS_PATH}>Go to Settings</Link>}
          />
        )}

        <Table<EligibleCommission>
          size="middle"
          className="aff-orders-table"
          rowKey="commissionId"
          columns={columns}
          dataSource={eligible}
          pagination={false}
          scroll={{ x: 900, y: 420 }}
          locale={{
            emptyText:
              "No earnings are eligible yet. An earning becomes eligible once its order has shipped and the refund period has ended.",
          }}
          rowSelection={{
            selectedRowKeys: selected,
            onChange: (keys) => setSelected(keys as string[]),
          }}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800 p-4">
          <Space direction="vertical" size={0}>
            <span className="font-sans text-[13px] text-aff-cream-50/75">
              {picked.length} selected
            </span>
            <span className="font-display text-[22px] font-semibold text-aff-gold-300">
              {usd(picked.length ? total : 0)}
            </span>
            {summary.refundAdjustmentsUsd < 0 && picked.length > 0 && (
              <span className="font-sans text-[12px] text-aff-cream-50/70">
                {usd(itemsTotal)} earnings {usd(summary.refundAdjustmentsUsd)}{" "}
                refund adjustment
              </span>
            )}
          </Space>

          <Space wrap>
            {eligible.length > 0 && (
              <Button onClick={() => setSelected(allSelected ? [] : selectable)}>
                {allSelected ? "Clear all" : "Select all"}
              </Button>
            )}
            <Button
              type="primary"
              disabled={disabledReason !== null}
              onClick={() => setDialogOpen(true)}
              className="disabled:!border-aff-cream-50/30 disabled:!bg-white/10 disabled:!text-aff-cream-50/60"
            >
              Request payout
            </Button>
          </Space>

          {disabledReason && (
            <p className="w-full font-sans text-[12.5px] text-aff-gold-300">
              {disabledReason}
            </p>
          )}
        </div>
      </Card>

      {bank && (
        <RequestPayoutDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSuccess={() => setSelected([])}
          commissionIds={picked.map((c) => c.commissionId)}
          itemsTotalUsd={itemsTotal}
          adjustmentsUsd={summary.refundAdjustmentsUsd}
          totalUsd={total}
          bank={bank}
        />
      )}
    </>
  );
}