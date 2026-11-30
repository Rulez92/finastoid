// import Link from "next/link";
// import { cn } from "@/lib/utils";
// import { money, type RateMap } from "@/lib/currency";
// import type { DashboardData } from "@/lib/admin/dashboard-queries";

// // Section 6: best-selling products. Server component. Sales arrive in
// // USD and are converted at the live rate, same rule as the stockist list.

// const count = new Intl.NumberFormat("en-US");
// const TOP_LIMIT = 5;

// export function TopProducts({
//   products,
//   rates,
//   currency,
//   className,
// }: {
//   products: DashboardData["topProducts"];
//   rates: RateMap;
//   currency: string;
//   className?: string;
// }) {
//   const rows = products.slice(0, TOP_LIMIT).map((p) => ({
//     ...p,
//     salesMoney: money(p.revenue, currency, rates),
//   }));
//   const maxSales = Math.max(...rows.map((r) => r.revenue), 0);
//   const anyRateFallback = rows.some((r) => r.salesMoney.fallback);

//   return (
//     <section
//       aria-labelledby="top-products-heading"
//       className={cn(
//         "rounded-2xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(50,30,24,0.04)]",
//         className,
//       )}
//     >
//       <div className="flex items-center justify-between gap-3">
//         <h2
//           id="top-products-heading"
//           className="font-display text-[22px] leading-tight text-espresso"
//         >
//           Top products
//         </h2>
//         <Link
//           href="/admin/products"
//           className="font-sans text-[13px] text-green transition-colors hover:text-green-deep"
//         >
//           View all
//         </Link>
//       </div>

//       {rows.length === 0 ? (
//         <div className="mt-4 rounded-xl border border-dashed border-border-strong py-10 text-center">
//           <p className="font-sans text-[14px] text-espresso">
//             No product sales in this period
//           </p>
//           <p className="mt-1 font-sans text-[13px] text-warm-gray">
//             Best sellers appear here once orders come in.
//           </p>
//         </div>
//       ) : (
//         <ol className="mt-4 divide-y divide-border">
//           {rows.map((row, i) => (
//             <li
//               key={`${row.name}-${i}`}
//               className="flex items-center gap-3 py-3"
//             >
//               <span
//                 aria-hidden="true"
//                 className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-bg font-sans text-[12px] font-medium text-green"
//               >
//                 {i + 1}
//               </span>

//               <div className="min-w-0 flex-1">
//                 <div className="flex items-baseline justify-between gap-3">
//                   <p className="truncate font-sans text-[14px] font-medium text-espresso">
//                     {row.name}
//                   </p>
//                   <p className="shrink-0 font-sans text-[14px] font-semibold tabular-nums text-espresso">
//                     {row.salesMoney.text}
//                   </p>
//                 </div>

//                 <div
//                   aria-hidden="true"
//                   className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cream"
//                 >
//                   <div
//                     className="h-full rounded-full bg-green"
//                     style={{
//                       width: `${maxSales > 0 ? Math.max(4, (row.revenue / maxSales) * 100) : 0}%`,
//                     }}
//                   />
//                 </div>

//                 <p className="mt-1.5 font-sans text-[12px] text-warm-gray">
//                   {count.format(row.units)} {row.units === 1 ? "unit" : "units"}{" "}
//                   sold
//                 </p>
//               </div>
//             </li>
//           ))}
//         </ol>
//       )}

//       {anyRateFallback && (
//         <p className="mt-3 font-sans text-[12px] text-copper">
//           Rate unavailable, showing USD
//         </p>
//       )}
//     </section>
//   );
// }

// // Loading placeholder with the same footprint as TopProducts.
// export function TopProductsSkeleton({ className }: { className?: string }) {
//   return (
//     <div
//       aria-hidden="true"
//       className={cn("rounded-2xl border border-border bg-white p-5", className)}
//     >
//       <div className="h-6 w-36 animate-pulse rounded bg-border/70" />
//       <div className="mt-5 space-y-5">
//         {Array.from({ length: 4 }).map((_, i) => (
//           <div key={i} className="h-10 animate-pulse rounded bg-border/70" />
//         ))}
//       </div>
//     </div>
//   );
// }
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