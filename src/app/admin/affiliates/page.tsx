import Link from "next/link";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import {
  listAffiliates,
  type AffiliateStatus,
  type AffiliateStockistFilter,
} from "@/lib/admin/affiliate-queries";
import { listActiveStockistOptions } from "@/lib/admin/stockist-queries";
import { AffiliateFilters } from "@/components/admin/affiliates/affiliate-filters";
import { AffiliateTable } from "@/components/admin/affiliates/affiliate-table";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Affilates — Finasto™",
  robots: { index: false, follow: false },
};
const PAGE_SIZE = 20;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type SearchParams = Promise<{
  q?: string;
  status?: string;
  stockist?: string;
  page?: string;
}>;

export default async function AffiliatesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  // Never trust URL params: whitelist every value before it reaches a query.
  const search = (sp.q ?? "").trim();
  const status: AffiliateStatus | "all" =
    sp.status === "active" || sp.status === "inactive" ? sp.status : "all";
  const stockist: AffiliateStockistFilter =
    sp.stockist === "unassigned"
      ? "unassigned"
      : sp.stockist && UUID_RE.test(sp.stockist)
        ? sp.stockist
        : "all";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const [result, stockistOptions] = await Promise.all([
    listAffiliates({ search, status, stockist, page, pageSize: PAGE_SIZE }),
    listActiveStockistOptions(),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (status !== "all") params.set("status", status);
    if (stockist !== "all") params.set("stockist", stockist);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/admin/affiliates?${qs}` : "/admin/affiliates";
  }

  return (
    <div className="flex flex-col gap-6">
   <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Affiliates
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Add affiliates, optionally assign them to a associate, and track
            their status.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-aff-gold-600/40 bg-aff-gold-300/10 py-2 pl-4 pr-2">
          <div className="text-right">
            <p className="font-sans text-[11px] uppercase tracking-wide text-aff-gold-400/80">
              Total affiliates
            </p>
            <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-cream">
              {result.total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900">
            <Users className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>
      </div>

      <AffiliateFilters
        search={search}
        status={status}
        stockist={stockist}
        stockistOptions={stockistOptions}
        resultCount={result.total}
      />

      <AffiliateTable
        affiliates={result.items}
        page={result.page}
        pageSize={result.pageSize}
      />

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-between font-sans text-[13px] text-warm-gray"
        >
          <span>
            Page {result.page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Link
                href={pageHref(result.page - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-aff-border bg-white px-4 text-aff-green-900 transition-colors hover:border-aff-gold-500"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Link>
            ) : null}
            {result.page < totalPages ? (
              <Link
                href={pageHref(result.page + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-aff-border bg-white px-4 text-aff-green-900 transition-colors hover:border-aff-gold-500"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </nav>
      )}
    </div>
  );
}
