import type { Metadata } from "next";
import { listStockists } from "@/lib/admin/stockist-queries";
import { StockistFilters } from "@/components/admin/stockists/stockist-filters";
import { StockistTable } from "@/components/admin/stockists/stockist-table";
import type { StockistStatus } from "@/lib/admin/stockist-queries";

export const metadata: Metadata = {
  title: "Stockists — Finasto Admin",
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
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Associates
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          Manage bulk-buying partners, their assigned affiliates, and default
          profit share.
        </p>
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
