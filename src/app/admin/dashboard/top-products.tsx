
import { cn } from "@/lib/utils";
import { money, type RateMap } from "@/lib/currency";
import type { DashboardData } from "@/lib/admin/dashboard-queries";
import { AffCard, AffCardSkeleton, AffEmpty } from "./aff-card";

// Section 6: best-selling products. Server component. Sales arrive in
// USD and are converted at the live rate, same rule as the stockist list.
// Colors come from the aff-* tokens in globals.css.

const count = new Intl.NumberFormat("en-US");
const TOP_LIMIT = 5;

export function TopProducts({
  products,
  rates,
  currency,
  className,
}: {
  products: DashboardData["topProducts"];
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  const rows = products.slice(0, TOP_LIMIT).map((p) => ({
    ...p,
    salesMoney: money(p.revenue, currency, rates),
  }));
  const maxSales = Math.max(...rows.map((r) => r.revenue), 0);
  const anyRateFallback = rows.some((r) => r.salesMoney.fallback);

  return (
    <AffCard
      headingId="top-products-heading"
      title="Top products"
      href="/admin/products"
      className={className}
      footnote={anyRateFallback ? "Rate unavailable, showing USD" : undefined}
    >
      {rows.length === 0 ? (
        <AffEmpty
          title="No product sales in this period"
          text="Best sellers appear here once orders come in."
        />
      ) : (
        <ol className="mt-4 divide-y divide-aff-border/70">
          {rows.map((row, i) => (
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
                    title={row.salesMoney.text}
                    className="max-w-[50%] shrink-0 truncate font-sans text-[14px] font-semibold tabular-nums text-aff-green-900"
                  >
                    {row.salesMoney.text}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-aff-ivory ring-1 ring-inset ring-aff-border"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-aff-green-900 to-aff-gold-600"
                    style={{
                      width: `${maxSales > 0 ? Math.max(4, (row.revenue / maxSales) * 100) : 0}%`,
                    }}
                  />
                </div>

                <p className="mt-1.5 font-sans text-[12px] text-aff-muted">
                  {count.format(row.units)} {row.units === 1 ? "unit" : "units"}{" "}
                  sold
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </AffCard>
  );
}

// Loading placeholder with the same footprint as TopProducts.
export function TopProductsSkeleton({ className }: { className?: string }) {
  return <AffCardSkeleton rows={4} className={className} />;
}