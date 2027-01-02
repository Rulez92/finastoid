// Save as: components/master/dashboard/dashboard-lists.tsx

import { Card, Tag } from "antd";
import { formatPrice } from "@/lib/utils";
import type {
  EarningStatus,
  RecentEarning,
  TopAssociate,
} from "@/lib/master/dashboard-queries";

const STATUS: Record<EarningStatus, { label: string; color: string }> = {
  pending: { label: "Pending", color: "gold" },
  available: { label: "Available", color: "green" },
  in_review: { label: "In review", color: "blue" },
  paid: { label: "Paid", color: "cyan" },
  refunded: { label: "Refunded", color: "red" },
  cancelled: { label: "Cancelled", color: "default" },
};

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Title({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-display text-[18px] font-semibold text-aff-green-900">
      {children}
    </span>
  );
}

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="font-sans text-[13px] text-aff-muted">{children}</p>;
}

function Row({
  title,
  sub,
  value,
  extra,
}: {
  title: string;
  sub: string;
  value: string;
  extra?: React.ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="truncate font-sans text-[14px] font-medium text-aff-green-900">
          {title}
        </p>
        <p className="truncate font-sans text-[12px] text-aff-muted">{sub}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="font-sans text-[14px] font-semibold tabular-nums text-aff-green-900">
          {value}
        </span>
        {extra}
      </div>
    </li>
  );
}

export function TopAssociatesCard({
  associates,
}: {
  associates: TopAssociate[];
}) {
  return (
    <Card
      className="aff-card aff-antd-card"
      bordered={false}
      title={<Title>Top associates</Title>}
    >
      {associates.length === 0 ? (
        <EmptyText>No associate sales in this period.</EmptyText>
      ) : (
        <ul className="divide-y divide-aff-border">
          {associates.map((a, i) => (
            <Row
              key={`${a.name}-${i}`}
              title={a.name}
              sub={`${a.orders} ${a.orders === 1 ? "order" : "orders"} · ${formatPrice(a.salesUsd, "USD")} sales`}
              value={formatPrice(a.earningsUsd, "USD")}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}

export function RecentEarningsCard({ items }: { items: RecentEarning[] }) {
  return (
    <Card
      className="aff-card aff-antd-card"
      bordered={false}
      title={<Title>Recent earnings</Title>}
    >
      {items.length === 0 ? (
        <EmptyText>No earnings yet.</EmptyText>
      ) : (
        <ul className="divide-y divide-aff-border">
          {items.map((r) => (
            <Row
              key={r.id}
              title={`${r.orderNumber} · ${r.kind === "joining_bonus" ? "Joining bonus" : "Override"}`}
              sub={`${r.associateName} · ${dateFmt.format(new Date(r.createdAt))}`}
              value={formatPrice(r.amountUsd, "USD")}
              extra={
                <Tag color={STATUS[r.status].color} className="!m-0">
                  {STATUS[r.status].label}
                </Tag>
              }
            />
          ))}
        </ul>
      )}
    </Card>
  );
}