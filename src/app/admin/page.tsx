import { requireRole } from "@/lib/auth/server";
import { getDashboardData } from "@/lib/admin/dashboard-queries";
import { resolveDateRange } from "@/lib/admin/date-range";
import { getCurrencyContext } from "@/lib/rates";

import { DateRangePicker } from "./dashboard/date-range-picker";
import { KpiCards } from "./dashboard/kpi-cards";
import { SalesChart } from "./dashboard/sales-chart";
import { PendingActions } from "./dashboard/pending-actions";
import { TopProducts } from "./dashboard/top-products";
import { SalesBreakdown } from "./dashboard/sales-breakdown";
import { TopAffiliates, TopStockists } from "./dashboard/top-performers";
import { RecentOrders } from "./dashboard/recent-orders";
import { QuickLinks } from "./dashboard/quick-links";



type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Small label that starts each zone of the page.
function SectionLabel({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="h-px w-6 bg-aff-gold-600" />
      <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-aff-green-900">
        {title}
      </h3>
      {hint && (
        <span className="hidden font-sans text-[12px] text-aff-muted sm:inline">
          {hint}
        </span>
      )}
      <span aria-hidden="true" className="h-px flex-1 bg-aff-border" />
    </div>
  );
}

// A query value can be a string, an array or missing. Take the first string.
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Security gate: only admins get past this line.
  const { name } = await requireRole("admin");

  // Next.js 15: searchParams is a Promise.
  const params = await searchParams;

  // The server clamps bad or future dates (see the picker's notes).
  const range = resolveDateRange({
    from: first(params.from),
    to: first(params.to),
  });

  const [data, { rates, currency }] = await Promise.all([
    getDashboardData(range),
    getCurrencyContext(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 sm:gap-10">
      {/* Deep green banner: the one dark anchor of the page */}
      <header className="relative isolate overflow-hidden rounded-2xl border border-aff-gold-600/30 bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800 px-5 py-5 shadow-[0_20px_40px_-26px_rgba(3,24,7,0.8)] sm:px-6">
       
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight  text-aff-gold-300 sm:text-[30px]">
              Overview
            </h2>
            <p className="mt-1 font-sans text-[14px] text-white/70">
              {name ? (
                <>
                  Welcome back,{" "}
                  <span className="font-medium text-white">{name}</span>.{" "}
                </>
              ) : (
                ""
              )}
              Compared with the previous{" "}
              {range.days === 1 ? "day" : `${range.days} days`}.
            </p>
          </div>
          <div className="rounded-xl bg-aff-gold-300 p-1 shadow-sm">
            <DateRangePicker from={range.from} to={range.to} className="" />
          </div>
        </div>
      </header>
       <QuickLinks />

      <section aria-label="Performance" className="flex flex-col gap-4">
        <SectionLabel
          title="Performance"
          hint="Key numbers compared with the previous period"
        />
        <KpiCards kpis={data.kpis} rates={rates} currency={currency} />
      </section>

      <section aria-label="Sales" className="flex flex-col gap-4 lg:gap-5">
        <SectionLabel
          title="Sales"
          hint="Trend, what needs attention and where sales come from"
        />
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <SalesChart
            className="min-w-0 lg:col-span-2"
            series={data.series}
            bucket={data.range.bucket}
            from={range.from}
            to={range.to}
            rates={rates}
            currency={currency}
          />
          <PendingActions
            className="min-w-0"
            attention={data.attention}
            rates={rates}
            currency={currency}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <TopProducts
            className="min-w-0"
            products={data.topProducts}
            rates={rates}
            currency={currency}
          />
          <SalesBreakdown
            className="min-w-0"
            channels={data.channels}
            countries={data.topCountries}
            rates={rates}
            currency={currency}
          />
        </div>
      </section>

      <section aria-label="People" className="flex flex-col gap-4 lg:gap-5">
        <SectionLabel title="People" hint="Top affiliates and associates" />
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <TopAffiliates
            className="min-w-0"
            affiliates={data.topAffiliates}
            rates={rates}
            currency={currency}
          />
          <TopStockists
            className="min-w-0"
            stockists={data.topStockists}
            rates={rates}
            currency={currency}
          />
        </div>
      </section>

      <section aria-label="Activity" className="flex flex-col gap-4">
        <SectionLabel title="Activity" hint="Latest orders" />
        <RecentOrders
          orders={data.recentOrders}
          rates={rates}
          currency={currency}
        />
      </section>
    </div>
  );
}