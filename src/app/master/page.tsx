// // import type { Metadata } from "next";
// // import { Gift, Percent } from "lucide-react";
// // import { getMyMasterProfile } from "@/lib/master/settings-queries";
// // import { Reveal } from "@/components/affiliate/dashboard/reveal";
// // import { ComingSoon } from "@/components/master/coming-soon";

// // export const metadata: Metadata = { title: "Dashboard" };

// // const usd = (v: number) =>
// //   new Intl.NumberFormat("en-US", {
// //     style: "currency",
// //     currency: "USD",
// //     minimumFractionDigits: 0,
// //     maximumFractionDigits: 2,
// //   }).format(v);

// // export default async function MasterDashboardPage() {
// //   const profile = await getMyMasterProfile();
// //   if (!profile) return null; // the layout already shows the message

// //   return (
// //     <div className="flex flex-col gap-4 sm:gap-6">
// //       <Reveal>
// //         <header className="rounded-2xl bg-gradient-to-br from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 p-[1.5px] shadow-[0_18px_44px_-20px_rgba(172,131,78,0.55)]">
// //           <div className="relative isolate overflow-hidden rounded-[15px] bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800">
// //             <span
// //               aria-hidden="true"
// //               className="pointer-events-none absolute -left-16 -top-16 -z-10 h-48 w-48 rounded-full bg-aff-gold-400/15 blur-3xl"
// //             />
// //             <span
// //               aria-hidden="true"
// //               className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-aff-gold-400/15"
// //             />
// //             <span
// //               aria-hidden="true"
// //               className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
// //             />

// //             <div className="relative z-10 flex flex-col justify-center gap-4 px-5 py-5 sm:min-h-[140px] sm:px-8 sm:py-6">
// //               <div className="min-w-0">
// //                 <h1 className="break-words font-display text-[24px] font-semibold leading-tight text-aff-cream-50 sm:text-[32px]">
// //                   Welcome,{" "}
// //                   <span className="bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text text-transparent">
// //                     {profile.name}!
// //                   </span>
// //                 </h1>
// //                 <p className="mt-1.5 max-w-xl font-sans text-[13px] leading-relaxed text-aff-cream-50/75 sm:text-[14px]">
// //                   Follow your associates, your joining bonuses and the override
// //                   commission you earn on their sales.
// //                 </p>
// //               </div>

// //               <div className="flex flex-wrap gap-2">
// //                 <p className="inline-flex items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
// //                   <Gift className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
// //                   <span className="tabular-nums">
// //                     {usd(profile.joiningBonusUsd)} joining bonus
// //                   </span>
// //                 </p>
// //                 <p className="inline-flex items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
// //                   <Percent className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
// //                   <span className="tabular-nums">
// //                     {profile.overridePercent}% override commission
// //                   </span>
// //                 </p>
// //               </div>
// //             </div>
// //           </div>
// //         </header>
// //       </Reveal>

// //       <ComingSoon
// //         title="Your dashboard is being prepared"
// //         text="Associate counts, earnings and charts will appear here once the master reports are connected."
// //       />
// //     </div>
// //   );
// // }
// // Save as: app/master/page.tsx

// import type { Metadata } from "next";
// import Link from "next/link";
// import { requireRole } from "@/lib/auth/server";
// import { getMyMasterDashboard } from "@/lib/master/dashboard-queries";
// import { getMyMasterProfile } from "@/lib/master/settings-queries";
// import { parseRange, parseCustomRange } from "@/lib/affiliate/dashboard-ranges";
// import { StatCards } from "@/components/master/dashboard/stat-cards";
// import { SalesChart } from "@/components/master/dashboard/sales-chart";
// import {
//   RecentEarningsCard,
//   TopAssociatesCard,
// } from "@/components/master/dashboard/dashboard-lists";
// import { Reveal } from "@/components/affiliate/dashboard/reveal";
// import { getTierIcon } from "@/lib/tier-icons";

// export const metadata: Metadata = {
//   title: "Dashboard",
// };

// export default async function MasterDashboardPage({
//   searchParams,
// }: {
//   searchParams: Promise<{
//     range?: string | string[];
//     from?: string | string[];
//     to?: string | string[];
//   }>;
// }) {
//   const { name } = await requireRole("master");
//   const sp = await searchParams;
//   const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
//   const range = parseRange(first(sp.range));
//   const custom =
//     first(sp.range) === "custom"
//       ? parseCustomRange(first(sp.from), first(sp.to))
//       : null;

//   const [data, profile] = await Promise.all([
//     getMyMasterDashboard(range, custom),
//     getMyMasterProfile(),
//   ]);

//   const displayName = profile?.name || name;
//   const TierIcon = profile?.tierIcon ? getTierIcon(profile.tierIcon) : null;

//   return (
//     <div className="flex flex-col gap-4 sm:gap-6">
//       <Reveal>
//         <header className="rounded-2xl bg-gradient-to-br from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 p-[1.5px] shadow-[0_18px_44px_-20px_rgba(172,131,78,0.55)]">
//           <div className="relative isolate overflow-hidden rounded-[15px] bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800">
//             <span
//               aria-hidden="true"
//               className="pointer-events-none absolute -left-16 -top-16 -z-10 h-48 w-48 rounded-full bg-aff-gold-400/15 blur-3xl"
//             />
//             <span
//               aria-hidden="true"
//               className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
//             />
//             <div className="relative z-10 flex flex-col justify-center gap-4 px-5 py-5 sm:min-h-[140px] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
//               <div className="min-w-0">
//                 <h1 className="break-words font-display text-[24px] font-semibold leading-tight text-aff-cream-50 sm:text-[32px]">
//                   Welcome
//                   {displayName ? (
//                     <>
//                       ,{" "}
//                       <span className="bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text text-transparent">
//                         {displayName}!
//                       </span>
//                     </>
//                   ) : null}
//                 </h1>
//                 <p className="mt-1.5 max-w-xl font-sans text-[13px] leading-relaxed text-aff-cream-50/75 sm:text-[14px]">
//                   View your earnings, associate sales and payout summary for the
//                   selected period.
//                 </p>

//                 {profile && (
//                   <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
//                     {TierIcon && (
//                       <TierIcon
//                         className="h-3.5 w-3.5 shrink-0"
//                         strokeWidth={1.8}
//                         aria-hidden="true"
//                       />
//                     )}
//                     <span className="truncate">{profile.tierName}</span>
//                     <span
//                       aria-hidden="true"
//                       className="h-3 w-px shrink-0 bg-aff-gold-400/40"
//                     />
//                     <span className="shrink-0 tabular-nums">
//                       {profile.overridePercent}% override
//                     </span>
//                   </p>
//                 )}
//               </div>

//               <Link
//                 href="/master/payouts"
//                 className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 px-6 font-sans text-[14px] font-semibold text-aff-green-950"
//               >
//                 Payout Request
//               </Link>
//             </div>
//           </div>
//         </header>
//       </Reveal>

//       <StatCards data={data} />

//       <SalesChart
//         daily={data.daily}
//         range={data.range}
//         bucket={data.bucket}
//         custom={custom}
//       />

//       <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
//         <TopAssociatesCard associates={data.topAssociates} />
//         <RecentEarningsCard items={data.recent} />
//       </div>
//     </div>
//   );
// }
// Save as: app/master/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/server";
import { getMyMasterDashboard } from "@/lib/master/dashboard-queries";
import { getMyMasterProfile } from "@/lib/master/settings-queries";
import { parseRange, parseCustomRange } from "@/lib/affiliate/dashboard-ranges";
import { StatCards } from "@/components/master/dashboard/stat-cards";
import { SalesChart } from "@/components/master/dashboard/sales-chart";
import {
  RecentEarningsCard,
  TopAssociatesCard,
} from "@/components/master/dashboard/dashboard-lists";
import { Reveal } from "@/components/affiliate/dashboard/reveal";
import { getTierIcon } from "@/lib/tier-icons";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function MasterDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string | string[];
    from?: string | string[];
    to?: string | string[];
  }>;
}) {
  const { name } = await requireRole("master");
  const sp = await searchParams;
  const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
  const range = parseRange(first(sp.range));
  const custom =
    first(sp.range) === "custom"
      ? parseCustomRange(first(sp.from), first(sp.to))
      : null;

  const [data, profile] = await Promise.all([
    getMyMasterDashboard(range, custom),
    getMyMasterProfile(),
  ]);

  const displayName = profile?.name || name;
  const TierIcon = profile?.tierIcon ? getTierIcon(profile.tierIcon) : null;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <Reveal>
        <header className="rounded-2xl bg-gradient-to-br from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 p-[1.5px] shadow-[0_18px_44px_-20px_rgba(172,131,78,0.55)]">
          <div className="relative isolate overflow-hidden rounded-[15px] bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 -z-10 h-48 w-48 rounded-full bg-aff-gold-400/15 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
            />
            <div className="relative z-10 flex flex-col justify-center gap-4 px-5 py-5 sm:min-h-[140px] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
              <div className="min-w-0">
                <h1 className="break-words font-display text-[24px] font-semibold leading-tight text-aff-cream-50 sm:text-[32px]">
                  Welcome
                  {displayName ? (
                    <>
                      ,{" "}
                      <span className="bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text text-transparent">
                        {displayName}!
                      </span>
                    </>
                  ) : null}
                </h1>
                <p className="mt-1.5 max-w-xl font-sans text-[13px] leading-relaxed text-aff-cream-50/75 sm:text-[14px]">
                  View your earnings, associate sales and payout summary for the
                  selected period.
                </p>

                {profile && (
                  <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
                    {TierIcon && (
                      <TierIcon
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{profile.tierName}</span>
                    <span
                      aria-hidden="true"
                      className="h-3 w-px shrink-0 bg-aff-gold-400/40"
                    />
                    <span className="shrink-0 tabular-nums">
                      {profile.overridePercent}% override
                    </span>
                  </p>
                )}
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Link
                  href="/master/payouts"
                  className="inline-flex h-11 touch-manipulation items-center justify-center rounded-full bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 px-6 font-sans text-[14px] font-semibold text-aff-green-950 shadow-[0_10px_26px_-12px_rgba(241,204,156,0.7)] transition-all duration-200 active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)]:hover:-translate-y-0.5"
                >
                  Payout Request
                </Link>
                <Link
                  href="/master/my-associates"
                  className="inline-flex h-11 touch-manipulation items-center justify-center rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-6 font-sans text-[14px] font-medium text-aff-gold-300 transition-colors active:scale-[0.97] [@media(hover:hover)]:hover:border-aff-gold-300 [@media(hover:hover)]:hover:bg-aff-green-950"
                >
                  My Associate Requests
                </Link>
              </div>
            </div>
          </div>
        </header>
      </Reveal>

      <StatCards data={data} />

      <SalesChart
        daily={data.daily}
        range={data.range}
        bucket={data.bucket}
        custom={custom}
      />

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <TopAssociatesCard associates={data.topAssociates} />
        <RecentEarningsCard items={data.recent} />
      </div>
    </div>
  );
}