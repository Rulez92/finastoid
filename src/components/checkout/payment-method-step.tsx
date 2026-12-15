"use client";

// src/components/checkout/payment-method-step.tsx
//
// Step 4 of the build: checkout step 1, choose how to pay.
//  - Online (Midtrans): shown, but "Coming soon" and not selectable until
//    onlineEnabled is true.
//  - Offline: bank transfer, then share the slip on WhatsApp.
// The same two cards are used for guests, affiliates and associates.

import { Landmark, CreditCard } from "lucide-react";

export type PaymentMethod = "online" | "offline";

type Props = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  onContinue: () => void;
  onlineEnabled?: boolean;
};

export function PaymentMethodStep({
  value,
  onChange,
  onContinue,
  onlineEnabled = false,
}: Props) {
  const options: {
    id: PaymentMethod;
    title: string;
    text: string;
    icon: typeof Landmark;
    disabled: boolean;
  }[] = [
    {
      id: "online",
      title: "Pay online",
      text: "Card, e-wallet or virtual account through Midtrans.",
      icon: CreditCard,
      disabled: !onlineEnabled,
    },
    {
      id: "offline",
      title: "Offline payment",
      text: "Bank transfer. You get our bank details, then send us the payment slip on WhatsApp.",
      icon: Landmark,
      disabled: false,
    },
  ];

  return (
    <div>
      <h2 className="font-display text-[22px] leading-tight text-espresso">
        How would you like to pay?
      </h2>
      <p className="mt-1 font-sans text-[13px] leading-relaxed text-warm-gray">
        Choose a payment method. You will not be charged yet.
      </p>

      <div
        role="radiogroup"
        aria-label="Payment method"
        className="mt-6 flex flex-col gap-3"
      >
        {options.map(({ id, title, text, icon: Icon, disabled }) => {
          const selected = value === id && !disabled;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(id)}
              className={[
                "flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors sm:p-5",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper",
                disabled
                  ? "cursor-not-allowed border-border bg-white/50 opacity-70"
                  : selected
                    ? "cursor-pointer border-green bg-white ring-2 ring-green/30"
                    : "cursor-pointer border-border bg-white hover:border-copper",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1",
                  selected
                    ? "bg-green text-cream ring-green"
                    : "bg-cream-soft text-copper ring-border",
                ].join(" ")}
              >
                <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-[15px] font-semibold text-espresso">
                    {title}
                  </span>
                  {disabled && (
                    <span className="rounded-full bg-copper/10 px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-copper">
                      Coming soon
                    </span>
                  )}
                </span>
                <span className="mt-1 block font-sans text-[13px] leading-relaxed text-warm-gray">
                  {text}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={[
                  "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                  selected ? "border-green" : "border-border-strong",
                ].join(" ")}
              >
                {selected && <span className="h-2.5 w-2.5 rounded-full bg-green" />}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="mt-8 inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-green font-sans text-[15px] font-medium text-cream shadow-[0_10px_24px_-10px_rgba(0,0,0,0.35)] transition-all hover:bg-espresso-deep active:scale-[0.99]"
      >
        Continue
      </button>
    </div>
  );
}