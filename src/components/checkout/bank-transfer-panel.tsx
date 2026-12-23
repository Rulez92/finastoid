"use client";

// src/components/checkout/bank-transfer-panel.tsx
//
// Step 5 of the build: checkout step 3, shown after the order is saved.
// Amount to pay, tracking code, bank details, and a WhatsApp button for the
// payment slip. Used for guests, affiliates and associates alike.
//
// BankAccountList is exported on its own so the track-order page can show the
// same details while payment is still pending (this screen disappears on
// refresh).

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  MessageCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  accountsFor,
  buildWhatsappLink,
  type BankAccount,
} from "@/lib/checkout/bank-accounts";
const SUPPORT_EMAIL = "support@finasto.id";
function buildGmailLink(trackingCode: string, amountText: string) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: SUPPORT_EMAIL,
    su: `Payment slip for order ${trackingCode}`,
    body: [
      "Hello Finasto™ Team,",
      "",
      "I have completed my bank transfer. My payment slip is attached.",
      "",
      `Tracking code: ${trackingCode}`,
      `Amount: ${amountText}`,
      "",
      "Thank you.",
    ].join("\n"),
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

function buildSupportMailto(trackingCode: string, amountText: string) {
  const subject = `Payment slip for order ${trackingCode}`;
  const body = [
    "Hello Finasto™ Team,",
    "",
    "I have completed my bank transfer. My payment slip is attached.",
    "",
    `Tracking code: ${trackingCode}`,
    `Amount: ${amountText}`,
    "",
    "Thank you.",
  ].join("\r\n");

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const CARD =
  "rounded-3xl border border-border bg-cream-soft shadow-[0_1px_2px_rgba(60,40,25,0.04),0_18px_40px_-18px_rgba(60,40,25,0.18)]";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked. The value stays visible to copy by hand.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-espresso/70 ring-1 ring-border transition-colors hover:text-copper"
    >
      {copied ? (
        <Check className="h-4 w-4 text-green" strokeWidth={2} aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      )}
    </button>
  );
}

function AccountCard({
  account,
  primary,
}: {
  account: BankAccount;
  primary: boolean;
}) {
  const rows = [
    { label: "Bank", value: account.bankName },
    { label: "Account name", value: account.accountName },
    { label: "Account number", value: account.accountNumber },
    ...account.extras,
  ];

  return (
    <div
      className={[
        "rounded-2xl border  p-4 sm:p-5",
        primary ? "border-green bg-pattern ring-1 ring-green/30" : "border-border",
      ].join(" ")}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 ">
        <p className="font-sans text-[13px] font-semibold text-espresso">
          {account.country} · {account.currency}
        </p>
        {primary && (
          <span className="rounded-full bg-green-bg px-2.5 py-0.5 font-sans text-[11px] font-semibold text-green">
            Matches your order
          </span>
        )}
      </div>

      <dl className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3 ">
            <div className="min-w-0 flex-1">
              <dt className="font-sans text-[11px] uppercase tracking-[0.14em] text-warm-gray">
                {row.label}
              </dt>
              <dd className="break-all font-sans text-[14px] font-medium text-copper">
                {row.value}
              </dd>
            </div>
            <CopyButton value={row.value} label={row.label} />
          </div>
        ))}
      </dl>
    </div>
  );
}

export function BankAccountList({ currency }: { currency: "USD" | "IDR" }) {
  return (
    <div className="flex flex-col gap-3 ">
      {accountsFor(currency).map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          primary={account.currency === currency}
        />
      ))}
    </div>
  );
}

type Props = {
  trackingCode: string;
  email: string;
  orderCurrency: "USD" | "IDR";
  amount: number;
};

export function BankTransferPanel({
  trackingCode,
  email,
  orderCurrency,
  amount,
}: Props) {
  const amountText = formatPrice(amount, orderCurrency);

  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="h-1.5 w-full bg-gradient-to-r from-green via-copper to-espresso" />

      <div className="p-5 sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-bg text-green ring-8 ring-green-bg/50">
            <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className="mt-4 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-copper">
            Order received
          </p>
          <h2 className="mt-1 font-display text-[26px] leading-tight text-espresso sm:text-[30px]">
            Thank you for choosing Finasto™
          </h2>
         <p className="mx-auto mt-3 max-w-[480px] font-sans text-[14px] leading-relaxed text-warm-gray">
  Your order has been placed. Please transfer the total amount using the bank
  details below, then email us your payment slip. Once we verify your payment,
  we will send your order confirmation to{" "}
  <span className="font-medium text-espresso">{email}</span>.
</p>
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-sans text-[12px] text-espresso/80 ring-1 ring-border">
            <ShieldCheck className="h-4 w-4 text-green" aria-hidden="true" />
            Keep your tracking code safe to follow your order anytime
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-gradient-to-br from-green-deep to-green px-4 py-4 text-center shadow-[0_10px_24px_-12px_rgba(16,38,15,0.5)]">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/70">
              Amount to pay
            </p>
            <p className="mt-1 font-display text-[28px] leading-tight text-cream">
              {amountText}
            </p>
          </div>

          <div className="rounded-2xl border border-dashed border-border-strong bg-white px-4 py-4 text-center">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-copper">
              Tracking code
            </p>
            <div className="mt-1 flex items-center justify-center gap-2">
              <span className="break-all font-sans text-[18px] font-semibold tracking-wide text-espresso">
                {trackingCode}
              </span>
              <CopyButton value={trackingCode} label="tracking code" />
            </div>
          </div>
        </div>

        <h3 className="mt-8 flex items-center gap-2 font-display text-[18px] text-espresso">
          <Landmark className="h-5 w-5 text-copper" strokeWidth={1.7} aria-hidden="true" />
          Bank details
        </h3>
        <p className="mb-3 mt-1 font-sans text-[13px] leading-relaxed text-warm-gray">
          Transfer the exact amount and write your tracking code in the payment
          reference.
        </p>
        <BankAccountList currency={orderCurrency} />
        <h3 className="mt-8 font-display text-[18px] text-espresso">
  How to complete your payment
</h3>
<ol className="mt-3 flex flex-col gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-border sm:p-5">
  {[
    "Transfer the exact amount to the bank account above.",
    "Take a screenshot or photo of your payment slip.",
    "Email the slip to our support team using the button below.",
    "We verify your payment, confirm your order and prepare it for dispatch.",
  ].map((text, i) => (
    <li key={text} className="flex items-start gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green font-sans text-[12px] font-semibold text-white">
        {i + 1}
      </span>
      <span className="font-sans text-[13px] leading-relaxed text-espresso/85">
        {text}
      </span>
    </li>
  ))}
</ol>

{/* Computers: open Gmail in a new tab */}
<a
  href={buildGmailLink(trackingCode, amountText)}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-6 hidden h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-green-deep to-green font-sans text-[15px] font-medium !text-white shadow-[0_10px_24px_-10px_rgba(16,38,15,0.45)] transition-all hover:from-espresso hover:to-espresso active:scale-[0.99] sm:inline-flex"
>
  <Mail className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
  Send Payment Slip with Gmail
</a>

{/* Phones: open the email app */}
<a
  href={buildSupportMailto(trackingCode, amountText)}
  className="mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-green-deep to-green font-sans text-[15px] font-medium !text-white active:scale-[0.99] sm:hidden"
>
  <Mail className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
  Email your Payment Slip
</a>

{/* Computers without Gmail */}
<a
  href={buildSupportMailto(trackingCode, amountText)}
  className="mt-3 hidden text-center font-sans text-[13px] text-espresso/70 underline underline-offset-4 hover:text-copper sm:block"
>
  Use another email app
</a>
<p className="mt-2 text-center font-sans text-[12px] text-warm-gray">
  Please attach your payment slip before sending.
</p>

<div className="mt-3 flex items-center justify-center gap-2 font-sans text-[13px] text-espresso">
  <span className="break-all">{SUPPORT_EMAIL}</span>
  <CopyButton value={SUPPORT_EMAIL} label="support email" />
</div>

        {/* <h3 className="mt-8 font-display text-[18px] text-espresso">
          How to complete your payment
        </h3>
        <ol className="mt-3 flex flex-col gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-border">
          {[
            "Transfer the exact amount to the bank account above.",
            "Take a screenshot or photo of your payment slip.",
            "Tap the button below and attach the slip in WhatsApp.",
            "We check our bank statement, confirm your payment and prepare your order.",
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-espresso font-sans text-[12px] font-semibold text-cream">
                {i + 1}
              </span>
              <span className="font-sans text-[13px] leading-relaxed text-espresso/85">
                {text}
              </span>
            </li>
          ))}
        </ol>

        <a
          href={buildWhatsappLink(trackingCode, amountText)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-green font-sans text-[15px] font-medium text-cream shadow-[0_10px_24px_-10px_rgba(0,0,0,0.35)] transition-all hover:bg-green active:scale-[0.99]"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          Share payment slip on WhatsApp
        </a>
        <p className="mt-2 text-center font-sans text-[12px] text-warm-gray">
          WhatsApp opens with your order number typed in. Attach the slip
          yourself before sending.
        </p> */}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`/track-order?code=${encodeURIComponent(trackingCode)}&email=${encodeURIComponent(email)}`}
            className="inline-flex h-12 items-center justify-center rounded-full  px-7 font-sans text-[14px] font-medium bg-gradient-to-b from-green-deep to-green font-sans text-[15px] font-medium !text-white shadow-[0_10px_24px_-10px_rgba(16,38,15,0.45)] transition-all hover:from-espresso hover:to-espresso active:scale-[0.99]"
          >
            Track this order
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-12 items-center justify-center rounded-full border border-border-strong  px-7 font-sans text-[14px] font-medium bg-gradient-to-b from-espresso-deep to-copper font-sans text-[15px] font-medium !text-white shadow-[0_10px_24px_-10px_rgba(16,38,15,0.45)] transition-all hover:from-espresso hover:to-espresso active:scale-[0.99]"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-6 border-t border-border pt-5 text-center font-sans text-[12px] leading-relaxed text-warm-gray">
  Your order is dispatched after payment is confirmed. Need help? Email us with
  your tracking code and we will be happy to assist. Thank you for choosing
  Finasto™.
</p>
      </div>
    </div>
  );
}