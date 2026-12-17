import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getShippingSettings } from "@/lib/admin/shipping-settings";
import { ShippingSettingsForm } from "@/components/admin/settings/shipping-settings-form";

export const metadata: Metadata = {
  title: "Shipping settings — Finasto™",
  robots: { index: false, follow: false },
};

export default async function ShippingSettingsPage() {
  const settings = await getShippingSettings();

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6">
        <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 font-sans text-[13px] text-aff-muted"
      >
        <Link
          href="/admin/orders"
          className="transition-colors hover:text-aff-gold-600"
        >
          Orders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
        <span aria-current="page" className="font-medium text-aff-green-900">
          Shipping settings
        </span>
      </nav>
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight text-aff-gold-300 sm:text-[28px]">
          Shipping settings
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          Your return address and customs details. Every shipping label uses these.
        </p>
      </header>
      <ShippingSettingsForm initial={settings} />
    </div>
  );
}