
import {
  Coins,
  Receipt,
  ShoppingCart,
  Store,
  Undo2,
  Users,
  Wallet,
} from "lucide-react";
import { money, type RateMap } from "@/lib/currency";
import type { DashboardData } from "@/lib/admin/dashboard-queries";
import { StatCard, StatCardSkeleton, percentChange } from "./stat-card";



const count = new Intl.NumberFormat("en-US");

// Hide the trend when both periods are empty, so a new store doesn't
// show a meaningless "0.0%" on every card.
function trendFor(current: number, previous: number) {
  if (current === 0 && previous === 0) return null;
  return { percent: percentChange(current, previous) };
}

export function KpiCards({
  kpis,
  rates,
  currency,
}: {
  kpis: DashboardData["kpis"];
  rates: RateMap;
  currency: string;
}) {
  const m = (usd: number) => money(usd, currency, rates);
  const fallbackNote = (fallback: boolean) =>
    fallback ? "Rate unavailable, showing USD" : undefined;

  const revenue = m(kpis.revenue);
  const aov = m(kpis.aov);
  const refunded = m(kpis.refundsUsd);
  const commission = m(kpis.commissionUsd);

  return (
    <section
      aria-label="Key metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <StatCard
        variant="hero"
        className="sm:col-span-1"
        label="Revenue"
        value={revenue.text}
        icon={Wallet}
        trend={trendFor(kpis.revenue, kpis.revenuePrev)}
        hint="Paid orders, retail"
        note={fallbackNote(revenue.fallback)}
      />

     

      <StatCard
        variant="cream"
        label="Average order"
        value={kpis.orders > 0 ? aov.text : "—"}
        icon={Receipt}
        trend={trendFor(kpis.aov, kpis.aovPrev)}
        note={kpis.orders > 0 ? fallbackNote(aov.fallback) : undefined}
      />
 <StatCard
        variant="ivory"
        label="Orders"
        value={count.format(kpis.orders)}
        icon={ShoppingCart}
        trend={trendFor(kpis.orders, kpis.ordersPrev)}
        hint="Paid orders"
      />
      <StatCard
        variant="danger"
        label="Refunds"
        value={count.format(kpis.refunds)}
        icon={Undo2}
        hint={
          kpis.refunds > 0
            ? `${refunded.text} refunded`
            : "No refunds this period"
        }
        note={kpis.refunds > 0 ? fallbackNote(refunded.fallback) : undefined}
      />

      {/* <StatCard
        variant="gold"
        label="Commission earned"
        value={commission.text}
        icon={Coins}
        hint="Earned by stockists this period"
        note={fallbackNote(commission.fallback)}
      /> */}

      <StatCard
        variant="tint"
        label="Active associates"
        value={count.format(kpis.activeStockists)}
        icon={Store}
        hint="Active right now"
      />

      <StatCard
        variant="forest"
        label="Active affiliates"
        value={count.format(kpis.activeAffiliates)}
        icon={Users}
        hint={
          kpis.newAffiliates > 0
            ? `${count.format(kpis.newAffiliates)} new this period`
            : "None new this period"
        }
      />
    </section>
  );
}

// Loading placeholder with the same grid as KpiCards (7 cards).
export function KpiCardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCardSkeleton className="sm:col-span-2" />
      {Array.from({ length: 6 }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
}