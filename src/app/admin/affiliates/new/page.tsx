import { listActiveStockistOptions } from "@/lib/admin/stockist-queries";
import { AffiliateForm } from "@/components/admin/affiliates/affiliate-form";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Add Affiliate — Finasto™",
  robots: { index: false, follow: false },
};
export default async function NewAffiliatePage() {
  const stockistOptions = await listActiveStockistOptions();

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Add Affiliate
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          Enter a name and email. The affiliate completes the rest from their
          own dashboard.
        </p>
      </header>

      <AffiliateForm
        mode="create"
        affiliate={null}
        stockistOptions={stockistOptions}
      />
    </div>
  );
}
