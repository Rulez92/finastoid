import {
  getAdminMasterPayoutList,
  MASTER_PAYOUT_STATUSES,
} from "@/lib/admin/master-payout-queries";
import MasterPayoutFilters from "@/components/admin/master-payouts/payout-filters";
import MasterPayoutTable from "@/components/admin/master-payouts/payout-table";

export const metadata = { title: "Master Payouts" };

type SearchParams = Promise<{
  status?: string | string[];
  search?: string | string[];
  page?: string | string[];
}>;

const first = (v: string | string[] | undefined): string =>
  (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminMasterPayoutsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const rawStatus = first(sp.status);
  const status = MASTER_PAYOUT_STATUSES.some((s) => s === rawStatus)
    ? rawStatus
    : "";
  const search = first(sp.search).trim().slice(0, 40);
  const page = Math.max(1, parseInt(first(sp.page), 10) || 1);

  const list = await getAdminMasterPayoutList({ status, search, page });

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-semibold text-aff-gold-300">
            Master Payout Requests
          </h2>
          <p className="mt-1 font-sans text-[14px] text-aff-cream-50/75">
            Review, approve and track master payout requests.
          </p>
        </div>
        <div className="shrink-0 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5 text-right">
          <p className="font-sans text-[12px] text-aff-cream-50/75">Total requests</p>
          <p className="font-display text-[22px] font-semibold tabular-nums text-aff-cream-50">
            {list.total}
          </p>
        </div>
      </header>
      <MasterPayoutFilters status={status} search={search} />
      <MasterPayoutTable list={list} status={status} search={search} />
    </div>
  );
}