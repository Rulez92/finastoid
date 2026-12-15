"use client";

// src/components/checkout/checkout-steps.tsx
//
// Step 3 of the build: the 3-step progress bar shown above the checkout card.
// Display only. The form decides which step is current.

import { Check } from "lucide-react";

const STEPS = ["Payment", "Details", "Confirm"] as const;

export type CheckoutStep = 1 | 2 | 3;

export function CheckoutSteps({ current }: { current: CheckoutStep }) {
  return (
    <ol
      aria-label="Checkout progress"
      className="mb-6 flex items-center gap-2 sm:gap-3"
    >
      {STEPS.map((label, i) => {
        const n = (i + 1) as CheckoutStep;
        const done = n < current;
        const active = n === current;

        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
          >
            <span
              className={[
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-sans text-[13px] font-semibold ring-1 transition-colors",
                done
                  ? "bg-green text-cream ring-green"
                  : active
                    ? "bg-espresso text-cream ring-espresso"
                    : "bg-white text-warm-gray ring-border",
              ].join(" ")}
            >
              {done ? (
                <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              ) : (
                n
              )}
            </span>

            <span
              className={[
                "min-w-0 truncate font-sans text-[12px] sm:text-[13px]",
                active ? "font-semibold text-espresso" : "text-warm-gray",
              ].join(" ")}
            >
              {label}
            </span>

            {n < STEPS.length && (
              <span
                aria-hidden="true"
                className={[
                  "h-px min-w-3 flex-1",
                  done ? "bg-green" : "bg-border-strong",
                ].join(" ")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}