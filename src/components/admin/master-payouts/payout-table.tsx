"use client";

// Admin list of master payout requests. Paging is in the URL.

import Link from "next/link";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Empty, Table } from "antd";
import type { TableColumnsType } from "antd";
import type {
  AdminMasterPayoutList,
  AdminMasterPayoutRow,
} from "@/lib/admin/master-payout-queries";
import PayoutStatusBadge from "@/components/associate/payouts/payout-status-badge";

const DETAIL_PATH = "/admin/master-payouts";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );

const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

type Props = {
  list: AdminMasterPayoutList;
  status: string;
  search: string;
};

export default function MasterPayoutTable({ list, status, search }: Props) {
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

  const columns: TableColumnsType<AdminMasterPayoutRow> = [
    {
      title: "#",
      key: "sr",
      width: 60,
      render: (_, __, index) => (
        <span className="font-semibold tabular-nums text-aff-gold-600">
          {String((list.page - 1) * list.pageSize + index + 1).padStart(2, "0")}
        </span>
      ),
    },
    {
      title: "Request",
      dataIndex: "requestNumber",
      fixed: "left",
      width: 200,
      render: (v: string, r) => (
        <Link
          href={`${DETAIL_PATH}/${r.id}`}
          className="font-medium tabular-nums text-aff-green-900 hover:text-aff-gold-600"
        >
          {v}
        </Link>
      ),
    },
    {
      title: "Master",
      dataIndex: "masterName",
      width: 180,
      ellipsis: true,
      render: (v: string) => v || "-",
    },
    {
      title: "Account holder",
      dataIndex: "holderName",
      width: 180,
      ellipsis: true,
      responsive: ["lg"],
      render: (v: string) => v || "-",
    },
    { title: "Date", dataIndex: "requestedAt", width: 120, render: dateOnly },
    { title: "Commissions", dataIndex: "commissionCount", width: 120 },
    {
      title: "Total (USD)",
      dataIndex: "totalUsd",
      width: 130,
      render: (v: number) => <strong className="tabular-nums">{usd(v)}</strong>,
    },
    {
      title: "Status",
      key: "status",
      width: 120,
      render: (_: unknown, r) => <PayoutStatusBadge status={r.status} />,
    },
    {
      title: "Action",
      key: "open",
      width: 80,
      render: (_: unknown, r) => (
        <Link
          href={`${DETAIL_PATH}/${r.id}`}
          className="font-medium text-aff-gold-600 hover:text-aff-green-900 hover:underline"
        >
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="aff-card">
      <Table<AdminMasterPayoutRow>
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
          onChange: goToPage,
          style: { padding: "0 16px" },
        }}
      />
    </div>
  );
  
}
