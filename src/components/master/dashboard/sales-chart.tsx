"use client";

// Save as: components/master/dashboard/sales-chart.tsx
// Earnings (area) or orders (bars). The period is kept in the URL so the
// server page reloads the numbers.

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DatePicker, Empty, Select, Skeleton } from "antd";
import dayjs from "dayjs";
import { TrendingUp } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { MasterDashboardDay } from "@/lib/master/dashboard-queries";
import {
  DASHBOARD_RANGES,
  type DashboardRange,
} from "@/lib/affiliate/dashboard-ranges";

// The days are UTC days, so format them as UTC.
const dayFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});
const monthFmt = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatBucket(day: string, bucket: "day" | "month"): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return bucket === "month" ? monthFmt.format(d) : dayFmt.format(d);
}

const GOLD = "var(--color-aff-gold-600)";
const GREEN = "var(--color-aff-green-900)";
const MUTED = "var(--color-aff-muted)";
const GRID = "var(--color-aff-border)";

const axisUsd = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `$${v}`;

const tooltipStyle = {
  backgroundColor: "var(--color-white)",
  border: "1px solid var(--color-aff-gold-500)",
  borderRadius: 12,
  fontSize: 13,
  padding: "8px 12px",
};

const axisProps = {
  tick: { fill: MUTED, fontSize: 12 },
  tickLine: false,
  axisLine: false,
};

export function SalesChart({
  daily,
  range,
  bucket,
  custom = null,
}: {
  daily: MasterDashboardDay[];
  range: DashboardRange;
  bucket: "day" | "month";
  custom?: { from: string; to: string } | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [metric, setMetric] = useState<"earnings" | "orders">("earnings");

  const label = custom
    ? `${custom.from} to ${custom.to}`
    : (DASHBOARD_RANGES.find((r) => r.value === range)?.label ?? "Chart");

  const go = (query: string) =>
    startTransition(() => router.replace(query, { scroll: false }));

  const totalOrders = daily.reduce((sum, d) => sum + d.orders, 0);
  const totalEarnings = daily.reduce((sum, d) => sum + d.earningsUsd, 0);
  const isEmpty = totalOrders === 0 && totalEarnings === 0;

  return (
    <div
      aria-busy={isPending}
      className={cn(
        "relative isolate flex min-h-[380px] flex-col overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white p-4 pt-5 transition-opacity sm:p-5 sm:pt-6",
        isPending && "opacity-60",
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600 opacity-70"
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-sans text-[13px] font-semibold text-aff-green-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-aff-green-900 text-aff-gold-300">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {label}
          </p>
          <p className="mt-2 break-words font-display text-[28px] font-semibold leading-tight tabular-nums text-aff-green-900">
            {metric === "earnings"
              ? formatPrice(totalEarnings, "USD")
              : totalOrders}
          </p>
          <p className="mt-1.5 font-sans text-[12px] text-aff-muted">
            {bucket === "month" ? "Months" : "Days"} are shown in UTC
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
          <div
            role="tablist"
            aria-label="Chart metric"
            className="inline-flex w-full rounded-xl border border-aff-border bg-aff-ivory p-1 sm:w-auto"
          >
            {(["earnings", "orders"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={metric === m}
                onClick={() => setMetric(m)}
                className={cn(
                  "h-9 flex-1 cursor-pointer rounded-lg px-4 font-sans text-[13px] font-medium transition-colors sm:flex-none",
                  metric === m
                    ? "bg-aff-green-900 text-aff-gold-300"
                    : "text-aff-muted",
                )}
              >
                {m === "earnings" ? "Earnings" : "Orders"}
              </button>
            ))}
          </div>
          <Select<DashboardRange>
            size="large"
            value={custom ? undefined : range}
            placeholder="Custom range"
            onChange={(value) => go(`?range=${value}`)}
            options={DASHBOARD_RANGES.map((r) => ({
              value: r.value,
              label: r.label,
            }))}
            className="w-full sm:w-[170px]"
            aria-label="Chart period"
          />
          <DatePicker.RangePicker
            size="large"
            className="aff-range-picker w-full sm:w-[270px]"
            popupClassName="aff-range-popup"
            placement="bottomRight"
            format="DD MMM YYYY"
            placeholder={["Start date", "End date"]}
            value={custom ? [dayjs(custom.from), dayjs(custom.to)] : null}
            onChange={(dates) => {
              if (!dates?.[0] || !dates?.[1]) return;
              go(
                `?range=custom&from=${dates[0].format("YYYY-MM-DD")}&to=${dates[1].format("YYYY-MM-DD")}`,
              );
            }}
            disabledDate={(d) => d.isAfter(dayjs(), "day")}
            allowClear={false}
            inputReadOnly
          />
        </div>
      </div>

      {isPending ? (
        <div className="mt-4 flex-1">
          <Skeleton active title={false} paragraph={{ rows: 4 }} />
        </div>
      ) : isEmpty ? (
        <div className="mt-4 flex min-h-[220px] flex-1 items-center justify-center rounded-xl border border-dashed border-aff-gold-500/40 bg-aff-ivory">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No earnings during this period. Earnings from your associates' sales will appear here."
          />
        </div>
      ) : (
        <div
          className="mt-4 h-[240px] w-full sm:h-[300px]"
          role="img"
          aria-label={`Chart, ${label}: ${totalOrders} orders and ${formatPrice(totalEarnings, "USD")} in earnings.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            {metric === "earnings" ? (
              <AreaChart data={daily} margin={{ top: 8, right: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={GRID} />
                <XAxis
                  {...axisProps}
                  dataKey="day"
                  minTickGap={24}
                  tickFormatter={(v) => formatBucket(String(v), bucket)}
                />
                <YAxis
                  {...axisProps}
                  width={48}
                  tickFormatter={(v) => axisUsd(Number(v))}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={(l) => formatBucket(String(l), bucket)}
                  formatter={(v) => [formatPrice(Number(v), "USD"), "Earnings"]}
                />
                <Area
                  dataKey="earningsUsd"
                  type="monotone"
                  stroke={GOLD}
                  strokeWidth={2.5}
                  fill={GOLD}
                  fillOpacity={0.2}
                />
              </AreaChart>
            ) : (
              <BarChart data={daily} margin={{ top: 8, right: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={GRID} />
                <XAxis
                  {...axisProps}
                  dataKey="day"
                  minTickGap={24}
                  tickFormatter={(v) => formatBucket(String(v), bucket)}
                />
                <YAxis {...axisProps} width={32} allowDecimals={false} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={(l) => formatBucket(String(l), bucket)}
                  formatter={(v) => [String(v), "Orders"]}
                />
                <Bar
                  dataKey="orders"
                  fill={GREEN}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={bucket === "month" ? 32 : 20}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}