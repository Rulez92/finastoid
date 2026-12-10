import type { Metadata } from "next";
import { Store, Users } from "lucide-react";
import { listStockists } from "@/lib/admin/stockist-queries";
import { StockistFilters } from "@/components/admin/stockists/stockist-filters";
import { StockistTable } from "@/components/admin/stockists/stockist-table";
import type { StockistStatus } from "@/lib/admin/stockist-queries";

export const metadata: Metadata = {
  title: "Associates — Finasto™ Admin",
  robots: { index: false, follow: false },
};

const VALID_STATUSES: (StockistStatus | "all")[] = [
  "all",
  "active",
  "inactive",
];

function parseStatus(value: string | undefined): StockistStatus | "all" {
  return VALID_STATUSES.includes(value as StockistStatus | "all")
    ? (value as StockistStatus | "all")
    : "all";
}

export default async function AdminStockistsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const status = parseStatus(params.status);
  const page = Math.max(1, Number(params.page) || 1);

  const { items, total, pageSize } = await listStockists({
    search,
    status,
    page,
  });

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Associates
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Manage bulk-buying partners, their assigned affiliates, and default
            profit share.
          </p>
        </div>

        {/* Total (left of the icon) + icon (right) */}
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5">
          <div className="text-right">
            <p className="font-sans text-[12px] text-[#e6c399]/80">
              Total associates
            </p>
            <p className="font-display text-[22px] font-semibold leading-none tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900 text-aff-gold-300 ring-1 ring-inset ring-aff-gold-600/40">
            <Store className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <StockistFilters search={search} status={status} resultCount={total} />
      <StockistTable stockists={items} page={page} pageSize={pageSize} />

      {total > pageSize && (
        <p className="text-center font-sans text-[13px] text-aff-muted">
          Showing{" "}
          <span className="font-medium text-aff-green-900">{items.length}</span>{" "}
          of <span className="font-medium text-aff-green-900">{total}</span>{" "}
          stockists
        </p>
      )}
    </div>
  );
}
