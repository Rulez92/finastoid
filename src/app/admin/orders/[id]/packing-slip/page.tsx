import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOrderById } from "@/lib/admin/order-queries";
import { countryName } from "@/lib/admin/country-name";
import { getShippingSettings } from "@/lib/admin/shipping-settings";
import { PrintLabelButton } from "@/components/admin/orders/print-label-button";
import { PriceToggle } from "@/components/admin/orders/price-toggle";

export const metadata: Metadata = {
  title: "Packing slip — Finasto™",
  robots: { index: false, follow: false },
};

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const money = (n: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "IDR" ? 0 : 2,
  }).format(n);

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-aff-gold-600">
        {label}
      </p>
      <div className="mt-1 break-words text-[14px] leading-snug">{children}</div>
    </div>
  );
}

export default async function PackingSlipPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ prices?: string }>;
}) {
  const { id } = await params;
  const { prices } = await searchParams;
  const showPrices = prices === "1";

  const order = await getOrderById(id); // admin only
  if (!order) notFound();

  const s = await getShippingSettings();

  const base = `/admin/orders/${order.id}/packing-slip`;
  const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const itemsSubtotalUsd = order.items.reduce((sum, i) => sum + i.totalUsd, 0);

  // A discount can only be worked out when the order was paid in USD,
  // because the item lines are stored in USD.
  const discountUsd =
    order.currency === "USD"
      ? Math.max(0, itemsSubtotalUsd - order.totalOriginal)
      : 0;

  return (
    <div className="mx-auto flex w-full max-w-[794px] flex-col gap-4">
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          html, body { background: #fff !important; }
          body * { visibility: hidden; }
          .print-slip, .print-slip * { visibility: visible; }
          .print-slip {
            position: absolute; left: 0; top: 0; width: 210mm;
            border: 0; border-radius: 0; box-shadow: none;
          }
          .print-slip, .print-slip * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print-slip tr { break-inside: avoid; }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/admin/orders/${order.id}`}
          className="inline-flex items-center gap-2 font-sans text-[14px] text-aff-muted transition-colors hover:text-aff-gold-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to order
        </Link>

        <PriceToggle base={base} showPrices={showPrices}>
          <PrintLabelButton />
        </PriceToggle>
      </div>
      <p className="font-sans text-[12px] text-aff-muted print:hidden">
        Choose whether prices appear, then use <strong>Print / Save as PDF</strong>{" "}
        to print or download.
      </p>

      <section className="print-slip overflow-hidden rounded-2xl border border-aff-border bg-white font-sans text-aff-green-900 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.25)]">
        {/* Brand band */}
        <div className="flex items-center justify-between gap-4 border-b-[3px] border-aff-gold-600 bg-aff-green-900 px-8 py-5">
          <Image
            src="/brand/finasto-logo-dark.png"
            alt="Finasto"
            width={130}
            height={98}
            priority
            className="h-16 w-auto"
          />
          <div className="text-right">
            <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-aff-gold-300">
              Packing slip
            </p>
            <p className="mt-1 text-[13px] text-cream">
              {dateFmt.format(new Date(order.createdAt))}
            </p>
          </div>
        </div>

        {/* Order summary */}
        <div className="grid grid-cols-1 gap-5 border-b border-aff-border bg-aff-ivory px-8 py-5 sm:grid-cols-[1.6fr_1fr_1fr]">
          <Field label="Order number">
            <span className="block !overflow-visible !text-clip whitespace-nowrap text-[17px] font-bold tabular-nums">
              {order.trackingCode}
            </span>
          </Field>
          <Field label="Order date">{dateFmt.format(new Date(order.createdAt))}</Field>
          <Field label="Total items">
            <span className="font-semibold tabular-nums">{totalUnits}</span>
          </Field>
        </div>

        {/* Customer + shipping */}
        <div className="px-8 py-6">
          <p className="mb-4 text-[12px] font-bold uppercase tracking-[0.2em] text-aff-green-900">
            Ship to
          </p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
            <Field label="Customer name">
              <span className="font-bold">{order.customerName}</span>
            </Field>
            <Field label="Email">{order.customerEmail}</Field>
            <Field label="Phone number">
              <span className="tabular-nums">{order.customerPhone || "—"}</span>
            </Field>

            <Field label="Street address">{order.shippingLine1 || "—"}</Field>
            <Field label="Apartment / suite">{order.shippingLine2 || "—"}</Field>
            <Field label="City">{order.shippingCity || "—"}</Field>

            <Field label="Country">
              <span className="font-bold uppercase">
                {countryName(order.shippingCountry) || "—"}
              </span>
            </Field>
            <Field label="State / province">{order.shippingState || "—"}</Field>
            <Field label="Postal code">
              <span className="tabular-nums">{order.shippingPostalCode || "—"}</span>
            </Field>
          </div>
        </div>

        {/* Items table */}
        <div className="px-8 pb-6">
          <table className="w-full table-auto border-collapse text-[14px]">
            <thead>
              <tr className="border-y-2 border-aff-green-900 bg-aff-ivory text-left text-[11px] uppercase tracking-[0.12em] text-aff-green-900">
                <th className="w-10 px-2 py-2.5">No.</th>
                <th className="px-2 py-2.5">Product</th>
                <th className="px-2 py-2.5">Variant</th>
                <th className="w-14 px-2 py-2.5 text-center">Qty</th>
                {showPrices && (
                  <th className="px-2 py-2.5 text-right">Unit price (USD)</th>
                )}
                {showPrices && (
                  <th className="px-2 py-2.5 text-right">Amount (USD)</th>
                )}
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={item.id} className="border-b border-aff-border align-top">
                  <td className="px-2 py-2.5 tabular-nums text-aff-muted">
                    {index + 1}
                  </td>
                  <td className="px-2 py-2.5 font-medium">{item.productName}</td>
                  <td className="px-2 py-2.5 text-aff-muted">
                    {item.variantName || "—"}
                  </td>
                  <td className="px-2 py-2.5 text-center font-bold tabular-nums">
                    {item.quantity}
                  </td>
                  {showPrices && (
                    <td className="px-2 py-2.5 text-right tabular-nums">
                      {money(item.totalUsd / item.quantity, "USD")}
                    </td>
                  )}
                  {showPrices && (
                    <td className="px-2 py-2.5 text-right font-medium tabular-nums">
                      {money(item.totalUsd, "USD")}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {showPrices && (
            <div className="mt-4 ml-auto w-full max-w-[320px] text-[14px]">
              <div className="flex items-center justify-between py-1">
                <span className="text-aff-muted">Items subtotal (USD)</span>
                <span className="tabular-nums">{money(itemsSubtotalUsd, "USD")}</span>
              </div>
              {discountUsd > 0.005 && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-aff-muted">Discount</span>
                  <span className="tabular-nums">− {money(discountUsd, "USD")}</span>
                </div>
              )}
              <div className="mt-1 flex items-center justify-between border-t-2 border-aff-green-900 pt-2">
                <span className="font-semibold">
                  Total paid ({order.currency})
                </span>
                <span className="text-[18px] font-bold tabular-nums">
                  {money(order.totalOriginal, order.currency)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Thank you + support */}
        <div className="border-t border-aff-border bg-aff-ivory px-8 py-6 text-center">
          <p className="font-display text-[20px] font-semibold">
            Thank you for choosing Finasto™
          </p>
          <p className="mx-auto mt-1 max-w-[460px] text-[13px] leading-relaxed text-aff-muted">
            Questions about your order?
            {s.email ? ` Contact us at ${s.email}` : ""}
            {s.phone ? ` or ${s.phone}` : ""} and quote order{" "}
            {order.trackingCode}.
          </p>
        </div>
      </section>
    </div>
  );
}