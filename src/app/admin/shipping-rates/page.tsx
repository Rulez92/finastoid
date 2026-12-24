import type { Metadata } from "next";
import { Truck } from "lucide-react";
import { listShippingRates } from "@/lib/admin/shipping-rate-queries";
import { ShippingRatesTable } from "@/components/admin/shipping/shipping-rates-table";

// Admin Shipping rates page: a delivery price (or free delivery) per country.
// Server component: it loads the rates and hands plain data to the client table.

export const metadata: Metadata = {
  title: "Shipping rates — Finasto™",
  robots: { index: false, follow: false },
};

export default async function ShippingRatesPage() {
  const rates = await listShippingRates();
  const activeCount = rates.filter((r) => r.active).length;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-semibold leading-tight text-aff-gold-300">
            Shipping rates
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Set the delivery price for each country, or make delivery free.
            Changes apply to new orders only.
          </p>
        </div>

        {/* Active rates (left of the icon) + icon (right) */}
        <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 px-4 py-2.5 sm:w-auto sm:justify-start">
          <div className="sm:text-right">
            <p className="font-sans text-[12px] text-[#e6c399]/80">
              Active rates
            </p>
            <p className="font-display text-[22px] font-semibold leading-none tabular-nums text-cream">
              {activeCount}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900 ring-1 ring-inset ring-aff-gold-600/40">
            <Truck className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      {activeCount === 0 && (
        <p
          role="status"
          className="rounded-2xl border border-aff-gold-600/40 bg-aff-ivory px-4 py-3 font-sans text-[13px] leading-relaxed text-aff-green-900"
        >
          No active rates yet. Add your delivery countries before shipping goes
          live at checkout.
        </p>
      )}

      <ShippingRatesTable rates={rates} />
    </div>
  );
}