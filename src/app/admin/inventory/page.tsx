// import type { Metadata } from "next";
// import { listInventory } from "@/lib/admin/inventory-queries";
// import { InventoryFilters } from "@/components/admin/inventory/inventory-filters";
// import { InventoryTable } from "@/components/admin/inventory/inventory-table";

// export const metadata: Metadata = {
//   title: "Inventory — Finasto Admin",
//   robots: { index: false, follow: false },
// };

// export default async function AdminInventoryPage({
//   searchParams,
// }: {
//   searchParams: Promise<{ q?: string; low?: string; page?: string }>;
// }) {
//   const params = await searchParams;
//   const search = params.q ?? "";
//   const lowStockOnly = params.low === "1";
//   const page = Math.max(1, Number(params.page) || 1);

//   const { items, total, pageSize } = await listInventory({
//     search,
//     lowStockOnly,
//     page,
//   });

//   return (
//     <div className="flex flex-col gap-6">
//       <div>
//         <h1 className="font-display text-[28px] leading-tight text-espresso">
//           Inventory
//         </h1>
//         <p className="mt-1 font-sans text-[14px] text-warm-gray">
//           Stock on hand across every product variant. Restock directly here — no
//           need to open each product individually.
//         </p>
//       </div>

//       <InventoryFilters
//         search={search}
//         lowStockOnly={lowStockOnly}
//         resultCount={total}
//       />
//       <InventoryTable items={items} page={page} pageSize={pageSize} />

//       {total > pageSize && (
//         <p className="text-center font-sans text-[13px] text-warm-gray">
//           Showing {items.length} of {total} variants
//         </p>
//       )}
//     </div>
//   );
// }
import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import { listInventory } from "@/lib/admin/inventory-queries";
import { InventoryFilters } from "@/components/admin/inventory/inventory-filters";
import { InventoryTable } from "@/components/admin/inventory/inventory-table";

export const metadata: Metadata = {
  title: "Inventory — Finasto Admin",
  robots: { index: false, follow: false },
};

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; low?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const lowStockOnly = params.low === "1";
  const page = Math.max(1, Number(params.page) || 1);

  const { items, total, pageSize } = await listInventory({
    search,
    lowStockOnly,
    page,
  });

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Inventory
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Stock on hand across every product variant. Restock directly here —
            no need to open each product individually.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-aff-gold-600/40 bg-aff-gold-300/10 py-2 pl-4 pr-2">
          <div className="text-right">
            <p className="font-sans text-[11px] uppercase tracking-wide text-aff-gold-400/80">
              Total variants
            </p>
            <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900">
            <Boxes className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <InventoryFilters
        search={search}
        lowStockOnly={lowStockOnly}
        resultCount={total}
      />
      <InventoryTable items={items} page={page} pageSize={pageSize} />

      {total > pageSize && (
        <p className="text-center font-sans text-[13px] text-aff-muted">
          Showing {items.length} of {total} variants
        </p>
      )}
    </div>
  );
}