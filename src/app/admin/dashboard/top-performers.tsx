
import { cn } from "@/lib/utils";
import { money, type RateMap } from "@/lib/currency";
import type { DashboardData } from "@/lib/admin/dashboard-queries";
import { AffCard, AffCardSkeleton, AffEmpty } from "./aff-card";

// Top affiliates and top stockists by revenue for the selected period.
// Server components in the same card style as Top products. Revenue
// arrives in USD and is converted at the live rate.
// Colors come from the aff-* tokens in globals.css.

const count = new Intl.NumberFormat("en-US");
const TOP_LIMIT = 5;

type Row = {
  name: string;
  detail: string;
  revenue: number;
};

// One ranked list with bars, used by both cards.
function RankedCard({
  headingId,
  title,
  href,
  rows,
  emptyTitle,
  emptyText,
  rates,
  currency,
  className,
}: {
  headingId: string;
  title: string;
  href: string;
  rows: Row[];
  emptyTitle: string;
  emptyText: string;
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  const withMoney = rows.slice(0, TOP_LIMIT).map((r) => ({
    ...r,
    revenueMoney: money(r.revenue, currency, rates),
  }));
  const maxRevenue = Math.max(...withMoney.map((r) => r.revenue), 0);
  const anyRateFallback = withMoney.some((r) => r.revenueMoney.fallback);

  return (
    <AffCard
      headingId={headingId}
      title={title}
      href={href}
      className={className}
      footnote={anyRateFallback ? "Rate unavailable, showing USD" : undefined}
    >
      {withMoney.length === 0 ? (
        <AffEmpty title={emptyTitle} text={emptyText} />
      ) : (
        <ol className="mt-4 divide-y divide-aff-border/70">
          {withMoney.map((row, i) => (
            <li
              key={`${row.name}-${i}`}
              className="flex items-center gap-3 py-3"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[12px] font-semibold ring-1 ring-inset",
                  i === 0
                    ? "bg-aff-green-900 text-aff-gold-300 ring-aff-gold-600/40"
                    : "bg-aff-gold-400/20 text-[#7A5526] ring-aff-gold-600/25",
                )}
              >
                {i + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate font-sans text-[14px] font-medium text-aff-green-900">
                    {row.name}
                  </p>
                  <p
                    title={row.revenueMoney.text}
                    className="max-w-[50%] shrink-0 truncate font-sans text-[14px] font-semibold tabular-nums text-aff-green-900"
                  >
                    {row.revenueMoney.text}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-aff-ivory ring-1 ring-inset ring-aff-border"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-aff-green-900 to-aff-gold-600"
                    style={{
                      width: `${maxRevenue > 0 ? Math.max(4, (row.revenue / maxRevenue) * 100) : 0}%`,
                    }}
                  />
                </div>

                <p className="mt-1.5 truncate font-sans text-[12px] text-aff-muted">
                  {row.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </AffCard>
  );
}

const ordersLabel = (n: number) =>
  `${count.format(n)} ${n === 1 ? "order" : "orders"}`;

export function TopAffiliates({
  affiliates,
  rates,
  currency,
  className,
}: {
  affiliates: DashboardData["topAffiliates"];
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  return (
    <RankedCard
      headingId="top-affiliates-heading"
      title="Top affiliates"
      href="/admin/affiliates"
      rows={affiliates.map((a) => ({
        name: a.name,
        detail: `${ordersLabel(a.orders)} · ${a.stockist ?? "No stockist"}`,
        revenue: a.revenue,
      }))}
      emptyTitle="No affiliate sales in this period"
      emptyText="Your best affiliates appear here once orders come in."
      rates={rates}
      currency={currency}
      className={className}
    />
  );
}

export function TopStockists({
  stockists,
  rates,
  currency,
  className,
}: {
  stockists: DashboardData["topStockists"];
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  return (
    <RankedCard
      headingId="top-stockists-heading"
      title="Top associates"
      href="/admin/associates"
      rows={stockists.map((s) => ({
        name: s.name,
        detail: ordersLabel(s.orders),
        revenue: s.revenue,
      }))}
      emptyTitle="No associate sales in this period"
      emptyText="Your best associate appear here once orders come in."
      rates={rates}
      currency={currency}
      className={className}
    />
  );
}

// Loading placeholder with the same footprint as the cards above.
export function TopPerformersSkeleton({ className }: { className?: string }) {
  return <AffCardSkeleton rows={4} className={className} />;
}