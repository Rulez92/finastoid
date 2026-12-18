import { notFound } from "next/navigation";
import { getAffiliateById } from "@/lib/admin/affiliate-queries";
import { listActiveStockistOptions } from "@/lib/admin/stockist-queries";
import { getCurrencyContext } from "@/lib/rates";
import { AffiliateForm } from "@/components/admin/affiliates/affiliate-form";
import { AffiliateSalesPanel } from "@/components/admin/affiliates/affiliate-sales-panel";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const affiliate = UUID_RE.test(id) ? await getAffiliateById(id) : null;
  return {
    title: affiliate
      ? `Edit ${affiliate.name} — Finasto™`
      : "Edit Affiliate — Finasto™",
    robots: { index: false, follow: false },
  };
}
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditAffiliatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // A malformed id would make Postgres throw; treat it as not found.
  if (!UUID_RE.test(id)) notFound();

  const [affiliate, stockistOptions, { rates, currency }] = await Promise.all([
    getAffiliateById(id),
    listActiveStockistOptions(),
    getCurrencyContext(),
  ]);

  if (!affiliate) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          {affiliate.name}
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          {affiliate.email}
        </p>
      </header>

      <AffiliateForm
        mode="edit"
        affiliate={affiliate}
        stockistOptions={stockistOptions}
      />
{/* 
      <AffiliateSalesPanel
        affiliate={affiliate}
        rates={rates}
        currency={currency}
      /> */}
    </div>
  );
}
