"use client";

import { Table, type TableColumnsType } from "antd";
import { Inbox } from "lucide-react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import type {
  MyAssociate,
  MyAssociateRequest,
  MyAssociateRequestStatus,
} from "@/lib/master/associate-requests-queries";

type RowStatus = MyAssociateRequestStatus | "inactive";

const STATUS: Record<RowStatus, { label: string; cls: string }> = {
  inactive: {
    label: "Inactive",
    cls: "border-aff-border bg-aff-ivory text-aff-muted",
  },
  pending: {
    label: "Pending",
    cls: "border-aff-gold-600/40 bg-aff-gold-400/25 text-[#7A5526]",
  },
  approved: {
    label: "Active",
    cls: "border-[rgba(47,158,107,0.3)] bg-[rgba(47,158,107,0.1)] text-[#1F7A52]",
  },
  rejected: {
    label: "Rejected",
    cls: "border-[rgba(190,60,50,0.3)] bg-[rgba(190,60,50,0.08)] text-[#A3342B]",
  },
};

const STATUS_ORDER: Record<RowStatus, number> = {
  pending: 0,
  approved: 1,
  inactive: 2,
  rejected: 3,
};

type Row = {
  id: string;
  kind: "request" | "assigned";
  name: string;
  email: string;
  phone: string | null;
  tierName: string;
  tierPriceUsd: number | null;
  status: RowStatus;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

function buildRows(
  requests: MyAssociateRequest[],
  associates: MyAssociate[],
): Row[] {
  const fromRequests: Row[] = requests
    .filter((r) => r.status !== "approved")
    .map((r) => ({
      id: `req-${r.id}`,
      kind: "request" as const,
      name: r.associateName,
      email: r.associateEmail,
      phone: r.associatePhone,
      tierName: r.tierName,
      tierPriceUsd: r.tierPriceUsd,
      status: r.status,
      adminNote: r.adminNote,
      createdAt: r.createdAt,
      reviewedAt: r.reviewedAt,
    }));

  const fromAssigned: Row[] = associates.map((a) => ({
    id: `assoc-${a.id}`,
    kind: "assigned" as const,
    name: a.name,
    email: a.email,
    phone: a.phone,
    tierName: a.tierName,
    tierPriceUsd: null,
    status: a.status === "active" ? ("approved" as const) : ("inactive" as const),
    adminNote: null,
    createdAt: a.assignedAt,
    reviewedAt: null,
  }));

  return [...fromRequests, ...fromAssigned].sort(
    (x, y) =>
      STATUS_ORDER[x.status] - STATUS_ORDER[y.status] ||
      Date.parse(y.createdAt) - Date.parse(x.createdAt),
  );
}

const TOP_LINE =
  "pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600 opacity-70";

function StatusBadge({ status }: { status: RowStatus }) {
  const s = STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-sans text-[12px] font-medium leading-5 ${s.cls}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

// Fixed locale and time zone so the server and browser render the same text.
function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function formatPhone(phone: string | null): string {
  if (!phone) return "-";
  return parsePhoneNumberFromString(phone)?.formatInternational() ?? phone;
}

const usd = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(v);

export function AssociatesList({
  requests,
  associates,
}: {
  requests: MyAssociateRequest[];
  associates: MyAssociate[];
}) {
  const rows = buildRows(requests, associates);

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-aff-gold-500/50 bg-aff-ivory px-6 py-14 text-center sm:py-16">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-aff-gold-400/50 bg-aff-green-900 text-aff-gold-300">
          <Inbox className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-[20px] font-semibold text-aff-green-900">
          No associates yet
        </p>
        <p className="mt-1 max-w-xs font-sans text-[13px] leading-relaxed text-aff-muted">
          Your associates and your requests will appear here with their status.
        </p>
      </div>
    );
  }

  const columns: TableColumnsType<Row> = [
    {
      title: "#",
      key: "sr",
      width: 60,
      render: (_, __, index) => (
        <span className="tabular-nums text-aff-muted">{index + 1}</span>
      ),
    },
    {
      title: "Associate",
      key: "associate",
      width: 240,
      render: (_, r) => (
        <div className="min-w-0">
          <p className="truncate font-sans text-[14px] font-medium text-aff-green-900">
            {r.name}
          </p>
          <p className="truncate font-sans text-[12px] text-aff-muted">{r.email}</p>
        </div>
      ),
    },
    {
      title: "Phone",
      dataIndex: "phone",
      width: 170,
      render: (v: string | null) => (
        <span className="whitespace-nowrap font-sans text-[13px] tabular-nums text-aff-muted">
          {formatPhone(v)}
        </span>
      ),
    },
    {
      title: "Tier",
      key: "tier",
      width: 160,
      render: (_, r) => (
        <div>
          <p className="font-sans text-[13px] text-aff-green-900">{r.tierName}</p>
          {r.tierPriceUsd !== null && (
            <p className="font-sans text-[12px] tabular-nums text-aff-muted">
              {usd(r.tierPriceUsd)}
            </p>
          )}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 130,
      render: (s: RowStatus) => <StatusBadge status={s} />,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      width: 120,
      render: (v: string) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-muted">
          {formatDate(v)}
        </span>
      ),
    },
    {
      title: "Admin note",
      dataIndex: "adminNote",
      width: 220,
      ellipsis: true,
      render: (v: string | null) => (
        <span className="font-sans text-[13px] text-aff-muted">{v ?? "-"}</span>
      ),
    },
  ];

  return (
    <div>
      {/* Desktop table */}
      <div className="relative hidden overflow-hidden rounded-2xl border border-aff-border bg-white shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)] md:block">
        <span aria-hidden className={TOP_LINE} />
        <Table<Row>
          columns={columns}
          dataSource={rows}
          rowKey="id"
          pagination={
            rows.length > 10 ? { pageSize: 10, hideOnSinglePage: true } : false
          }
          scroll={{ x: 1100 }}
          className="aff-orders-table"
        />
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li
            key={r.id}
            className="relative isolate touch-manipulation overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white p-4 pt-5 shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)] transition-transform duration-200 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span aria-hidden className={TOP_LINE} />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-sans text-[15px] font-semibold text-aff-green-900">
                  {r.name}
                </p>
                <p className="truncate font-sans text-[12px] text-aff-muted">
                  {r.email}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>

            <p className="mt-3 font-sans text-[13px] text-aff-muted">
              {r.tierName}
              {r.tierPriceUsd !== null ? ` · ${usd(r.tierPriceUsd)}` : ""}
              {r.phone ? ` · ${formatPhone(r.phone)}` : ""}
            </p>

            {r.adminNote && (
              <div className="mt-3 rounded-xl border border-aff-gold-600/40 border-l-[3px] border-l-aff-gold-600 bg-aff-gold-400/20 px-3 py-2">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-wide text-[#7A5526]">
                  Admin note
                </p>
                <p className="mt-0.5 break-words font-sans text-[13px] text-aff-green-900">
                  {r.adminNote}
                </p>
              </div>
            )}

            <p className="mt-3 font-sans text-[12px] text-aff-muted">
              {r.kind === "assigned" ? "Assigned" : "Sent"} {formatDate(r.createdAt)}
              {r.reviewedAt ? ` · Decided ${formatDate(r.reviewedAt)}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}