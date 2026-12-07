// // Admin list of all payout requests. Server component: it reads the
// // filters from the URL, loads one page of rows, and hands them to client
// // components.
// //
// // Next 15: searchParams is a Promise, so it must be awaited.
// // (Next 14: type it as a plain object and remove the await.)

// import {
//   getAdminPayoutList,
//   PAYOUT_STATUSES,
// } from "@/lib/admin/payout-queries";
// import PayoutFilters from "@/components/admin/payouts/payout-filters";
// import PayoutTable from "@/components/admin/payouts/payout-table";

// import { createClient } from "@/lib/supabase/server";
// import type { RateMap } from "@/lib/currency";

// export const metadata = { title: "Payouts" };

// type SearchParams = Promise<{
//   status?: string | string[];
//   search?: string | string[];
//   page?: string | string[];
// }>;

// // A query value can be a string, an array (?status=a&status=b) or missing.
// const first = (v: string | string[] | undefined): string =>
//   (Array.isArray(v) ? v[0] : v) ?? "";

// export default async function AdminPayoutsPage({
//   searchParams,
// }: {
//   searchParams: SearchParams;
// }) {
//   const sp = await searchParams;

//   // Only a known status is kept. Anything else means "all statuses".
//   const rawStatus = first(sp.status);
//   const status = PAYOUT_STATUSES.some((s) => s === rawStatus) ? rawStatus : "";
//   const search = first(sp.search).trim().slice(0, 40);
//   const page = Math.max(1, parseInt(first(sp.page), 10) || 1);

//   const list = await getAdminPayoutList({ status, search, page });
//   // Exchange rates for the "approx." amounts (display only).
//   const supabase = await createClient();
//   const { data: rateRows } = await supabase
//     .from("currency_rates")
//     .select("currency_code, rate_to_base, updated_at");
//   const rates: RateMap = {};
//   for (const r of rateRows ?? []) {
//     rates[String(r.currency_code).toUpperCase()] = {
//       rateToBase: Number(r.rate_to_base),
//       updatedAt: r.updated_at as string,
//     };
//   }

//   return (
//     <div
//       style={{
//         width: "100%",
//         maxWidth: 1200,
//         margin: "0 auto",
//         padding: "16px clamp(12px, 3vw, 24px)",
//         display: "flex",
//         flexDirection: "column",
//         gap: 16,
//       }}
//     >
//       <h1 style={{ margin: 0, fontSize: "clamp(20px, 4vw, 26px)" }}>
//         Payout Requests
//       </h1>

//       <PayoutFilters status={status} search={search} />

//       <PayoutTable list={list} status={status} search={search} rates={rates} />
//     </div>
//   );
// }
// Admin list of all payout requests. Server component: it reads the
// filters from the URL, loads one page of rows, and hands them to client
// components.
//
// Next 15: searchParams is a Promise, so it must be awaited.
// (Next 14: type it as a plain object and remove the await.)

import { Wallet } from "lucide-react";
import {
  getAdminPayoutList,
  PAYOUT_STATUSES,
} from "@/lib/admin/payout-queries";
import PayoutFilters from "@/components/admin/payouts/payout-filters";
import PayoutTable from "@/components/admin/payouts/payout-table";

import { createClient } from "@/lib/supabase/server";
import type { RateMap } from "@/lib/currency";

export const metadata = { title: "Payouts" };

type SearchParams = Promise<{
  status?: string | string[];
  search?: string | string[];
  page?: string | string[];
}>;

// A query value can be a string, an array (?status=a&status=b) or missing.
const first = (v: string | string[] | undefined): string =>
  (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminPayoutsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  // Only a known status is kept. Anything else means "all statuses".
  const rawStatus = first(sp.status);
  const status = PAYOUT_STATUSES.some((s) => s === rawStatus) ? rawStatus : "";
  const search = first(sp.search).trim().slice(0, 40);
  const page = Math.max(1, parseInt(first(sp.page), 10) || 1);

  const list = await getAdminPayoutList({ status, search, page });
  // Exchange rates for the "approx." amounts (display only).
  const supabase = await createClient();
  const { data: rateRows } = await supabase
    .from("currency_rates")
    .select("currency_code, rate_to_base, updated_at");
  const rates: RateMap = {};
  for (const r of rateRows ?? []) {
    rates[String(r.currency_code).toUpperCase()] = {
      rateToBase: Number(r.rate_to_base),
      updatedAt: r.updated_at as string,
    };
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:px-6">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-semibold leading-tight text-aff-gold-300">
            Payout Requests
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Review, approve and track affiliate payout requests.
          </p>
        </div>

        {/* Total (left of the icon) + icon (right) */}
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5">
          <div className="text-right">
            <p className="font-sans text-[12px] text-[#e6c399]/80">
              Total requests
            </p>
            <p className="font-display text-[22px] font-semibold leading-none tabular-nums text-cream">
              {list.total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900 text-aff-gold-300 ring-1 ring-inset ring-aff-gold-600/40">
            <Wallet className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <PayoutFilters status={status} search={search} />

      <PayoutTable list={list} status={status} search={search} rates={rates} />
    </div>
  );
}