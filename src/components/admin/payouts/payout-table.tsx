// "use client";

// // Admin list of payout requests. Paging is done in the URL (?page=2), the
// // same way the filters work, so the server page loads only the rows that
// // are shown (20 per page).

// import Link from "next/link";
// import { useTransition } from "react";
// import { usePathname, useRouter } from "next/navigation";
// import { Button, Card, Table, Typography } from "antd";
// import type { TableColumnsType } from "antd";
// import type {
//   AdminPayoutList,
//   AdminPayoutRow,
// } from "@/lib/admin/payout-queries";
// import PayoutStatusBadge from "@/components/affiliate/payouts/payout-status-badge";
// import { useMarket } from "@/components/providers/market-provider";
// import { withApprox, type RateMap } from "@/lib/currency";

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
// const dateOnly = (iso: string) =>
//   new Date(iso).toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     timeZone: "UTC",
//   });

// type Props = {
//   list: AdminPayoutList;
//   status: string; // current filters, kept when the page changes
//   search: string;
//   rates: RateMap;
// };

// export default function PayoutTable({ list, status, search, rates }: Props) {
//   const { market } = useMarket();
//   const usd = (n: number) => {
//     const v = withApprox(n, "USD", market.currencyCode, rates);
//     return v.approx ? `${v.original} (${v.approx})` : v.original;
//   };
//   const router = useRouter();
//   const pathname = usePathname();
//   const [isPending, startTransition] = useTransition();

//   const goToPage = (page: number) => {
//     const params = new URLSearchParams();
//     if (status) params.set("status", status);
//     if (search) params.set("search", search);
//     if (page > 1) params.set("page", String(page));
//     const qs = params.toString();
//     startTransition(() => {
//       router.push(qs ? `${pathname}?${qs}` : pathname);
//     });
//   };

//   const columns: TableColumnsType<AdminPayoutRow> = [
//     {
//       title: "#",
//       key: "sr",
//       width: 60,
//       render: (_, __, index) => (
//         <span className="tabular-nums text-neutral-500">{index + 1}</span>
//       ),
//     },

//     {
//       title: "Request",
//       dataIndex: "requestNumber",
//       key: "requestNumber",
//       fixed: "left",
//       width: 190,
//       render: (v: string, r) => (
//         <Link href={`/admin/payouts/${r.id}`}>{v}</Link>
//       ),
//     },
//     {
//       title: "Account holder",
//       dataIndex: "holderName",
//       key: "holderName",
//       width: 180,
//       ellipsis: true,
//       render: (v: string) => v || "-",
//     },
//     {
//       title: "Date",
//       dataIndex: "requestedAt",
//       key: "requestedAt",
//       width: 120,
//       render: (v: string) => dateOnly(v),
//     },
//     {
//       title: "Orders",
//       dataIndex: "orderCount",
//       key: "orderCount",
//       //   align: "right",
//       width: 80,
//     },
//     {
//       title: "Total (USD)",
//       dataIndex: "totalUsd",
//       key: "totalUsd",
//       //   align: "right",
//       width: 130,
//       render: (v: number) => {
//         const converted = withApprox(v, "USD", market.currencyCode, rates);

//         return (
//           <div>
//             <strong>{converted.original}</strong>
//             {converted.approx && (
//               <div style={{ fontSize: 12, color: "#888" }}>
//                 {converted.approx}
//               </div>
//             )}
//           </div>
//         );
//       },
//     },
//     // {
//     //   // Indicative only: empty when no fresh exchange rate existed.
//     //   title: "Approx. payout",
//     //   key: "approx",
//     //   align: "right",
//     //   width: 150,
//     //   responsive: ["lg"],
//     //   render: (_: unknown, r) =>
//     //     r.totalPayoutAmount == null ? (
//     //       <Typography.Text type="secondary">-</Typography.Text>
//     //     ) : (
//     //       money(r.totalPayoutAmount, r.payoutCurrency)
//     //     ),
//     // },
//     {
//       title: "Status",
//       dataIndex: "status",
//       key: "status",
//       width: 110,
//       render: (_: unknown, r) => <PayoutStatusBadge status={r.status} />,
//     },
//     {
//       title: "Action",
//       key: "open",
//       width: 80,
//       render: (_: unknown, r) => (
//         <Link href={`/admin/payouts/${r.id}`}>
//           <span className="text-green-600 cursor-pointer hover:underline">
//             View
//           </span>
//         </Link>
//       ),
//     },
//   ];

//   return (
//     <Card styles={{ body: { padding: 0 } }}>
//       <Table<AdminPayoutRow>
//         size="middle"
//         rowKey="id"
//         columns={columns}
//         dataSource={list.rows}
//         loading={isPending}
//         scroll={{ x: 760 }}
//         locale={{ emptyText: "No payout requests match this filter." }}
//         pagination={{
//           current: list.page,
//           pageSize: list.pageSize,
//           total: list.total,
//           showSizeChanger: false,
//           hideOnSinglePage: true,
//           showTotal: (total) => `${total} request${total === 1 ? "" : "s"}`,
//           onChange: goToPage,
//           style: { padding: "0 16px" },
//         }}
//       />
//     </Card>
//   );
// }
"use client";

// Admin list of payout requests. Paging is done in the URL (?page=2), the
// same way the filters work, so the server page loads only the rows that
// are shown (20 per page).
//
// Same pattern as the orders, products, stockists and affiliates tables:
// one responsive Ant Design Table inside an aff-card.

import Link from "next/link";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Empty, Table } from "antd";
import type { TableColumnsType } from "antd";
import type {
  AdminPayoutList,
  AdminPayoutRow,
} from "@/lib/admin/payout-queries";
import PayoutStatusBadge from "@/components/affiliate/payouts/payout-status-badge";
import { useMarket } from "@/components/providers/market-provider";
import { withApprox, type RateMap } from "@/lib/currency";

// A bad currency code must never crash the page, so fall back to plain text.
// (Only used by the commented-out "Approx. payout" column below.)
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
const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

type Props = {
  list: AdminPayoutList;
  status: string; // current filters, kept when the page changes
  search: string;
  rates: RateMap;
};

export default function PayoutTable({ list, status, search, rates }: Props) {
  const { market } = useMarket();
  const usd = (n: number) => {
    const v = withApprox(n, "USD", market.currencyCode, rates);
    return v.approx ? `${v.original} (${v.approx})` : v.original;
  };
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const goToPage = (page: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  };

  const startIndex = (list.page - 1) * list.pageSize;

  const columns: TableColumnsType<AdminPayoutRow> = [
    {
      title: "#",
      key: "sr",
      width: 60,
      render: (_, __, index) => (
        <span className="font-semibold tabular-nums text-aff-gold-600">
          {String(startIndex + index + 1).padStart(2, "0")}
        </span>
      ),
    },

    {
      title: "Request",
      dataIndex: "requestNumber",
      key: "requestNumber",
      fixed: "left",
      width: 190,
      render: (v: string, r) => (
        <Link
          href={`/admin/payouts/${r.id}`}
          className="font-sans text-[13px] font-medium tabular-nums text-aff-green-900 transition-colors hover:text-aff-gold-600"
        >
          {v}
        </Link>
      ),
    },
    {
      title: "Account holder",
      dataIndex: "holderName",
      key: "holderName",
      width: 180,
      ellipsis: true,
      render: (v: string) => (
        <span className="font-sans text-[13px] text-aff-green-900">
          {v || "-"}
        </span>
      ),
    },
    {
      title: "Date",
      dataIndex: "requestedAt",
      key: "requestedAt",
      width: 120,
      render: (v: string) => (
        <span className="whitespace-nowrap font-sans text-[13px] text-aff-muted">
          {dateOnly(v)}
        </span>
      ),
    },
    {
      title: "Orders",
      dataIndex: "orderCount",
      key: "orderCount",
      //   align: "right",
      width: 80,
      render: (v: number) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {v}
        </span>
      ),
    },
    {
      title: "Total (USD)",
      dataIndex: "totalUsd",
      key: "totalUsd",
      //   align: "right",
      width: 130,
      render: (v: number) => {
        const converted = withApprox(v, "USD", market.currencyCode, rates);

        return (
          <div>
            <strong className="font-sans text-[13px] font-semibold tabular-nums text-aff-green-900">
              {converted.original}
            </strong>
            {converted.approx && (
              <div className="font-sans text-[12px] text-aff-muted">
                {converted.approx}
              </div>
            )}
          </div>
        );
      },
    },
    // {
    //   // Indicative only: empty when no fresh exchange rate existed.
    //   title: "Approx. payout",
    //   key: "approx",
    //   align: "right",
    //   width: 150,
    //   responsive: ["lg"],
    //   render: (_: unknown, r) =>
    //     r.totalPayoutAmount == null ? (
    //       <Typography.Text type="secondary">-</Typography.Text>
    //     ) : (
    //       money(r.totalPayoutAmount, r.payoutCurrency)
    //     ),
    // },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 110,
      render: (_: unknown, r) => <PayoutStatusBadge status={r.status} />,
    },
    {
      title: "Action",
      key: "open",
      width: 80,
      render: (_: unknown, r) => (
        <Link
          href={`/admin/payouts/${r.id}`}
          className="font-sans text-[13px] font-medium text-aff-gold-600 transition-colors hover:text-aff-green-900 hover:underline"
        >
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="aff-card">
      <Table<AdminPayoutRow>
        size="middle"
        rowKey="id"
        columns={columns}
        dataSource={list.rows}
        loading={isPending}
        className="aff-orders-table"
        scroll={{ x: 900 }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <p className="m-0 font-medium text-aff-green-900">
                    No payout requests found
                  </p>
                  <p className="m-0 text-[13px] text-aff-muted">
                    No payout requests match this filter.
                  </p>
                </div>
              }
            />
          ),
        }}
        pagination={{
          current: list.page,
          pageSize: list.pageSize,
          total: list.total,
          showSizeChanger: false,
          hideOnSinglePage: true,
          showTotal: (total) => `${total} request${total === 1 ? "" : "s"}`,
          onChange: goToPage,
          style: { padding: "0 16px" },
        }}
      />
    </div>
  );
}