// import Link from "next/link";
// import { Users } from "lucide-react";
// import { money, type RateMap } from "@/lib/currency";
// import type { StockistDetail } from "@/lib/admin/stockist-queries";

// // Detail-view panel for an individual stockist: assigned affiliates,
// // their status and sales, plus totals. Per the original Stockist prompt
// // (section 4): "Admin should be able to see: number of assigned
// // Affiliates, list, status, sales, total sales, commission/profit."
// //
// // All figures are honest zeros/empty until the Affiliates and Orders
// // sections exist — stockist-queries.ts already returns safe defaults,
// // this component just renders them without pretending they're real yet.

// export function AssignedAffiliatesPanel({
//   stockist,
//   rates,
//   currency,
// }: {
//   stockist: StockistDetail;
//   rates: RateMap;
//   currency: string;
// }) {
//   const totalSales = money(stockist.totalSales, currency, rates);
//   const totalProfit = money(stockist.totalProfit, currency, rates);

//   return (
//     <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <h2 className="font-display text-[20px] leading-tight text-espresso">
//           Assigned Affiliates
//         </h2>
//         <div className="flex gap-6 font-sans text-[13px] text-warm-gray">
//           <span>
//             Total sales{" "}
//             <span className="font-medium tabular-nums text-espresso">
//               {totalSales.text}
//             </span>
//           </span>
//           <span>
//             Total profit{" "}
//             <span className="font-medium tabular-nums text-espresso">
//               {totalProfit.text}
//             </span>
//           </span>
//         </div>
//       </div>

//       {stockist.assignedAffiliates.length === 0 ? (
//         <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong py-10 text-center">
//           <Users
//             className="h-6 w-6 text-warm-gray"
//             strokeWidth={1.4}
//             aria-hidden="true"
//           />
//           <p className="mt-3 font-sans text-[14px] text-espresso">
//             No affiliates assigned yet
//           </p>
//           <p className="mt-1 max-w-xs font-sans text-[13px] text-warm-gray">
//             Assign this stockist to an affiliate from the Affiliates section
//             once it's set up.
//           </p>
//         </div>
//       ) : (
//         <ul className="mt-4 divide-y divide-border">
//           {stockist.assignedAffiliates.map((a) => (
//             <li
//               key={a.id}
//               className="flex items-center justify-between gap-3 py-3"
//             >
//               <div className="min-w-0">
//                 <Link
//                   href={`/admin/affiliates/${a.id}`}
//                   className="truncate font-sans text-[14px] font-medium text-espresso hover:text-copper"
//                 >
//                   {a.name}
//                 </Link>
//                 <p className="font-sans text-[12px] capitalize text-warm-gray">
//                   {a.status}
//                 </p>
//               </div>
//               <span className="font-sans text-[13px] tabular-nums text-espresso">
//                 {money(a.sales, currency, rates).text}
//               </span>
//             </li>
//           ))}
//         </ul>
//       )}
//     </section>
//   );
// }
"use client";

import Link from "next/link";
import { Empty, Table, type TableColumnsType } from "antd";
import { Users } from "lucide-react";
import { money, type RateMap } from "@/lib/currency";
import type { StockistDetail } from "@/lib/admin/stockist-queries";

// Detail-view panel for an individual stockist: assigned affiliates,
// their status and sales, plus totals. Figures stay honest zeros/empty
// until the Affiliates and Orders sections exist.

type AssignedAffiliate = StockistDetail["assignedAffiliates"][number];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white px-4 py-3">
      <p className="font-sans text-[12px] uppercase tracking-wide text-aff-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-[22px] font-semibold leading-tight tabular-nums text-aff-green-900">
        {value}
      </p>
    </div>
  );
}

function AffiliateStatus({ status }: { status: string }) {
  const isActive = status.toLowerCase() === "active";
  return (
    <span
      className={
        isActive
          ? "inline-flex items-center rounded-full bg-aff-green-900/10 px-2.5 py-0.5 font-sans text-[12px] font-medium capitalize text-aff-green-900"
          : "inline-flex items-center rounded-full bg-aff-border px-2.5 py-0.5 font-sans text-[12px] font-medium capitalize text-aff-muted"
      }
    >
      {status}
    </span>
  );
}

export function AssignedAffiliatesPanel({
  stockist,
  rates,
  currency,
}: {
  stockist: StockistDetail;
  rates: RateMap;
  currency: string;
}) {
  const totalSales = money(stockist.totalSales, currency, rates);
  const totalProfit = money(stockist.totalProfit, currency, rates);

  const columns: TableColumnsType<AssignedAffiliate> = [
    {
      title: "Affiliate",
      dataIndex: "name",
      render: (_, a) => (
        <Link
          href={`/admin/affiliates/${a.id}`}
          className="block truncate font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
        >
          {a.name}
        </Link>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, a) => <AffiliateStatus status={a.status} />,
    },
    {
      title: "Sales",
      dataIndex: "sales",
      align: "right",
      render: (_, a) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {money(a.sales, currency, rates).text}
        </span>
      ),
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[20px] font-semibold leading-tight text-aff-green-900">
          Assigned Affiliates
        </h2>
        <span className="font-sans text-[13px] tabular-nums text-aff-muted">
          {stockist.assignedAffiliates.length}{" "}
          {stockist.assignedAffiliates.length === 1 ? "affiliate" : "affiliates"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label="Total sales" value={totalSales.text} />
        <StatCard label="Total profit" value={totalProfit.text} />
      </div>

      <div className="aff-card">
        <Table<AssignedAffiliate>
          columns={columns}
          dataSource={stockist.assignedAffiliates}
          rowKey="id"
          pagination={false}
          className="aff-orders-table"
          scroll={{ x: 480 }}
          locale={{
            emptyText: (
              <Empty
                image={
                  <Users
                    className="mx-auto h-6 w-6 text-aff-muted"
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                }
                description={
                  <div>
                    <p className="m-0 font-medium text-aff-green-900">
                      No affiliates assigned yet
                    </p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Assign this stockist to an affiliate from the Affiliates
                      section once it&apos;s set up.
                    </p>
                  </div>
                }
              />
            ),
          }}
          summary={() =>
            stockist.assignedAffiliates.length > 0 ? (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  <span className="font-sans text-[13px] font-semibold text-aff-green-900">
                    Total
                  </span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <span className="font-sans text-[13px] font-semibold tabular-nums text-aff-green-900">
                    {totalSales.text}
                  </span>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            ) : null
          }
        />
      </div>
    </section>
  );
}