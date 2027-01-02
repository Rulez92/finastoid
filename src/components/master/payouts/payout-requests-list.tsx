"use client";

// Request history. Rejected rows are opened so the reason is visible.

import { Alert, Card, Descriptions, Table } from "antd";
import type { TableColumnsType } from "antd";
import type { MasterPayoutRequest } from "@/lib/master/master-payout-queries";
import PayoutStatusBadge from "@/components/associate/payouts/payout-status-badge";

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

// Fixed time zone, so the server and the browser print the same text.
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

const columns: TableColumnsType<MasterPayoutRequest> = [
  { title: "Request", dataIndex: "requestNumber", width: 200 },
  { title: "Date", dataIndex: "requestedAt", width: 220, render: dateTime },
  { title: "Commissions", dataIndex: "commissionCount", width: 120 },
  {
    title: "Total (USD)",
    dataIndex: "totalUsd",
    width: 130,
    render: (v: number) => <strong>{money(v)}</strong>,
  },
  {
    title: "Status",
    key: "status",
    width: 120,
    render: (_: unknown, r) => <PayoutStatusBadge status={r.status} />,
  },
];

export default function PayoutRequestsList({
  requests,
}: {
  requests: MasterPayoutRequest[];
}) {
  return (
    <Card
      className="aff-card aff-payout-card"
      bordered={false}
      title="Request history"
    >
      <Table<MasterPayoutRequest>
        size="middle"
        className="aff-orders-table"
        rowKey="id"
        columns={columns}
        dataSource={requests}
        pagination={{ pageSize: 10, hideOnSinglePage: true, showSizeChanger: false }}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: "You have not sent any payout requests yet." }}
        expandable={{
          defaultExpandedRowKeys: requests
            .filter((r) => r.status === "rejected")
            .map((r) => r.id),
          expandedRowRender: (r) => (
            <div className="flex flex-col gap-3">
              {r.status === "rejected" && (
                <Alert
                  type="error"
                  showIcon
                  message="Request rejected"
                  description={`${r.rejectionReason || "No reason was given."} These earnings are available again.`}
                />
              )}
              <Descriptions size="small" column={{ xs: 1, sm: 2, lg: 3 }}>
                <Descriptions.Item label="Earnings">
                  {money(r.itemsTotalUsd)}
                </Descriptions.Item>
                {r.adjustmentsUsd < 0 && (
                  <Descriptions.Item label="Refund adjustments">
                    {money(r.adjustmentsUsd)}
                  </Descriptions.Item>
                )}
                {r.totalPayoutAmount != null && (
                  <Descriptions.Item label={`Approx. ${r.payoutCurrency}`}>
                    {money(r.totalPayoutAmount, r.payoutCurrency)}
                  </Descriptions.Item>
                )}
                {r.approvedAt && (
                  <Descriptions.Item label="Approved">
                    {dateTime(r.approvedAt)}
                  </Descriptions.Item>
                )}
                {r.rejectedAt && (
                  <Descriptions.Item label="Rejected">
                    {dateTime(r.rejectedAt)}
                  </Descriptions.Item>
                )}
                {r.paidAt && (
                  <Descriptions.Item label="Paid">
                    {dateTime(r.paidAt)}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </div>
          ),
        }}
      />
    </Card>
  );
}