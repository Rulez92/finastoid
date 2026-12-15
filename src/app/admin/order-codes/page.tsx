import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import {
  listOrderCodes,
  listPartnerOptions,
  listVariantOptions,
} from "@/lib/admin/order-code-queries";
import { OrderCodeTable } from "@/components/admin/order-codes/order-code-table";

export const metadata: Metadata = {
  title: "Order Codes — Finasto™",
  robots: { index: false, follow: false },
};

export default async function AdminOrderCodesPage() {
  const [items, partners, variants] = await Promise.all([
    listOrderCodes(),
    listPartnerOptions(),
    listVariantOptions(),
  ]);

  // Codes a partner can still redeem: unused and not past the expiry date.
  const now = new Date().getTime();
  const activeCount = items.filter(
    (c) =>
      c.status === "active" &&
      (!c.expiresAt || new Date(c.expiresAt).getTime() > now),
  ).length;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Order Codes
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Single-use codes with a fixed pack and price for affiliates and
            associates. Create, share and track them here.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-aff-gold-600/40 bg-aff-gold-300/10 py-2 pl-4 pr-2">
          <div className="text-right">
            <p className="font-sans text-[11px] uppercase tracking-wide text-aff-gold-400/80">
              Active codes
            </p>
            <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-cream">
              {activeCount}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900">
            <Ticket className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </header>

      <OrderCodeTable items={items} partners={partners} variants={variants} />
    </div>
  );
}