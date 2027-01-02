

import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// One look per card. "hero" is the dark money card.
const ACCENTS = {
  hero: {
    card: "border-0 bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800 text-aff-cream-50",
    line: "from-transparent via-aff-gold-300 to-transparent",
    chip: "border border-aff-gold-400/40 bg-aff-green-950/60 text-aff-gold-300",
    title: "text-aff-cream-50/80",
    value: "text-aff-gold-300",
    sub: "text-aff-cream-50/70",
    badge: "bg-aff-gold-300/15 text-aff-gold-300",
  },
  gold: {
    card: "border-[#EBDDC3] bg-[#FBF6EC]",
    line: "from-[#AC834E] via-[#F1CC9C] to-[#AC834E]",
    chip: "bg-[#7A5526] text-[#F6E3C4]",
    title: "text-aff-muted",
    value: "text-aff-green-900",
    sub: "text-aff-muted",
    badge: "bg-aff-gold-400/25 text-[#7A5526]",
  },
  teal: {
    card: "border-[#D6E4EA] bg-[#F5F9FB]",
    line: "from-[#2E6F86] via-[#6FA8BD] to-[#2E6F86]",
    chip: "bg-[#1F4E5F] text-[#CFE8F1]",
    title: "text-aff-muted",
    value: "text-aff-green-900",
    sub: "text-aff-muted",
    badge: "bg-[#2E6F86]/10 text-[#1F4E5F]",
  },
  emerald: {
    card: "border-[#CFE6DA] bg-[#F4FAF7]",
    line: "from-[#2F9E6B] via-[#7CCBA1] to-[#2F9E6B]",
    chip: "bg-[#14573A] text-[#C6EFD7]",
    title: "text-aff-muted",
    value: "text-aff-green-900",
    sub: "text-aff-muted",
    badge: "bg-[rgba(47,158,107,0.12)] text-[#1F7A52]",
  },
} as const;

function EarningsCard({
  title,
  value,
  icon: Icon,
  accent,
  badge,
  note,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  accent: keyof typeof ACCENTS;
  badge: string;
  note?: string;
}) {
  const a = ACCENTS[accent];
  return (
    <div
      onTouchStart={() => {}}
      className={cn(
        "group relative isolate flex touch-manipulation flex-col overflow-hidden rounded-2xl border p-4 shadow-[0_6px_16px_-12px_rgba(3,24,7,0.3)] transition-all duration-300 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 sm:p-5 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_20px_36px_-18px_rgba(172,131,78,0.6)] motion-reduce:[@media(hover:hover)]:hover:translate-y-0",
        a.card,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r",
          a.line,
        )}
      />
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "font-sans text-[11px] font-medium uppercase tracking-[0.14em]",
            a.title,
          )}
        >
          {title}
        </p>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-active:scale-90 motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-110 [@media(hover:hover)]:group-hover:-rotate-6",
            a.chip,
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
      </div>
      <p
        className={cn(
          "mt-3 break-words font-display text-[26px] font-semibold leading-tight tabular-nums sm:text-[30px]",
          a.value,
        )}
      >
        {value}
      </p>
      <span
        className={cn(
          "mt-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 font-sans text-[12px] font-medium",
          a.badge,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {badge}
      </span>
      {note && <p className={cn("mt-3 font-sans text-[12px]", a.sub)}>{note}</p>}
    </div>
  );
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
    .format(n)
    .replace("$", "US$");

// Cards: 1 per row on phones, 2 on tablets, 4 on desktop.
export default function EarningsCards({
  summary,
}: {
  summary: {
    availableUsd: number;
    pendingUsd: number;
    inReviewUsd: number;
    paidUsd: number;
    refundAdjustmentsUsd: number;
  };
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <EarningsCard
        title="Available"
        value={usd(summary.availableUsd)}
        icon={Wallet}
        accent="hero"
        badge="Ready for Payout"
        note={
          summary.refundAdjustmentsUsd < 0
            ? `Includes ${usd(summary.refundAdjustmentsUsd)} refund adjustment`
            : undefined
        }
      />
      <EarningsCard
        title="Pending"
        value={usd(summary.pendingUsd)}
        icon={Clock}
        accent="gold"
        badge="Processing"
      />
      <EarningsCard
        title="In Review"
        value={usd(summary.inReviewUsd)}
        icon={ShieldCheck}
        accent="teal"
        badge="Under Review"
      />
      <EarningsCard
        title="Paid"
        value={usd(summary.paidUsd)}
        icon={CheckCircle2}
        accent="emerald"
        badge="Completed"
      />
    </div>
  );
}