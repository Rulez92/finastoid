
import { cn } from "@/lib/utils";
import { money, type RateMap } from "@/lib/currency";
import type { DashboardData } from "@/lib/admin/dashboard-queries";
import { AffCard, AffCardSkeleton, AffEmpty } from "./aff-card";

// Where sales come from: the split between direct and affiliate orders,
// and the top countries. Server component. Revenue arrives in USD and is
// converted at the live rate, same rule as the other cards.
// Colors come from the aff-* tokens in globals.css.

const count = new Intl.NumberFormat("en-US");
const COUNTRY_LIMIT = 5;

const CHANNEL_LABEL: Record<string, string> = {
  affiliate: "Affiliates",
  direct: "Direct",
};
// Static class names, so Tailwind can see them at build time.
const CHANNEL_BAR: Record<string, string> = {
  affiliate: "bg-aff-green-900",
  direct: "bg-aff-gold-600",
};
const CHANNEL_FALLBACK = "bg-aff-gold-400";

// "PK" -> "Pakistan". Falls back to the code if the browser/runtime does
// not know it (Intl throws on an invalid code).
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code: string): string {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

const percent = (part: number, total: number) =>
  total > 0 ? Math.round((part / total) * 100) : 0;

export function SalesBreakdown({
  channels,
  countries,
  rates,
  currency,
  className,
}: {
  channels: DashboardData["channels"];
  countries: DashboardData["topCountries"];
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  const channelRows = channels.map((c) => ({
    ...c,
    revenueMoney: money(c.revenue, currency, rates),
  }));
  const countryRows = countries.slice(0, COUNTRY_LIMIT).map((c) => ({
    ...c,
    revenueMoney: money(c.revenue, currency, rates),
  }));

  const totalRevenue = channelRows.reduce((sum, c) => sum + c.revenue, 0);
  const maxCountry = Math.max(...countryRows.map((c) => c.revenue), 0);
  const anyRateFallback = [...channelRows, ...countryRows].some(
    (r) => r.revenueMoney.fallback,
  );
  const isEmpty = channelRows.length === 0 && countryRows.length === 0;

  return (
    <AffCard
      headingId="sales-breakdown-heading"
      title="Sales breakdown"
      className={className}
      footnote={anyRateFallback ? "Rate unavailable, showing USD" : undefined}
    >
      {isEmpty ? (
        <AffEmpty
          title="No sales in this period"
          text="Channels and countries appear here once orders come in."
        />
      ) : (
        <>
          {/* By channel */}
          <div className="mt-4">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-aff-muted">
              By channel
            </p>

            {/* One bar, split by share of revenue */}
            <div
              role="img"
              aria-label={channelRows
                .map(
                  (c) =>
                    `${CHANNEL_LABEL[c.channel] ?? c.channel} ${percent(c.revenue, totalRevenue)} percent`,
                )
                .join(", ")}
              className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-aff-ivory ring-1 ring-inset ring-aff-border"
            >
              {channelRows.map((c) => (
                <div
                  key={c.channel}
                  className={CHANNEL_BAR[c.channel] ?? CHANNEL_FALLBACK}
                  style={{ width: `${percent(c.revenue, totalRevenue)}%` }}
                />
              ))}
            </div>

            <ul className="mt-3 space-y-2">
              {channelRows.map((c) => (
                <li
                  key={c.channel}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2.5 w-2.5 shrink-0 rounded-full",
                        CHANNEL_BAR[c.channel] ?? CHANNEL_FALLBACK,
                      )}
                    />
                    <p className="truncate font-sans text-[14px] text-aff-green-900">
                      {CHANNEL_LABEL[c.channel] ?? c.channel}
                    </p>
                    <p className="shrink-0 font-sans text-[12px] text-aff-muted">
                      {count.format(c.orders)}{" "}
                      {c.orders === 1 ? "order" : "orders"} ·{" "}
                      {percent(c.revenue, totalRevenue)}%
                    </p>
                  </div>
                  <p
                    title={c.revenueMoney.text}
                    className="max-w-[45%] shrink-0 truncate font-sans text-[14px] font-semibold tabular-nums text-aff-green-900"
                  >
                    {c.revenueMoney.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Top countries */}
          <div className="mt-6 border-t border-aff-border pt-4">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-aff-muted">
              Top countries
            </p>

            {countryRows.length === 0 ? (
              <p className="mt-3 font-sans text-[13px] text-aff-muted">
                No country data for this period.
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {countryRows.map((c, i) => (
                  <li key={`${c.country}-${i}`}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-sans text-[14px] text-aff-green-900">
                        {countryName(c.country)}
                      </p>
                      <p
                        title={c.revenueMoney.text}
                        className="max-w-[50%] shrink-0 truncate font-sans text-[14px] font-semibold tabular-nums text-aff-green-900"
                      >
                        {c.revenueMoney.text}
                      </p>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-aff-ivory ring-1 ring-inset ring-aff-border"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-aff-green-900 to-aff-gold-600"
                        style={{
                          width: `${maxCountry > 0 ? Math.max(4, (c.revenue / maxCountry) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 font-sans text-[12px] text-aff-muted">
                      {count.format(c.orders)}{" "}
                      {c.orders === 1 ? "order" : "orders"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </>
      )}
    </AffCard>
  );
}

// Loading placeholder with the same footprint as SalesBreakdown.
export function SalesBreakdownSkeleton({ className }: { className?: string }) {
  return <AffCardSkeleton rows={4} className={className} />;
}
