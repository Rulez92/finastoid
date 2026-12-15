"use client";

// The partner's own order codes (affiliate and associate pages share this).
// Each card shows the locked pack, quantity and fixed price. "Use code" opens
// checkout with the code prefilled. Colours come from the aff-* tokens in
// globals.css. The server (redeem_order_code) re-checks everything, so these
// buttons are convenience only.

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Copy, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  MyOrderCode,
  MyOrderCodeStatus,
} from "@/lib/partner/order-code-queries";

const STATUS: Record<MyOrderCodeStatus, { label: string; className: string }> =
  {
    active: {
      label: "Ready to use",
      className: "bg-emerald-100 text-emerald-800",
    },
    reserved: {
      label: "Order placed, awaiting payment",
      className: "bg-amber-100 text-amber-800",
    },
    used: { label: "Used", className: "bg-aff-green-900/10 text-aff-green-900" },
    cancelled: {
      label: "Cancelled",
      className: "bg-neutral-200 text-neutral-600",
    },
    expired: { label: "Expired", className: "bg-red-100 text-red-700" },
  };

const formatUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const formatIdr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const subscribe = () => () => {};

export function OrderCodeList({ items }: { items: MyOrderCode[] }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dates depend on the viewer's time zone, so show them in the browser only.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const formatDate = (value: string) =>
    isClient
      ? new Date(value).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "…";

  async function copyCode(item: MyOrderCode) {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((id) => (id === item.id ? null : id)), 1800);
    } catch {
      // Clipboard can be blocked. The code stays visible to copy by hand.
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-aff-gold-600/30 bg-white px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-aff-gold-300/30 text-aff-green-900">
          <Ticket className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="font-display text-[18px] font-semibold text-aff-green-900">
          No order codes yet
        </p>
        <p className="max-w-sm font-sans text-[14px] text-aff-muted">
          When Finasto assigns you a code, it will appear here, ready to use at
          checkout.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {items.map((item) => {
        const status = STATUS[item.status];
        return (
          <li
            key={item.id}
            className="flex min-w-0 flex-col gap-4 rounded-2xl border border-aff-gold-600/30 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(10,33,12,0.35)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full px-3 py-1 font-sans text-[12px] font-semibold",
                  status.className,
                )}
              >
                {status.label}
              </span>
              {item.orderNumber && (
                <span className="break-all font-sans text-[12px] text-aff-muted">
                  Order {item.orderNumber}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-aff-green-900/5 px-3 py-2">
              <span className="min-w-0 flex-1 break-all font-mono text-[15px] font-semibold tracking-wide text-aff-green-900">
                {item.code}
              </span>
              <button
                type="button"
                onClick={() => copyCode(item)}
                aria-label={`Copy code ${item.code}`}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-aff-green-900 transition-colors hover:bg-aff-gold-300/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600"
              >
                {copiedId === item.id ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="min-w-0">
              <p className="font-display text-[18px] font-semibold leading-snug text-aff-green-900">
                {item.productName}
              </p>
              <p className="font-sans text-[13px] text-aff-muted">
                {item.variantName} · Quantity {item.quantity}
              </p>
            </div>

            <div>
              <p className="font-display text-[24px] font-semibold leading-tight tabular-nums text-aff-green-900">
                {formatUsd(item.priceUsd)}
              </p>
              <p className="font-sans text-[13px] tabular-nums text-aff-muted">
                {formatIdr(item.priceIdr)} · total, fixed price
              </p>
            </div>

            <p className="font-sans text-[12px] text-aff-muted">
              {item.expiresAt
                ? `Use before ${formatDate(item.expiresAt)}`
                : "No expiry date"}
            </p>

            {item.status === "active" && (
              <Link
                href={`/checkout?code=${encodeURIComponent(item.code)}`}
                className="mt-auto inline-flex min-h-11 items-center justify-center rounded-xl bg-aff-green-900 px-5 py-2.5 font-sans text-[14px] font-semibold text-aff-gold-300 transition-colors hover:bg-aff-green-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600"
              >
                Get Discount to Use this Code
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}