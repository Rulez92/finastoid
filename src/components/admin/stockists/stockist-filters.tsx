"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input, Segmented } from "antd";
import { Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StockistStatus } from "@/lib/admin/stockist-queries";

// Search + status filter bar for the Stockists list. State lives in the
// URL (?q=&status=), identical pattern to product-filters.tsx, so the
// list stays shareable/bookmarkable and the server component re-queries.

const STATUS_OPTIONS: { value: StockistStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  //   { value: "deleted", label: "Deleted" },
];

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

export function StockistFilters({
  search,
  status,
  resultCount,
}: {
  search: string;
  status: StockistStatus | "all";
  resultCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSearchPending, startSearch] = useTransition();
  const [isTabPending, startTab] = useTransition();
  const [isAdding, startAdding] = useTransition();
  
  useEffect(() => {
    router.prefetch("/admin/assocites/new");
  }, [router]);

    const [query, setQuery] = useState(search);
  const [activeStatus, setActiveStatus] = useState(status);
  useEffect(() => setActiveStatus(status), [status]);
  const debouncedQuery = useDebouncedValue(query, 200);

  const updateParams = useCallback(
    (next: { q?: string; status?: string }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (next.q !== undefined) {
        if (next.q) params.set("q", next.q);
        else params.delete("q");
      }
      if (next.status !== undefined) {
        if (next.status && next.status !== "all")
          params.set("status", next.status);
        else params.delete("status");
      }
      params.delete("page");

              const url = `${pathname}?${params.toString()}`;
      // Typing replaces the URL; status changes are real navigation steps.
      if (next.q !== undefined) {
        startSearch(() => router.replace(url, { scroll: false }));
      } else {
        startTab(() => router.push(url, { scroll: false }));
      }
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (debouncedQuery !== search) updateParams({ q: debouncedQuery });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  return (
    <div className="aff-card aff-antd-card flex flex-col gap-4 rounded-2xl border border-aff-border p-4 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input.Search
          size="large"
          allowClear
                  loading={isSearchPending}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Enter / search icon applies immediately, skipping the debounce.
          onSearch={(value) => updateParams({ q: value.trim() })}
          placeholder="Search by name or email..."
          className="w-full sm:max-w-sm"
          aria-label="Search stockists"
        />

        <Link
          href="/admin/associates/new"
          aria-busy={isAdding}
          onClick={(e) => {
            // Let the browser handle new-tab clicks (Ctrl/Cmd/middle click).
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            startAdding(() => {
              router.push("/admin/associates/new");
            });
          }}
          className={cn(
            "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-aff-green-900 px-5 font-sans text-[14px] font-medium text-aff-gold-300 transition-colors hover:bg-aff-green-800",
            isAdding && "pointer-events-none opacity-80",
          )}
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          )}
          Add Associate
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-aff-border/70 pt-4">
        <Segmented
          value={activeStatus}
          onChange={(value) => {
            setActiveStatus(value as StockistStatus | "all");
            updateParams({ status: value as string });
          }}
          options={STATUS_OPTIONS.map((opt) => ({
            value: opt.value,
            label: (
              <span className="inline-flex items-center gap-1.5">
                {isTabPending && opt.value === activeStatus && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    style={{ color: "var(--color-cream)" }}
                    aria-hidden="true"
                  />
                )}
                {opt.label}
              </span>
            ),
          }))}
        />

        <span
          aria-live="polite"
          className={cn(
            "rounded-full bg-aff-gold-600/10 px-3 py-1 font-sans text-[12px] font-medium tabular-nums text-aff-green-900 ring-1 ring-inset ring-aff-gold-600/30 transition-opacity",
                       (isSearchPending || isTabPending) && "opacity-60",
          )}
        >
          {resultCount} {resultCount === 1 ? "associate" : "associates"}
        </span>
      </div>
    </div>
  );
}
