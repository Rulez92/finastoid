import type { Metadata } from "next";
import { StockistForm } from "@/components/admin/stockists/stockist-form";
import {
  getStockistFieldSuggestions,
  listTierOptions,
  listMasterOptions,
} from "@/lib/admin/stockist-queries";
export const metadata: Metadata = {
  title: "Add Associate — Finasto™",
  robots: { index: false, follow: false },
};

export default async function NewStockistPage() {
  const [suggestions, tiers, masters] = await Promise.all([
    getStockistFieldSuggestions(),
    listTierOptions(),
    listMasterOptions(),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Add Associate
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          They'll receive an invite email to set their password and access their
          dashboard.
        </p>
      </header>
      <StockistForm
        mode="create"
        stockist={null}
        suggestions={suggestions}
        tiers={tiers}
        masters={masters}
      />
    </div>
  );
}
