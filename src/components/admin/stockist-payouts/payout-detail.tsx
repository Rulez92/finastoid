// "use client";

// // Everything for ONE stockist payout request: who asked, the amounts, the
// // full bank details (the admin copies them into the bank app), the sales,
// // the history, the proof link, and the action buttons for open requests.
// //
// // Amounts are USD. The converted amount in the stockist's payout currency
// // is only a guide (frozen when the request was sent).

// import Link from "next/link";
// import {
//   Alert,
//   Breadcrumb,
//   Card,
//   Descriptions,
//   Table,
//   Timeline,
//   Typography,
// } from "antd";
// import type { TableColumnsType } from "antd";
// import type {
//   AdminStockistPayoutDetail,
//   AdminStockistPayoutEvent,
//   AdminStockistPayoutItem,
// } from "@/lib/admin/stockist-payout-queries";
// import PayoutStatusBadge from "@/components/stockist/payouts/payout-status-badge";
// import StockistPayoutActions from "./payout-actions";

// const usd = (n: number) =>
//   new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
//     n,
//   );

// // A bad currency code must never crash the page, so fall back to plain text.
// const money = (amount: number, currency: string) => {
//   try {
//     return new Intl.NumberFormat("en-US", {
//       style: "currency",
//       currency,
//     }).format(amount);
//   } catch {
//     return `${amount.toFixed(2)} ${currency}`;
//   }
// };

// // Fixed time zone, so the server and the browser print the same text.
// const dateTime = (iso: string | null) =>
//   iso
//     ? new Date(iso).toLocaleString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//         hour12: false,
//         timeZone: "UTC",
//       }) + " UTC"
//     : "-";

// const EVENT_LABEL: Record<AdminStockistPayoutEvent["event"], string> = {
//   requested: "Requested by stockist",
//   approved: "Approved",
//   rejected: "Rejected",
//   paid: "Marked as paid",
// };

// const EVENT_COLOR: Record<AdminStockistPayoutEvent["event"], string> = {
//   requested: "blue",
//   approved: "green",
//   rejected: "red",
//   paid: "green",
// };

// const itemColumns: TableColumnsType<AdminStockistPayoutItem> = [
//   {
//     title: "Order",
//     dataIndex: "orderNumber",
//     key: "orderNumber",
//     fixed: "left",
//     width: 150,
//     render: (value: string) => <span style={{ color: "green" }}>{value}</span>,
//   },
//   {
//     title: "Order total",
//     dataIndex: "orderTotalUsd",
//     key: "orderTotalUsd",
//     align: "right",
//     width: 120,
//     render: (v: number) => usd(v),
//   },
//   {
//     // The tier rate frozen when the sale was verified, not today's rate.
//     title: "Tier rate",
//     dataIndex: "commissionPercent",
//     key: "commissionPercent",
//     align: "right",
//     width: 90,
//     render: (v: number) => `${v}%`,
//   },
//   {
//     title: "Commission",
//     dataIndex: "commissionUsd",
//     key: "commissionUsd",
//     align: "right",
//     width: 120,
//     render: (v: number) => <strong>{usd(v)}</strong>,
//   },
// ];

// export default function StockistPayoutDetail({
//   detail: d,
// }: {
//   detail: AdminStockistPayoutDetail;
// }) {
//   const b = d.bank;

//   return (
//     <>
//       {/* Header */}
//       <div
//         style={{
//           display: "flex",
//           flexWrap: "wrap",
//           gap: 12,
//           alignItems: "center",
//           justifyContent: "space-between",
//         }}
//       >
//         <div
//           style={{
//             display: "flex",
//             flexWrap: "wrap",
//             gap: 12,
//             alignItems: "center",
//           }}
//         >
//           <Breadcrumb
//             items={[
//               {
//                 title: <Link href="/admin/stockist-payouts">Stockist Payouts</Link>,
//               },
//               {
//                 title: d.requestNumber,
//               },
//             ]}
//           />

//           <PayoutStatusBadge status={d.status} />
//         </div>

//         <StockistPayoutActions
//           requestId={d.id}
//           status={d.status}
//           totalUsd={d.totalUsd}
//           payoutCurrency={d.payoutCurrency}
//           totalPayoutAmount={d.totalPayoutAmount}
//         />
//       </div>

//       {d.status === "rejected" && (
//         <Alert
//           type="error"
//           showIcon
//           message="Request rejected"
//           description={d.rejectionReason || "No reason was recorded."}
//         />
//       )}

//       {/* Who asked */}
//       <Card title="Stockist">
//         <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
//           <Descriptions.Item label="Name">
//             <Link href={`/admin/stockists/${d.stockistId}`}>
//               {d.stockistName || "Unnamed stockist"}
//             </Link>
//           </Descriptions.Item>
//           <Descriptions.Item label="Email">
//             <Typography.Text copyable>{d.stockistEmail || "-"}</Typography.Text>
//           </Descriptions.Item>
//           <Descriptions.Item label="Requested at" span={2}>
//             {dateTime(d.requestedAt)}
//           </Descriptions.Item>
//         </Descriptions>
//       </Card>

//       {/* Amounts */}
//       <Card title="Amounts">
//         <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
//           <Descriptions.Item
//             label={<span style={{ color: "green" }}>Commission (USD)</span>}
//           >
//             {usd(d.itemsTotalUsd)}
//           </Descriptions.Item>
//           <Descriptions.Item
//             label={<span style={{ color: "red" }}>Refund adjustments</span>}
//           >
//             {d.adjustmentsUsd < 0 ? usd(d.adjustmentsUsd) : "None"}
//           </Descriptions.Item>
//           <Descriptions.Item label="Total to pay (USD)">
//             <Typography.Text strong>{usd(d.totalUsd)}</Typography.Text>
//           </Descriptions.Item>
//           <Descriptions.Item label={`Approx. in ${d.payoutCurrency}`}>
//             {d.totalPayoutAmount == null
//               ? "No fresh exchange rate was available"
//               : money(d.totalPayoutAmount, d.payoutCurrency)}
//           </Descriptions.Item>
//           {d.fxRateToUsd != null && (
//             <Descriptions.Item label="Rate used" span={2}>
//               1 {d.payoutCurrency} = {d.fxRateToUsd} USD (updated{" "}
//               {dateTime(d.fxRateUpdatedAt)})
//             </Descriptions.Item>
//           )}
//         </Descriptions>
//         <Typography.Paragraph type="secondary" style={{ margin: "12px 0 0" }}>
//           The USD total is exact. The converted amount is only a guide.
//         </Typography.Paragraph>
//       </Card>

//       {/* Bank details, as saved when the request was sent */}
//       <Card title="Bank details (saved with this request)">
//         <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
//           <Descriptions.Item label="Account holder">
//             <Typography.Text copyable>{b.accountHolderName}</Typography.Text>
//           </Descriptions.Item>
//           <Descriptions.Item label="Bank">
//             {b.bankName} ({b.bankCountry})
//           </Descriptions.Item>
//           <Descriptions.Item label="Account / IBAN" span={2}>
//             <Typography.Text copyable style={{ wordBreak: "break-all" }}>
//               {b.accountNumberOrIban}
//             </Typography.Text>
//           </Descriptions.Item>
//           {b.swiftBic && (
//             <Descriptions.Item label="SWIFT / BIC">
//               <Typography.Text copyable>{b.swiftBic}</Typography.Text>
//             </Descriptions.Item>
//           )}
//           {b.routingCode && (
//             <Descriptions.Item label="Routing code">
//               <Typography.Text copyable>{b.routingCode}</Typography.Text>
//             </Descriptions.Item>
//           )}
//           <Descriptions.Item label="Payout currency">
//             {b.payoutCurrency}
//           </Descriptions.Item>
//         </Descriptions>
//       </Card>

//       {/* Payment record: only after it is paid */}
//       {d.status === "paid" && (
//         <Card title="Payment">
//           <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
//             <Descriptions.Item label="Paid at">
//               {dateTime(d.paidAt)}
//             </Descriptions.Item>
//             {d.paidAmount != null && d.paidCurrency && (
//               <Descriptions.Item label="Amount sent">
//                 {money(d.paidAmount, d.paidCurrency)}
//               </Descriptions.Item>
//             )}
//             {d.paymentReference && (
//               <Descriptions.Item label="Reference">
//                 <Typography.Text copyable>{d.paymentReference}</Typography.Text>
//               </Descriptions.Item>
//             )}
//             <Descriptions.Item label="Proof">
//               {d.proofUrl ? (
//                 <a href={d.proofUrl} target="_blank" rel="noopener noreferrer">
//                   View proof
//                 </a>
//               ) : (
//                 <Typography.Text type="secondary">Unavailable</Typography.Text>
//               )}
//             </Descriptions.Item>
//           </Descriptions>
//         </Card>
//       )}

//       {/* Sales in this request */}
//       <Card title={`Orders (${d.items.length})`}>
//         <Table<AdminStockistPayoutItem>
//           size="middle"
//           rowKey="orderNumber"
//           columns={itemColumns}
//           dataSource={d.items}
//           pagination={false}
//           scroll={{ x: 480, y: 420 }}
//           summary={() => (
//             <Table.Summary fixed>
//               <Table.Summary.Row>
//                 <Table.Summary.Cell index={0} colSpan={3}>
//                   <strong>Commission total</strong>
//                 </Table.Summary.Cell>
//                 <Table.Summary.Cell index={1} align="right">
//                   <strong>{usd(d.itemsTotalUsd)}</strong>
//                 </Table.Summary.Cell>
//               </Table.Summary.Row>
//             </Table.Summary>
//           )}
//         />
//       </Card>

//       {/* History */}
//       <Card title="History">
//         <Timeline
//           items={d.events.map((e) => ({
//             color: EVENT_COLOR[e.event],
//             children: (
//               <div>
//                 <Typography.Text strong>{EVENT_LABEL[e.event]}</Typography.Text>
//                 <br />
//                 <Typography.Text type="secondary">
//                   {dateTime(e.createdAt)}
//                   {e.actorRole ? ` · ${e.actorRole}` : ""}
//                 </Typography.Text>
//                 {e.note && (
//                   <>
//                     <br />
//                     <Typography.Text>{e.note}</Typography.Text>
//                   </>
//                 )}
//               </div>
//             ),
//           }))}
//         />
//       </Card>
//     </>
//   );
// }
"use client";

// Everything for ONE stockist payout request: who asked, the amounts, the
// full bank details (the admin copies them into the bank app), the sales,
// the history, the proof link, and the action buttons for open requests.
//
// Amounts are USD. The converted amount in the stockist's payout currency
// is only a guide (frozen when the request was sent).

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
  AdminStockistPayoutDetail,
  AdminStockistPayoutEvent,
  AdminStockistPayoutItem,
} from "@/lib/admin/stockist-payout-queries";
import PayoutStatusBadge from "@/components/associate/payouts/payout-status-badge";
import StockistPayoutActions from "./payout-actions";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );

// A bad currency code must never crash the page, so fall back to plain text.
const money = (amount: number, currency: string) => {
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
        timeZone: "UTC",
      }) + " UTC"
    : "-";

const EVENT_LABEL: Record<AdminStockistPayoutEvent["event"], string> = {
  requested: "Requested by stockist",
  approved: "Approved",
  rejected: "Rejected",
  paid: "Marked as paid",
};

// Hex values so the timeline dots match the aff-* palette.
const EVENT_COLOR: Record<AdminStockistPayoutEvent["event"], string> = {
  requested: "#ac834e",
  approved: "#0a210c",
  rejected: "#dc2626",
  paid: "#0a210c",
};

// Same card surface as the other admin detail panels.
function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="aff-card rounded-2xl border border-aff-border bg-white p-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-6">
      <h2 className="mb-4 font-display text-[18px] font-semibold leading-tight text-aff-green-900">
        {title}
      </h2>
      {children}
    </section>
  );
}

const itemColumns: TableColumnsType<AdminStockistPayoutItem> = [
  {
    title: "Order",
    dataIndex: "orderNumber",
    key: "orderNumber",
    fixed: "left",
    width: 150,
    render: (value: string) => (
      <span className="font-medium text-aff-green-900">{value}</span>
    ),
  },
  {
    title: "Order total",
    dataIndex: "orderTotalUsd",
    key: "orderTotalUsd",
    align: "right",
    width: 120,
    render: (v: number) => (
      <span className="tabular-nums text-aff-green-900">{usd(v)}</span>
    ),
  },
  {
    // The tier rate frozen when the sale was verified, not today's rate.
    title: "Tier rate",
    dataIndex: "commissionPercent",
    key: "commissionPercent",
    align: "right",
    width: 90,
    render: (v: number) => <span className="text-aff-muted">{v}%</span>,
  },
  {
    title: "Commission",
    dataIndex: "commissionUsd",
    key: "commissionUsd",
    align: "right",
    width: 120,
    render: (v: number) => (
      <strong className="tabular-nums text-aff-gold-600">{usd(v)}</strong>
    ),
  },
];

export default function StockistPayoutDetail({
  detail: d,
}: {
  detail: AdminStockistPayoutDetail;
}) {
  const b = d.bank;

  return (
    <>
      {/* Header */}
      <div className="aff-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-aff-border bg-white px-5 py-4 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Breadcrumb
            items={[
              {
                title: (
                  <Link
                    href="/admin/stockist-payouts"
                    className="text-aff-muted transition-colors hover:text-aff-gold-600"
                  >
                    Associate Payouts
                  </Link>
                ),
              },
              {
                title: (
                  <span className="font-medium text-aff-green-900">
                    {d.requestNumber}
                  </span>
                ),
              },
            ]}
          />

          <PayoutStatusBadge status={d.status} />
        </div>

        <StockistPayoutActions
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

      {/* Who asked */}
      <SectionCard title="Associate">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Name">
            <Link
              href={`/admin/stockists/${d.stockistId}`}
              className="font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
            >
              {d.stockistName || "Unnamed stockist"}
            </Link>
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            <Typography.Text copyable>{d.stockistEmail || "-"}</Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label="Requested at" span={2}>
            {dateTime(d.requestedAt)}
          </Descriptions.Item>
        </Descriptions>
      </SectionCard>

      {/* Amounts */}
      <SectionCard title="Amounts">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item
            label={
              <span className="font-medium text-aff-green-900">
                Commission (USD)
              </span>
            }
          >
            {usd(d.itemsTotalUsd)}
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <span className="font-medium text-red-600">
                Refund adjustments
              </span>
            }
          >
            {d.adjustmentsUsd < 0 ? usd(d.adjustmentsUsd) : "None"}
          </Descriptions.Item>
          <Descriptions.Item label="Total to pay (USD)">
            <Typography.Text strong className="!text-aff-gold-600">
              {usd(d.totalUsd)}
            </Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label={`Approx. in ${d.payoutCurrency}`}>
            {d.totalPayoutAmount == null
              ? "No fresh exchange rate was available"
              : money(d.totalPayoutAmount, d.payoutCurrency)}
          </Descriptions.Item>
          {d.fxRateToUsd != null && (
            <Descriptions.Item label="Rate used" span={2}>
              1 {d.payoutCurrency} = {d.fxRateToUsd} USD (updated{" "}
              {dateTime(d.fxRateUpdatedAt)})
            </Descriptions.Item>
          )}
        </Descriptions>
        <p className="mt-3 font-sans text-[13px] text-aff-muted">
          The USD total is exact. The converted amount is only a guide.
        </p>
      </SectionCard>

      {/* Bank details, as saved when the request was sent */}
      <SectionCard title="Bank details (saved with this request)">
        <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Account holder">
            <Typography.Text copyable>{b.accountHolderName}</Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label="Bank">
            {b.bankName} ({b.bankCountry})
          </Descriptions.Item>
          <Descriptions.Item label="Account / IBAN" span={2}>
            <Typography.Text copyable style={{ wordBreak: "break-all" }}>
              {b.accountNumberOrIban}
            </Typography.Text>
          </Descriptions.Item>
          {b.swiftBic && (
            <Descriptions.Item label="SWIFT / BIC">
              <Typography.Text copyable>{b.swiftBic}</Typography.Text>
            </Descriptions.Item>
          )}
          {b.routingCode && (
            <Descriptions.Item label="Routing code">
              <Typography.Text copyable>{b.routingCode}</Typography.Text>
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Payout currency">
            {b.payoutCurrency}
          </Descriptions.Item>
        </Descriptions>
      </SectionCard>

      {/* Payment record: only after it is paid */}
      {d.status === "paid" && (
        <SectionCard title="Payment">
          <Descriptions size="small" bordered column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="Paid at">
              {dateTime(d.paidAt)}
            </Descriptions.Item>
            {d.paidAmount != null && d.paidCurrency && (
              <Descriptions.Item label="Amount sent">
                {money(d.paidAmount, d.paidCurrency)}
              </Descriptions.Item>
            )}
            {d.paymentReference && (
              <Descriptions.Item label="Reference">
                <Typography.Text copyable>{d.paymentReference}</Typography.Text>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Proof">
              {d.proofUrl ? (
                <a
                  href={d.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-aff-gold-600 hover:text-aff-green-900"
                >
                  View proof
                </a>
              ) : (
                <Typography.Text type="secondary">Unavailable</Typography.Text>
              )}
            </Descriptions.Item>
          </Descriptions>
        </SectionCard>
      )}

      {/* Sales in this request */}
      <SectionCard title={`Orders (${d.items.length})`}>
        <Table<AdminStockistPayoutItem>
          size="middle"
          rowKey="orderNumber"
          columns={itemColumns}
          dataSource={d.items}
          pagination={false}
          scroll={{ x: 480, y: 420 }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={3}>
                  <strong className="text-aff-green-900">
                    Commission total
                  </strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <strong className="tabular-nums text-aff-gold-600">
                    {usd(d.itemsTotalUsd)}
                  </strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </SectionCard>

      {/* History */}
      <SectionCard title="History">
        <Timeline
          items={d.events.map((e) => ({
            color: EVENT_COLOR[e.event],
            children: (
              <div>
                <Typography.Text strong className="!text-aff-green-900">
                  {EVENT_LABEL[e.event]}
                </Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {dateTime(e.createdAt)}
                  {e.actorRole ? ` · ${e.actorRole}` : ""}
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