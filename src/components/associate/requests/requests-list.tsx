
"use client";

import { Table, type TableColumnsType } from "antd";
import { Inbox } from "lucide-react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import type {
  MyRequest,
  MyRequestStatus,
} from "@/lib/stockist/stockist-requests-queries";
import type { AssignedAffiliate } from "@/lib/stockist/assigned-affiliates-queries";

// The stockist's own requests: an antd Table on desktop (same look as the
// other stockist and admin tables), cards on mobile. Read-only. It shows what
// the stockist typed plus the decision; a rejected request shows the admin's
// note so the stockist knows why. It never shows who currently owns the
// affiliate.

// Full class names, so Tailwind can see them at build time.
// "approved" shows as Active. "inactive" is for assigned affiliates that are paused.
type RowStatus = MyRequestStatus | "inactive";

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

type Row = {
  id: string;
  kind: "request" | "assigned";
  affiliateName: string;
  affiliateEmail: string;
  affiliatePhone: string | null;
  description: string | null;
  status: RowStatus;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

const STATUS_ORDER: Record<RowStatus, number> = {
  pending: 0,
  approved: 1,
  inactive: 2,
  rejected: 3,
};

// One list: assigned affiliates + requests that are still open or rejected.
// Approved requests are skipped because they are the assigned affiliates.
function buildRows(
  requests: MyRequest[],
  affiliates: AssignedAffiliate[],
): Row[] {
  const fromRequests: Row[] = requests
    .filter((r) => r.status !== "approved")
    .map((r) => ({
      id: `req-${r.id}`,
      kind: "request" as const,
      affiliateName: r.affiliateName,
      affiliateEmail: r.affiliateEmail,
      affiliatePhone: r.affiliatePhone,
      description: r.description,
      status: r.status,
      adminNote: r.adminNote,
      createdAt: r.createdAt,
      reviewedAt: r.reviewedAt,
    }));

    // Fall back to the phone typed in the approved request (matched by email).
  const requestPhone = new Map(
    requests
      .filter((r) => r.affiliatePhone)
      .map((r) => [r.affiliateEmail.toLowerCase(), r.affiliatePhone as string]),
  );

  const fromAssigned: Row[] = affiliates.map((a) => ({
    id: `aff-${a.id}`,
    kind: "assigned" as const,
    affiliateName: a.name,
    affiliateEmail: a.email,
        affiliatePhone: a.phone ?? requestPhone.get(a.email.toLowerCase()) ?? null,
    description: a.country ? `Assigned to you · ${a.country}` : "Assigned to you",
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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-sans text-[12px] font-medium leading-5 ${
        s?.cls ?? "border-aff-border bg-aff-ivory text-aff-muted"
      }`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {s?.label ?? String(status)}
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

// "+923001234567" -> "+92 300 1234567". Falls back to the raw text if it
// cannot be parsed, and shows "-" for old requests that have no phone.
function formatPhone(phone: string | null): string {
  if (!phone) return "-";
  return parsePhoneNumberFromString(phone)?.formatInternational() ?? phone;
}

export function RequestsList({
  requests,
  affiliates,
}: {
  requests: MyRequest[];
  affiliates: AssignedAffiliate[];
}) {
  const rows = buildRows(requests, affiliates);

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-aff-gold-500/50 bg-aff-ivory px-6 py-14 text-center sm:py-16">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-aff-gold-400/50 bg-aff-green-900 text-aff-gold-300">
          <Inbox className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-[20px] font-semibold text-aff-green-900">
          No affiliates yet
        </p>
        <p className="mt-1 max-w-xs font-sans text-[13px] leading-relaxed text-aff-muted">
          Assigned affiliates and your requests will appear here with their status.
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
      title: "Affiliate",
      key: "affiliate",
      width: 230,
      render: (_, r) => (
        <div className="min-w-0">
          <p className="truncate font-sans text-[14px] font-medium text-aff-green-900">
            {r.affiliateName}
          </p>
          <p className="truncate font-sans text-[12px] text-aff-muted">
            {r.affiliateEmail}
          </p>
        </div>
      ),
    },
    {
      title: "Phone",
      dataIndex: "affiliatePhone",
      width: 170,
      render: (v: string | null) => (
        <span className="whitespace-nowrap font-sans text-[13px] tabular-nums text-aff-muted">
          {formatPhone(v)}
        </span>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      ellipsis: true,
           render: (v: string | null) => (
        <span className="font-sans text-[13px] text-aff-muted">{v ?? "-"}</span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 130,
            render: (s: RowStatus) => <StatusBadge status={s} />,
    },
    {
      title: "Sent",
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
            rows.length > 10
              ? { pageSize: 10, hideOnSinglePage: true }
              : false
          }
          scroll={{ x: 1070 }}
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
                  {r.affiliateName}
                </p>
                {/* <p className="truncate font-sans text-[12px] text-aff-muted">
                  {r.affiliateEmail}
                </p> */}
                {/* {r.affiliatePhone && (
                  <p className="truncate font-sans text-[12px] tabular-nums text-aff-muted">
                    {formatPhone(r.affiliatePhone)}
                  </p>
                )} */}
              </div>
              <StatusBadge status={r.status} />
            </div>

            <p className="mt-3 break-words font-sans text-[13px] leading-relaxed text-aff-muted">
              {r.description}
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
                            {r.kind === "assigned" ? "Assigned" : "Sent"}{" "}
              {formatDate(r.createdAt)}
              {r.reviewedAt ? ` · Decided ${formatDate(r.reviewedAt)}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}