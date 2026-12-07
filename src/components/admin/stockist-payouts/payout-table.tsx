// "use client";

// // Admin list of STOCKIST payout requests. Paging is done in the URL
// // (?page=2), the same way the filters work, so the server page loads only
// // the rows that are shown (20 per page).
// //
// // Amounts are USD only: stockist commission is calculated and paid out from
// // a USD ledger, so there is no currency switching here. The currency the
// // stockist wants to be paid in is shown on the request's detail page.

// import Link from "next/link";
// import { useTransition } from "react";
// import { usePathname, useRouter } from "next/navigation";
// import { Card, Table } from "antd";
// import type { TableColumnsType } from "antd";
// import type {
//   AdminStockistPayoutList,
//   AdminStockistPayoutRow,
// } from "@/lib/admin/stockist-payout-queries";
// import PayoutStatusBadge from "@/components/stockist/payouts/payout-status-badge";

// const usd = (n: number) =>
//   new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
//     n,
//   );

// // Fixed time zone, so the server and the browser print the same text.
// const dateOnly = (iso: string) =>
//   new Date(iso).toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     timeZone: "UTC",
//   });

// const DETAIL_PATH = "/admin/stockist-payouts";

// type Props = {
//   list: AdminStockistPayoutList;
//   status: string; // current filters, kept when the page changes
//   search: string;
// };

// export default function StockistPayoutTable({ list, status, search }: Props) {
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

//   const columns: TableColumnsType<AdminStockistPayoutRow> = [
//     {
//       title: "#",
//       key: "sr",
//       width: 60,
//       // Continues across pages: page 2 starts at 21, not at 1.
//       render: (_, __, index) => (
//         <span className="tabular-nums text-neutral-500">
//           {(list.page - 1) * list.pageSize + index + 1}
//         </span>
//       ),
//     },
//     {
//       title: "Request",
//       dataIndex: "requestNumber",
//       key: "requestNumber",
//       fixed: "left",
//       width: 190,
//       render: (v: string, r) => (
//         <Link href={`${DETAIL_PATH}/${r.id}`}>{v}</Link>
//       ),
//     },
//     {
//       title: "Stockist",
//       dataIndex: "stockistName",
//       key: "stockistName",
//       width: 180,
//       ellipsis: true,
//       render: (v: string) => v || "-",
//     },
//     {
//       title: "Account holder",
//       dataIndex: "holderName",
//       key: "holderName",
//       width: 180,
//       ellipsis: true,
//       responsive: ["lg"],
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
//       width: 80,
//     },
//     {
//       title: "Total (USD)",
//       dataIndex: "totalUsd",
//       key: "totalUsd",
//       width: 130,
//       render: (v: number) => <strong>{usd(v)}</strong>,
//     },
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
//         <Link href={`${DETAIL_PATH}/${r.id}`}>
//           <span className="cursor-pointer text-green-600 hover:underline">
//             View
//           </span>
//         </Link>
//       ),
//     },
//   ];

//   return (
//     <Card styles={{ body: { padding: 0 } }}>
//       <Table<AdminStockistPayoutRow>
//         size="middle"
//         rowKey="id"
//         columns={columns}
//         dataSource={list.rows}
//         loading={isPending}
//         scroll={{ x: 900 }}
//         locale={{ emptyText: "No stockist payout requests match this filter." }}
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

// Admin list of STOCKIST payout requests. Paging is done in the URL
// (?page=2), the same way the filters work, so the server page loads only
// the rows that are shown (20 per page).
//
// Amounts are USD only: stockist commission is calculated and paid out from
// a USD ledger, so there is no currency switching here. The currency the
// stockist wants to be paid in is shown on the request's detail page.
//
// Same pattern as the orders and affiliate payout tables: one responsive
// Ant Design Table inside an aff-card.

import Link from "next/link";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Empty, Table } from "antd";
import type { TableColumnsType } from "antd";
import type {
  AdminStockistPayoutList,
  AdminStockistPayoutRow,
} from "@/lib/admin/stockist-payout-queries";
import PayoutStatusBadge from "@/components/associate/payouts/payout-status-badge";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );

// Fixed time zone, so the server and the browser print the same text.
const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const DETAIL_PATH = "/admin/stockist-payouts";

type Props = {
  list: AdminStockistPayoutList;
  status: string; // current filters, kept when the page changes
  search: string;
};

export default function StockistPayoutTable({ list, status, search }: Props) {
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

  const columns: TableColumnsType<AdminStockistPayoutRow> = [
    {
      title: "#",
      key: "sr",
      width: 60,
      // Continues across pages: page 2 starts at 21, not at 1.
      render: (_, __, index) => (
        <span className="font-semibold tabular-nums text-aff-gold-600">
          {String((list.page - 1) * list.pageSize + index + 1).padStart(2, "0")}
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
          href={`${DETAIL_PATH}/${r.id}`}
          className="font-sans text-[13px] font-medium tabular-nums text-aff-green-900 transition-colors hover:text-aff-gold-600"
        >
          {v}
        </Link>
      ),
    },
    {
      title: "Associate",
      dataIndex: "stockistName",
      key: "stockistName",
      width: 180,
      ellipsis: true,
      render: (v: string) => (
        <span className="font-sans text-[13px] text-aff-green-900">
          {v || "-"}
        </span>
      ),
    },
    {
      title: "Account holder",
      dataIndex: "holderName",
      key: "holderName",
      width: 180,
      ellipsis: true,
      responsive: ["lg"],
      render: (v: string) => (
        <span className="font-sans text-[13px] text-aff-muted">{v || "-"}</span>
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
      width: 130,
      render: (v: number) => (
        <strong className="font-sans text-[13px] font-semibold tabular-nums text-aff-green-900">
          {usd(v)}
        </strong>
      ),
    },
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
          href={`${DETAIL_PATH}/${r.id}`}
          className="font-sans text-[13px] font-medium text-aff-gold-600 transition-colors hover:text-aff-green-900 hover:underline"
        >
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="aff-card">
      <Table<AdminStockistPayoutRow>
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
                    No associate payout requests found
                  </p>
                  <p className="m-0 text-[13px] text-aff-muted">
                    No stockist payout requests match this filter.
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