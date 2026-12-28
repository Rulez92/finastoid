import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getOrderById } from "@/lib/admin/order-queries";
import { getShippingSettings } from "@/lib/admin/shipping-settings";
import { countryName } from "@/lib/admin/country-name";
import { PrintLabelButton } from "@/components/admin/orders/print-label-button";
import { OrderBarcode } from "@/components/admin/orders/order-barcode";

export const metadata: Metadata = {
  title: "Shipping label — Finasto™",
  robots: { index: false, follow: false },
};

// DAP = the receiver pays import duties. Change to "DDP" if you pay them.
const INCOTERM = "DAP";
const MAX_CUSTOMS_LINES = 3;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[7px] font-bold uppercase leading-none tracking-[0.16em] text-aff-gold-600">
      {children}
    </p>
  );
}

export default async function ShippingLabelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id); // admin only
  if (!order || !order.shippingLine1) notFound();

  const s = await getShippingSettings();
  const supabase = await createClient();

  const { data: lineRows } = await supabase
    .from("order_items")
    .select("variant_id, quantity")
    .eq("order_id", order.id);

  const variantIds = (lineRows ?? [])
    .map((r) => r.variant_id)
    .filter((v): v is string => !!v);

  const { data: variantRows } = variantIds.length
    ? await supabase
        .from("product_variants")
        .select("id, weight_grams")
        .in("id", variantIds)
    : { data: [] as { id: string; weight_grams: number | null }[] };

  const weightById = new Map(
    (variantRows ?? []).map((v) => [v.id, v.weight_grams]),
  );

  let totalGrams = 0;
  let estimated = false;
  for (const r of lineRows ?? []) {
    const w = r.variant_id ? weightById.get(r.variant_id) ?? null : null;
    if (w == null) estimated = true;
    totalGrams += (w ?? s.defaultItemWeightGrams) * r.quantity;
  }
  const weightKg = (totalGrams / 1000).toFixed(2);

  const destCode = (order.shippingCountry ?? "").toUpperCase();
  const international = !!destCode && destCode !== s.countryCode;
  const senderMissing = !s.line1 || !s.city || !s.phone;

  const fromCityLine = [s.city, s.state, s.postalCode]
    .filter(Boolean)
    .join(", ");
  const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);

  const itemsSum = order.items.reduce((sum, i) => sum + i.totalUsd, 0);
  const ratio = itemsSum > 0 ? order.totalUsd / itemsSum : 1;
  const customsLines = order.items.slice(0, MAX_CUSTOMS_LINES);
  const hiddenLines = order.items.length - customsLines.length;

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col gap-4">
      <style>{`
        @page { size: 102mm 152mm; margin: 0; }
        @media print {
          html, body { background: #fff !important; }
          body * { visibility: hidden; }
          .print-label, .print-label * { visibility: visible; }
          .print-label {
            position: fixed; inset: 0;
            width: 102mm; height: 152mm;
            margin: 0; box-shadow: none; overflow: hidden;
          }
          .print-label, .print-label * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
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
        <PrintLabelButton />
      </div>

      {senderMissing && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-aff-gold-600 bg-aff-ivory px-4 py-3 font-sans text-[13px] text-aff-green-900 print:hidden"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-aff-gold-600"
            aria-hidden="true"
          />
          <p>
            Your return address is incomplete.{" "}
            <Link
              href="/admin/settings/shipping"
              className="font-semibold underline"
            >
              Fill it in shipping settings
            </Link>{" "}
            before printing.
          </p>
        </div>
      )}

      <p className="font-sans text-[12px] leading-relaxed text-aff-muted print:hidden">
        Tip: choose paper <strong>4 × 6 in (102 × 152 mm)</strong>, margins{" "}
        <strong>None</strong>, scale <strong>100%</strong>, and turn on{" "}
        <strong>Background graphics</strong> so the colors print.
      </p>

      <section
        aria-label={`Shipping label for order ${order.trackingCode}`}
        className="print-label flex h-[152mm] w-[102mm] max-w-full flex-col overflow-hidden rounded-2xl border border-aff-green-900 bg-white font-sans text-aff-green-900 shadow-[0_12px_32px_-14px_rgba(10,33,12,0.45)] print:rounded-none"
      >
        {/* Brand header */}
        <div className="flex items-center justify-between gap-2 border-b-[3px] border-aff-gold-600 bg-aff-green-900 px-3 py-1.5">
          <Image
            src="/brand/finasto-logo-dark.png"
            alt="Finasto"
            width={130}
            height={98}
            priority
            className="h-10 w-auto"
          />
          <div className="text-right text-[8px] leading-tight text-cream">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-aff-gold-300">
              Shipping label
            </p>
            <p className="mt-0.5">{dateFmt.format(new Date())}</p>
            <p>
              {totalUnits} {totalUnits === 1 ? "item" : "items"} · {weightKg} kg
              {estimated ? " (est.)" : ""}
            </p>
          </div>
        </div>

        {/* From strip */}
        <div className="border-b border-aff-green-900/25 bg-aff-ivory px-3 py-1 text-[8px] leading-tight">
          <Tag>From Finasto™</Tag>
          <p className="mt-0.5">
            <span className="font-bold">{s.senderName}</span> · {s.line1}
            {fromCityLine ? `, ${fromCityLine}` : ""} ·{" "}
            <span className="uppercase">{countryName(s.countryCode)}</span>
            {s.phone ? ` · Tel ${s.phone}` : ""}
          </p>
        </div>

        {/* Ship to + destination code */}
        <div className="flex border-b-2 border-aff-green-900">
          <div className="flex min-w-0 flex-1 flex-col gap-1 border-l-[5px] border-aff-gold-600 px-2.5 py-1.5">
            <p className="inline-block self-start rounded-sm bg-aff-green-900 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-aff-gold-300">
              Ship to
            </p>

            <div>
              <Tag>Recipient name</Tag>
              <p className="break-words text-[17px] font-black leading-tight text-black">
                {order.customerName}
              </p>
            </div>

            <div>
              <Tag>Street address</Tag>
              <div className="break-words text-[11px] leading-snug text-black">
                <p>{order.shippingLine1}</p>
                {order.shippingLine2 && <p>{order.shippingLine2}</p>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="min-w-0">
                <Tag>City</Tag>
                <p className="break-words text-[11px] font-bold text-black">
                  {order.shippingCity || "—"}
                </p>
              </div>
              <div className="min-w-0">
                <Tag>State / province</Tag>
                <p className="break-words text-[11px] font-bold text-black">
                  {order.shippingState || "—"}
                </p>
              </div>
              <div className="min-w-0">
                <Tag>Postal code</Tag>
                <p className="break-words text-[13px] font-black tabular-nums text-black">
                  {order.shippingPostalCode || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex w-[24mm] shrink-0 flex-col items-center justify-center bg-aff-green-900 px-1 text-center">
            <p className="text-[7px] font-bold uppercase tracking-[0.16em] text-aff-gold-300">
              Dest.
            </p>
            <p className="text-[34px] font-black leading-none tracking-wide text-aff-gold-300">
              {destCode || "—"}
            </p>
            {international && (
              <p className="mt-1 rounded-sm border border-aff-gold-300 px-1 text-[7px] font-bold uppercase tracking-wider text-aff-gold-300">
                Intl
              </p>
            )}
          </div>
        </div>

        {/* Country + contact */}
        <div className="grid grid-cols-[1fr_auto] items-stretch border-b-2 border-aff-green-900">
          <div className="min-w-0 px-2.5 py-1">
            <Tag>Destination country</Tag>
            <p className="break-words text-[17px] font-black uppercase leading-tight tracking-wide">
              {countryName(order.shippingCountry) || "—"}
            </p>
          </div>
          <div className="min-w-0 max-w-[48mm] border-l-2 border-aff-green-900 bg-aff-ivory px-2 py-1 text-[8px] leading-tight">
            <Tag>Recipient contact</Tag>
            <p className="mt-0.5 break-words font-bold tabular-nums text-black">
              Tel: {order.customerPhone || "—"}
            </p>
            <p className="break-all text-black">{order.customerEmail}</p>
          </div>
        </div>

        {/* Customs declaration (international only) */}
        {international && (
          <div className="border-b-2 border-aff-green-900 bg-aff-ivory px-2.5 py-1 text-[8px] leading-tight">
            <div className="flex items-center justify-between gap-2">
              <Tag>Customs declaration (CN22 / CN23)</Tag>
              <p className="font-bold">
                ☒ Merchandise ☐ Gift ☐ Sample ☐ Documents
              </p>
            </div>

            <table className="mt-0.5 w-full border-collapse text-left text-black">
              <thead>
                <tr className="bg-aff-green-900 text-[7px] uppercase text-aff-gold-300">
                  <th className="px-1 py-0.5">Description of contents</th>
                  <th className="w-8 py-0.5 text-center">Qty</th>
                  <th className="w-14 px-1 py-0.5 text-right">Value (USD)</th>
                </tr>
              </thead>
              <tbody>
                {customsLines.map((item) => (
                  <tr key={item.id} className="border-b border-aff-green-900/25">
                    <td className="px-1 py-px">
                      {item.productName}
                      {item.variantName ? ` (${item.variantName})` : ""}
                    </td>
                    <td className="py-px text-center tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="px-1 py-px text-right tabular-nums">
                      {(item.totalUsd * ratio).toFixed(2)}
                    </td>
                  </tr>
                ))}
                {hiddenLines > 0 && (
                  <tr>
                    <td colSpan={3} className="px-1 py-px italic">
                      + {hiddenLines} more item{hiddenLines > 1 ? "s" : ""}{" "}
                      (see invoice)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="mt-0.5 grid grid-cols-2 gap-x-2 text-black">
              <p>
                <span className="font-bold">Total weight:</span> {weightKg} kg
              </p>
              <p>
                <span className="font-bold">Total value:</span> USD{" "}
                {order.totalUsd.toFixed(2)}
              </p>
              <p>
                <span className="font-bold">Origin:</span>{" "}
                {countryName(s.countryCode)}
              </p>
              <p>
                <span className="font-bold">Incoterm:</span> {INCOTERM}
              </p>
              {s.hsCode && (
                <p className="col-span-2">
                  <span className="font-bold">HS tariff no.:</span> {s.hsCode}
                </p>
              )}
            </div>

            <p className="mt-0.5 text-[6.5px] leading-tight text-black/80">
              I certify that the particulars given in this declaration are
              correct and that this item does not contain any dangerous
              article prohibited by law or postal regulations.
            </p>
            <p className="mt-1 text-[8px] text-black">
              <span className="font-bold">Signature:</span> ________________{" "}
              <span className="font-bold">Date:</span>{" "}
              {dateFmt.format(new Date())}
            </p>
          </div>
        )}

        {/* Barcode (always black on white for scanners) */}
        <div className="mt-auto flex flex-col items-center gap-0.5 border-t-[3px] border-aff-gold-600 bg-white px-2.5 py-1.5">
          <OrderBarcode value={order.trackingCode} />
          <p className="text-[11px] font-bold tabular-nums tracking-widest text-black">
            {order.trackingCode}
          </p>
          {/* <p className="self-start text-[8px] text-black">
            <span className="font-bold">Courier tracking no:</span>{" "}
            ______________________
          </p> */}
        </div>
      </section>
    </div>
  );
}