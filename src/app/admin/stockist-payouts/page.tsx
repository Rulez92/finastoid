// Admin list of all STOCKIST payout requests. Server component: it reads
// the filters from the URL, loads one page of rows, and hands them to client
// components.
//
// Next 15: searchParams is a Promise, so it must be awaited.
// (Next 14: type it as a plain object and remove the await.)
//
// No exchange rates are loaded here: stockist amounts are USD only.

import {
  getAdminStockistPayoutList,
  STOCKIST_PAYOUT_STATUSES,
} from "@/lib/admin/stockist-payout-queries";
import StockistPayoutFilters from "@/components/admin/stockist-payouts/payout-filters";
import StockistPayoutTable from "@/components/admin/stockist-payouts/payout-table";

export const metadata = { title: "Stockist Payouts" };

type SearchParams = Promise<{
  status?: string | string[];
  search?: string | string[];
  page?: string | string[];
}>;

// A query value can be a string, an array (?status=a&status=b) or missing.
const first = (v: string | string[] | undefined): string =>
  (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminStockistPayoutsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  // Only a known status is kept. Anything else means "all statuses".
  const rawStatus = first(sp.status);
  const status = STOCKIST_PAYOUT_STATUSES.some((s) => s === rawStatus)
    ? rawStatus
    : "";
  const search = first(sp.search).trim().slice(0, 40);
  const page = Math.max(1, parseInt(first(sp.page), 10) || 1);

  const list = await getAdminStockistPayoutList({ status, search, page });

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1200,
        margin: "0 auto",
        padding: "16px clamp(12px, 3vw, 24px)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <h1 style={{ margin: 0, fontSize: "clamp(20px, 4vw, 26px)" }}>
        Stockist Payout Requests
      </h1>

      <StockistPayoutFilters status={status} search={search} />

      <StockistPayoutTable list={list} status={status} search={search} />
    </div>
  );
}