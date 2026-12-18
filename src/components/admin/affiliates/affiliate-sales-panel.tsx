import Link from "next/link";
import { Store, TrendingUp } from "lucide-react";
import { money, type RateMap } from "@/lib/currency";
import type { AffiliateDetail } from "@/lib/admin/affiliate-queries";

// Detail-view panel for an individual affiliate: which stockist they
// belong to, plus total sales and commission. Same visual language as
// AssignedAffiliatesPanel on the stockist detail page.
//
// Sales and commission are honest zeros until the Orders section exists.
// affiliate-queries.ts already returns safe defaults, and this component
// shows an empty state instead of pretending the zeros are real results.

export function AffiliateSalesPanel({
  affiliate,
  rates,
  currency,
}: {
  affiliate: AffiliateDetail;
  rates: RateMap;
  currency: string;
}) {
  const totalSales = money(affiliate.totalSales, currency, rates);
  const totalCommission = money(affiliate.totalCommission, currency, rates);
  const hasActivity = affiliate.totalSales > 0 || affiliate.totalCommission > 0;

  // return (
  //   <section className="aff-card rounded-2xl border border-aff-border bg-white p-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-6">
      

  //     {/* Assigned stockist */}
  //     <div className="mt-4 flex items-center gap-3 rounded-xl border border-aff-gold-600/30 bg-aff-gold-300/10 px-4 py-3">
  //       <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aff-green-900 text-aff-gold-300">
  //         <Store className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
  //       </span>
  //       <div className="min-w-0">
  //         <p className="font-sans text-[12px] text-aff-muted">
  //           Assigned associate
  //         </p>
  //         {affiliate.stockistId && affiliate.stockistName ? (
  //           <Link
  //             href={`/admin/associate/${affiliate.stockistId}`}
  //             className="block truncate font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
  //           >
  //             {affiliate.stockistName}
  //           </Link>
  //         ) : (
  //           <p className="font-sans text-[14px] text-aff-muted">Unassigned</p>
  //         )}
  //       </div>
  //     </div>

  //     {/* Totals */}
  //     {/* <dl className="mt-4 grid grid-cols-2 gap-3">
  //       <div className="rounded-xl border border-aff-border px-4 py-3">
  //         <dt className="font-sans text-[12px] text-aff-muted">Total sales</dt>
  //         <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-aff-green-900">
  //           {totalSales.text}
  //         </dd>
  //       </div>
  //       <div className="rounded-xl border border-aff-border px-4 py-3">
  //         <dt className="font-sans text-[12px] text-aff-muted">
  //           Total commission
  //         </dt>
  //         <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-aff-gold-600">
  //           {totalCommission.text}
  //         </dd>
  //       </div>
  //     </dl>

  //     {!hasActivity && (
  //       <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-aff-gold-600/40 py-8 text-center">
  //         <TrendingUp
  //           className="h-6 w-6 text-aff-gold-600"
  //           strokeWidth={1.4}
  //           aria-hidden="true"
  //         />
  //         <p className="mt-3 font-sans text-[14px] font-medium text-aff-green-900">
  //           No sales yet
  //         </p>
  //         <p className="mt-1 max-w-xs font-sans text-[13px] text-aff-muted">
  //           Sales and commission will appear here once this affiliate&apos;s
  //           orders start coming in.
  //         </p>
  //       </div>
  //     )} */}
  //   </section>
  // );
}
