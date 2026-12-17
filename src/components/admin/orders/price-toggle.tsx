"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function PriceToggle({
  base,
  showPrices,
  children,
}: {
  base: string;
  showPrices: boolean;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState(showPrices);

  // Highlight the clicked option immediately, while the page is loading
  const selected = isPending ? target : showPrices;

  const select = (next: boolean) => {
    if (next === showPrices || isPending) return;
    setTarget(next);
    startTransition(() => {
      router.push(next ? `${base}?prices=1` : base, { scroll: false });
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={isPending}>
      <div className="inline-flex overflow-hidden rounded-lg border border-aff-border bg-white font-sans text-[13px]">
        {[
          { value: false, label: "Hide prices" },
          { value: true, label: "Show prices" },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => select(option.value)}
            disabled={isPending}
            aria-pressed={selected === option.value}
            className={`inline-flex items-center gap-1.5 px-3 py-2 disabled:cursor-wait ${
              selected === option.value
                ? "bg-aff-green-900 text-aff-gold-300"
                : "text-aff-green-900"
            }`}
          >
            {isPending && target === option.value && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            {option.label}
          </button>
        ))}
      </div>

      {/* Blocks printing the old view while the new one loads */}
      <div inert={isPending} className={isPending ? "opacity-50" : ""}>
        {children}
      </div>
    </div>
  );
}