// import type { Metadata } from "next";
// import { listProducts } from "@/lib/admin/product-queries";
// import { getCurrencyContext } from "@/lib/rates";
// import { ProductFilters } from "../../../components/admin/products/product-filters";
// import { ProductTable } from "../../../components/admin/products/product-table";
// import type { ProductStatus } from "@/lib/admin/product-queries";

// export const metadata: Metadata = {
//   title: "Products — Finasto Admin",
//   robots: { index: false, follow: false },
// };

// const VALID_STATUSES: (ProductStatus | "all")[] = [
//   "all",
//   "active",
//   "draft",
//   "disabled",
// ];

// function parseStatus(value: string | undefined): ProductStatus | "all" {
//   return VALID_STATUSES.includes(value as ProductStatus | "all")
//     ? (value as ProductStatus | "all")
//     : "all";
// }

// export default async function AdminProductsPage({
//   searchParams,
// }: {
//   searchParams: Promise<{ q?: string; status?: string; page?: string }>;
// }) {
//   const params = await searchParams;
//   const search = params.q ?? "";
//   const status = parseStatus(params.status);
//   const page = Math.max(1, Number(params.page) || 1);

//   const tTotal = Date.now();

//   const [{ items, total, pageSize }, { rates, currency }] = await Promise.all([
//     (async () => {
//       const s = Date.now();
//       const r = await listProducts({ search, status, page });
//       console.log("[page] listProducts", Date.now() - s, "ms");
//       return r;
//     })(),
//     (async () => {
//       const s = Date.now();
//       const r = await getCurrencyContext();
//       console.log("[page] currency", Date.now() - s, "ms");
//       return r;
//     })(),
//   ]);

//   console.log("[page] TOTAL data", Date.now() - tTotal, "ms");

//   return (
//     <div className="flex flex-col gap-6">
//       <div>
//         <h1 className="font-display text-[28px] leading-tight text-espresso">
//        Catalog Management
//         </h1>
//         <p className="mt-1 font-sans text-[14px] text-warm-gray">
//           Manage the Finasto catalog — pricing, stock, variants and
//           country-specific pricing.
//         </p>
//       </div>

//       <ProductFilters search={search} status={status} resultCount={total} />
//       <ProductTable products={items} rates={rates} currency={currency} />

//       {total > pageSize && (
//         <p className="text-center font-sans text-[13px] text-warm-gray">
//           Showing {items.length} of {total} products
//         </p>
//       )}
//     </div>
//   );
// }
import type { Metadata } from "next";
import { listProducts } from "@/lib/admin/product-queries";
import { getCurrencyContext } from "@/lib/rates";
import { ProductFilters } from "../../../components/admin/products/product-filters";
import { ProductTable } from "../../../components/admin/products/product-table";
import type { ProductStatus } from "@/lib/admin/product-queries";
import { Package, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Products — Finasto Admin",
  robots: { index: false, follow: false },
};

const VALID_STATUSES: (ProductStatus | "all")[] = [
  "all",
  "active",
  "draft",
  "disabled",
];

function parseStatus(value: string | undefined): ProductStatus | "all" {
  return VALID_STATUSES.includes(value as ProductStatus | "all")
    ? (value as ProductStatus | "all")
    : "all";
}

// Colors come from the aff-* tokens in globals.css.
// AdminShell already renders the page title as the h1, so this heading is h2.
export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const status = parseStatus(params.status);
  const page = Math.max(1, Number(params.page) || 1);

  const [{ items, total, pageSize }, { rates, currency }] = await Promise.all([
    listProducts({ search, status, page }),
    getCurrencyContext(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
       <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        {/* <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-aff-gold-600">
          Catalog
        </p> */}
        <div className="min-w-0">

        <h2 className="mt-1 font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Catalog Management
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          Manage the Finasto™ catalog: pricing, stock, variants and
          country-specific pricing.
        </p>
        </div>
         {/* Total (left of the icon) + icon (right) */}
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5">
          <div className="text-right">
            <p className="font-sans text-[12px] text-[#e6c399]/80">
              All products
            </p>
            <p className="font-display text-[22px] font-semibold leading-none tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900 text-aff-gold-300 ring-1 ring-inset ring-aff-gold-600/40">
            <Package className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <ProductFilters search={search} status={status} resultCount={total} />

      <ProductTable
        products={items}
        rates={rates}
        currency={currency}
        startIndex={(page - 1) * pageSize}
      />

      {total > pageSize && (
        <p className="text-center font-sans text-[13px] text-aff-muted">
          Showing{" "}
          <span className="font-medium text-aff-green-900">{items.length}</span>{" "}
          of <span className="font-medium text-aff-green-900">{total}</span>{" "}
          products
        </p>
      )}
    </div>
  );
}