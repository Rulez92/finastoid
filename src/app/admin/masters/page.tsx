import type { Metadata } from "next";
import { Crown } from "lucide-react";
import { listMasters, type MasterStatus } from "@/lib/admin/master-queries";
import { MasterFilters } from "@/components/admin/masters/master-filters";
import { MasterTable } from "@/components/admin/masters/master-table";

export const metadata: Metadata = {
  title: "Masters — Finasto™ Admin",
  robots: { index: false, follow: false },
};

const VALID_STATUSES: (MasterStatus | "all")[] = ["all", "active", "inactive"];

function parseStatus(value: string | undefined): MasterStatus | "all" {
  return VALID_STATUSES.includes(value as MasterStatus | "all")
    ? (value as MasterStatus | "all")
    : "all";
}

export default async function AdminMastersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const status = parseStatus(params.status);
  const page = Math.max(1, Number(params.page) || 1);

  const { items, total, pageSize } = await listMasters({ search, status, page });

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Masters
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Manage the masters who lead associates, with their joining bonus and override commission.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5">
          <div className="text-right">
            <p className="font-sans text-[12px] text-[#e6c399]/80">Total masters</p>
            <p className="font-display text-[22px] font-semibold leading-none tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900 ring-1 ring-inset ring-aff-gold-600/40">
            <Crown className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <MasterFilters search={search} status={status} resultCount={total} />
      <MasterTable masters={items} page={page} pageSize={pageSize} />

      {total > pageSize && (
        <p className="text-center font-sans text-[13px] text-aff-muted">
          Showing <span className="font-medium text-aff-green-900">{items.length}</span> of{" "}
          <span className="font-medium text-aff-green-900">{total}</span> masters
        </p>
      )}
    </div>
  );
}