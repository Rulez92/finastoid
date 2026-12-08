import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getStockistById,
  getStockistFieldSuggestions,
  listTierOptions,
} from "@/lib/admin/stockist-queries";
import { StockistForm } from "@/components/admin/stockists/stockist-form";
import { AssignedAffiliatesPanel } from "@/components/admin/stockists/assigned-affiliates-panel";
import { getCurrencyContext } from "@/lib/rates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const stockist = await getStockistById(id);
  return {
    title: stockist
      ? `Edit ${stockist.name} — Finasto Admin`
      : "Edit Associate — Finasto Admin",
    robots: { index: false, follow: false },
  };
}
export default async function EditStockistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [stockist, { rates, currency }, suggestions, tiers] = await Promise.all([
    getStockistById(id),
    getCurrencyContext(),
    getStockistFieldSuggestions(),
    listTierOptions(), // see note below
  ]);

  if (!stockist) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Edit Associate
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          {stockist.name} · Last updated{" "}
          {new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(new Date(stockist.updatedAt))}
        </p>
      </header>

      <AssignedAffiliatesPanel
        stockist={stockist}
        rates={rates}
        currency={currency}
      />
      <StockistForm
        mode="edit"
        stockist={stockist}
        suggestions={suggestions}
        tiers={tiers}
      />
    </div>
  );
}
