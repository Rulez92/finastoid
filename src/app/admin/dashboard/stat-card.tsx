// import type { LucideIcon } from "lucide-react";
// import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
// import { cn } from "@/lib/utils";

// // Shared KPI card for the admin dashboard.
// // Presentational only: no hooks and no data fetching.

// export type StatTone = "green" | "copper" | "neutral";

// const RULE: Record<StatTone, string> = {
//   green: "bg-green",
//   copper: "bg-copper",
//   neutral: "bg-espresso/15",
// };

// const ICON_BG: Record<StatTone, string> = {
//   green: "bg-green-bg text-green",
//   copper: "bg-copper/10 text-copper",
//   neutral: "bg-espresso/5 text-warm-gray",
// };

// /**
//  * Percent change between two periods, rounded to 1 decimal.
//  * Returns null when it cannot be computed.
//  */
// export function percentChange(
//   current: number,
//   previous: number,
// ): number | null {
//   if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;

//   if (previous === 0) {
//     return current === 0 ? 0 : null;
//   }

//   return Math.round(((current - previous) / previous) * 1000) / 10;
// }

// export type StatTrend = {
//   percent: number | null;
//   label?: string;
// };

// export type StatCardProps = {
//   label: string;
//   value: string;
//   icon?: LucideIcon;
//   tone?: StatTone;
//   iconClassName?: string;
//   trend?: StatTrend | null;
//   hint?: string;
//   note?: string;
//   className?: string;
// };

// export function StatCard({
//   label,
//   value,
//   icon: Icon,
//   tone = "green",
//   iconClassName,
//   trend,
//   hint,
//   note,
//   className,
// }: StatCardProps) {
//   return (
//     <div
//       className={cn(
//         "group relative min-w-0 overflow-hidden rounded-[20px]",
//         "border border-border-strong bg-white dark:border-border",
//         "p-5",
//         "shadow-[0_1px_2px_rgba(50,30,24,0.06),0_6px_16px_rgba(50,30,24,0.05)]",
//         "dark:shadow-[inset_0_1px_0_rgba(247,240,228,0.07)]",
//         "transition-all duration-200",
//         "hover:-translate-y-[1px]",
//         "hover:shadow-[0_2px_4px_rgba(50,30,24,0.08),0_10px_24px_rgba(50,30,24,0.08)]",
//         "dark:hover:shadow-[inset_0_1px_0_rgba(247,240,228,0.07)]",
//         className,
//       )}
//     >
//       {/* Brand accent line */}
//       <span
//         aria-hidden="true"
//         className={cn(
//           "absolute inset-x-0 top-0 h-[3px] dark:hidden",
//           RULE[tone],
//         )}
//       />

//       <div className="flex items-start justify-between gap-4">
//         <div className="min-w-0">
//           <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-warm-gray">
//             {label}
//           </p>
//         </div>

//         {Icon && (
//           <span
//             className={cn(
//               "flex h-10 w-10 shrink-0 items-center justify-center",
//               "rounded-xl",
//               "ring-1 ring-inset ring-black/[0.03]",
//               ICON_BG[tone],
//               iconClassName,
//               "transition-transform duration-200",
//               "group-hover:scale-105",
//             )}
//           >
//             <Icon
//               className="h-[18px] w-[18px]"
//               strokeWidth={1.7}
//               aria-hidden="true"
//             />
//           </span>
//         )}
//       </div>

//       {/* Main value */}
//       <p
//         className={cn(
//           "mt-4 break-words",
//           "font-sans text-[28px] font-semibold",
//           "leading-none tracking-[-0.025em]",
//           "tabular-nums text-espresso",
//           "sm:text-[30px]",
//         )}
//       >
//         {value}
//       </p>

//       {/* Trend / supporting information */}
//       {(trend || hint) && (
//         <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5">
//           {trend && <TrendBadge trend={trend} />}

//           {hint && (
//             <span className="font-sans text-[12px] leading-4 text-warm-gray">
//               {hint}
//             </span>
//           )}
//         </div>
//       )}

//       {/* Optional note */}
//       {note && (
//         <p className="mt-2.5 font-sans text-[11px] leading-4 text-copper">
//           {note}
//         </p>
//       )}
//     </div>
//   );
// }

// function TrendBadge({ trend }: { trend: StatTrend }) {
//   const label = trend.label ?? "vs previous period";
//   const { percent } = trend;

//   if (percent === null) {
//     return (
//       <span className="font-sans text-[12px] text-warm-gray">
//         New this period
//       </span>
//     );
//   }

//   const up = percent > 0;
//   const down = percent < 0;

//   const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;

//   const tone = up
//     ? "bg-green-bg text-green"
//     : down
//       ? "bg-copper/10 text-copper"
//       : "bg-espresso/5 text-warm-gray";

//   const text = `${up ? "+" : ""}${percent.toFixed(1)}%`;

//   const spoken = up
//     ? `Up ${percent.toFixed(1)} percent`
//     : down
//       ? `Down ${Math.abs(percent).toFixed(1)} percent`
//       : "No change";

//   return (
//     <span className="inline-flex items-center gap-2">
//       <span
//         aria-hidden="true"
//         className={cn(
//           "inline-flex items-center gap-1",
//           "rounded-full px-2.5 py-1",
//           "font-sans text-[11px] font-semibold",
//           "tabular-nums",
//           tone,
//         )}
//       >
//         <Icon className="h-3 w-3" strokeWidth={2} />

//         {text}
//       </span>

//       <span aria-hidden="true" className="font-sans text-[11px] text-warm-gray">
//         {label}
//       </span>

//       <span className="sr-only">
//         {spoken} {label}
//       </span>
//     </span>
//   );
// }

// // Loading placeholder with the same footprint as StatCard.
// export function StatCardSkeleton({ className }: { className?: string }) {
//   return (
//     <div
//       aria-hidden="true"
//       className={cn(
//         "relative overflow-hidden rounded-[20px]",
//         "border border-border-strong bg-white dark:border-border",
//         "p-5",
//         "shadow-[0_1px_2px_rgba(50,30,24,0.06),0_6px_16px_rgba(50,30,24,0.05)] dark:shadow-none",
//         className,
//       )}
//     >
//       {/* Skeleton accent */}
//       <span className="absolute inset-x-0 top-0 h-[3px] bg-border/60" />

//       <div className="flex items-start justify-between gap-4">
//         <div className="h-3 w-24 animate-pulse rounded bg-border/70" />

//         <div className="h-10 w-10 animate-pulse rounded-xl bg-border/70" />
//       </div>

//       <div className="mt-5 h-8 w-32 animate-pulse rounded bg-border/70" />

//       <div className="mt-4 h-4 w-40 animate-pulse rounded bg-border/70" />
//     </div>
//   );
// }
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

// Shared KPI card for the admin dashboard.
// Presentational only: no hooks and no data fetching.
// Colors come from the aff-* tokens in globals.css.

export type StatVariant =
  | "hero" // dark green radial, the main card
  | "forest" // solid mid green
  | "gold" // gold gradient, premium highlight
  | "cream" // warm cream to gold-tint
  | "tint" // light green tint
  | "ivory" // calm default
  | "danger"; // muted red, refunds only

// Kept so existing callers that still pass `tone` do not break.
export type StatTone = "green" | "copper" | "neutral";
const TONE_TO_VARIANT: Record<StatTone, StatVariant> = {
  green: "tint",
  copper: "ivory",
  neutral: "ivory",
};

type VariantStyle = {
  surface: string;
  rule: string;
  label: string;
  value: string;
  hint: string;
  note: string;
  icon: string;
  up: string;
  down: string;
  flat: string;
  trendLabel: string;
  isDark?: boolean;
};

const VARIANT: Record<StatVariant, VariantStyle> = {
  hero: {
    surface:
      "border-aff-gold-600/40 bg-[radial-gradient(ellipse_at_25%_0%,var(--color-aff-green-800)_0%,var(--color-aff-green-900)_50%,var(--color-aff-green-950)_100%)] shadow-[0_18px_40px_-22px_rgba(3,24,7,0.85)] hover:border-aff-gold-300/70",
    rule: "bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600",
    label: "text-aff-gold-300/85",
    value: "text-aff-cream-50",
    hint: "text-aff-cream-50/70",
    note: "text-aff-gold-300",
    icon: "bg-aff-gold-300/15 text-aff-gold-300 ring-aff-gold-300/30",
    up: "bg-aff-gold-300/15 text-aff-gold-300",
    down: "bg-red-400/15 text-red-300",
    flat: "bg-aff-cream-50/10 text-aff-cream-50/70",
    trendLabel: "text-aff-cream-50/60",
    isDark: true,
  },
  forest: {
    surface:
      "border-aff-gold-600/30 bg-gradient-to-br from-aff-green-800 to-aff-green-900 shadow-[0_14px_32px_-20px_rgba(3,24,7,0.8)] hover:border-aff-gold-400/60",
    rule: "bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600",
    label: "text-aff-gold-300/85",
    value: "text-aff-cream-50",
    hint: "text-aff-cream-50/70",
    note: "text-aff-gold-300",
    icon: "bg-aff-gold-300/15 text-aff-gold-300 ring-aff-gold-300/30",
    up: "bg-aff-gold-300/15 text-aff-gold-300",
    down: "bg-red-400/15 text-red-300",
    flat: "bg-aff-cream-50/10 text-aff-cream-50/70",
    trendLabel: "text-aff-cream-50/60",
    isDark: true,
  },
  gold: {
    surface:
      "border-aff-gold-500/50 bg-gradient-to-br from-aff-cream-50 via-aff-gold-400/30 to-aff-gold-300/50 shadow-[0_14px_34px_-20px_rgba(172,131,78,0.65)] hover:border-aff-gold-600/70",
    rule: "bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600",
    label: "text-[#7A5526]",
    value: "text-aff-green-900",
    hint: "text-[#7A5526]",
    note: "text-[#7A5526]",
    icon: "bg-aff-green-900 text-aff-gold-300 ring-aff-gold-600/40",
    up: "bg-aff-green-900/10 text-aff-green-900",
    down: "bg-[rgba(190,60,50,0.10)] text-[#A3342B]",
    flat: "bg-aff-green-900/5 text-[#7A5526]",
    trendLabel: "text-[#7A5526]/80",
  },
  cream: {
    surface:
      "border-aff-gold-500/40 bg-gradient-to-br from-aff-cream-50 to-aff-ivory shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)] hover:border-aff-gold-500",
    rule: "bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent",
    label: "text-aff-muted",
    value: "text-aff-green-900",
    hint: "text-aff-muted",
    note: "text-[#7A5526]",
    icon: "bg-aff-gold-400/25 text-aff-gold-600 ring-aff-gold-600/25",
    up: "bg-aff-green-900/10 text-aff-green-900",
    down: "bg-[rgba(190,60,50,0.08)] text-[#A3342B]",
    flat: "bg-aff-ivory text-aff-muted",
    trendLabel: "text-aff-muted",
  },
  tint: {
    surface:
      "border-aff-green-900/15 bg-gradient-to-b from-aff-green-900/[0.07] to-white shadow-[0_10px_30px_-22px_rgba(10,33,12,0.35)] hover:border-aff-green-900/30",
    rule: "bg-aff-green-900",
    label: "text-aff-muted",
    value: "text-aff-green-900",
    hint: "text-aff-muted",
    note: "text-[#7A5526]",
    icon: "bg-aff-green-900/10 text-aff-green-900 ring-aff-green-900/15",
    up: "bg-aff-green-900/10 text-aff-green-900",
    down: "bg-[rgba(190,60,50,0.08)] text-[#A3342B]",
    flat: "bg-aff-ivory text-aff-muted",
    trendLabel: "text-aff-muted",
  },
  ivory: {
    surface:
      "border-aff-border bg-gradient-to-b from-aff-ivory to-white shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)] hover:border-aff-gold-500",
    rule: "bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent",
    label: "text-aff-muted",
    value: "text-aff-green-900",
    hint: "text-aff-muted",
    note: "text-[#7A5526]",
    icon: "bg-aff-gold-400/20 text-aff-gold-600 ring-aff-gold-600/20",
    up: "bg-aff-green-900/10 text-aff-green-900",
    down: "bg-[rgba(190,60,50,0.08)] text-[#A3342B]",
    flat: "bg-aff-ivory text-aff-muted",
    trendLabel: "text-aff-muted",
  },
  danger: {
    surface:
      "border-[rgba(190,60,50,0.25)] bg-gradient-to-b from-[rgba(190,60,50,0.06)] to-white shadow-[0_10px_30px_-22px_rgba(190,60,50,0.35)] hover:border-[rgba(190,60,50,0.45)]",
    rule: "bg-[#A3342B]/70",
    label: "text-aff-muted",
    value: "text-aff-green-900",
    hint: "text-aff-muted",
    note: "text-[#A3342B]",
    icon: "bg-[rgba(190,60,50,0.10)] text-[#A3342B] ring-[rgba(190,60,50,0.25)]",
    up: "bg-aff-green-900/10 text-aff-green-900",
    down: "bg-[rgba(190,60,50,0.08)] text-[#A3342B]",
    flat: "bg-aff-ivory text-aff-muted",
    trendLabel: "text-aff-muted",
  },
};

/**
 * Percent change between two periods, rounded to 1 decimal.
 * Returns null when it cannot be computed.
 */
export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;

  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export type StatTrend = {
  percent: number | null;
  label?: string;
};

export type StatCardProps = {
  label: string;
  value: string;
  icon?: LucideIcon;
  variant?: StatVariant;
  tone?: StatTone; // legacy, used only when `variant` is not passed
  iconClassName?: string; // optional override, avoid on themed cards
  trend?: StatTrend | null;
  hint?: string;
  note?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  variant,
  tone = "green",
  iconClassName,
  trend,
  hint,
  note,
  className,
}: StatCardProps) {
  const key = variant ?? TONE_TO_VARIANT[tone];
  const v = VARIANT[key];
  const isHero = key === "hero";

  return (
    <div
      className={cn(
        "group relative min-w-0 overflow-hidden rounded-[20px] border p-5",
        "transition-all duration-200 hover:-translate-y-[1px]",
        v.surface,
        className,
      )}
    >
      {/* Brand accent line */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-[2px]", v.rule)}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className={cn(
              "font-sans text-[11px] font-semibold uppercase tracking-[0.14em]",
              v.label,
            )}
          >
            {label}
          </p>
        </div>

        {Icon && (
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
              "transition-transform duration-200 group-hover:scale-105",
              v.icon,
              iconClassName,
            )}
          >
            <Icon
              className="h-[18px] w-[18px]"
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </span>
        )}
      </div>

      {/* Main value (title shows the full amount if it is ever shortened) */}
      <p
        title={value}
        className={cn(
          "mt-4 break-words font-sans font-semibold leading-none tracking-[-0.025em] tabular-nums",
          isHero
            ? "text-[26px] sm:text-[32px] xl:text-[36px]"
            : "text-[22px] sm:text-[26px] xl:text-[28px]",
          v.value,
        )}
      >
        {value}
      </p>

      {/* Trend / supporting information */}
      {(trend || hint) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          {trend && <TrendBadge trend={trend} v={v} />}

          {hint && (
            <span className={cn("font-sans text-[12px] leading-4", v.hint)}>
              {hint}
            </span>
          )}
        </div>
      )}

      {/* Optional note */}
      {note && (
        <p className={cn("mt-2.5 font-sans text-[11px] leading-4", v.note)}>
          {note}
        </p>
      )}
    </div>
  );
}

function TrendBadge({ trend, v }: { trend: StatTrend; v: VariantStyle }) {
  const label = trend.label ?? "vs previous period";
  const { percent } = trend;

  if (percent === null) {
    return (
      <span className={cn("font-sans text-[12px]", v.hint)}>
        New this period
      </span>
    );
  }

  const up = percent > 0;
  const down = percent < 0;

  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  const tone = up ? v.up : down ? v.down : v.flat;

  const text = `${up ? "+" : ""}${percent.toFixed(1)}%`;

  const spoken = up
    ? `Up ${percent.toFixed(1)} percent`
    : down
      ? `Down ${Math.abs(percent).toFixed(1)} percent`
      : "No change";

  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold tabular-nums",
          tone,
        )}
      >
        <Icon className="h-3 w-3" strokeWidth={2} />
        {text}
      </span>

      <span
        aria-hidden="true"
        className={cn("font-sans text-[11px]", v.trendLabel)}
      >
        {label}
      </span>

      <span className="sr-only">
        {spoken} {label}
      </span>
    </span>
  );
}

// Loading placeholder with the same footprint as StatCard.
// Always ivory, so loading looks calm and nothing flashes dark.
export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-[20px] border border-aff-border bg-gradient-to-b from-aff-ivory to-white p-5",
        "shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)]",
        className,
      )}
    >
      <span className="absolute inset-x-0 top-0 h-[2px] bg-aff-border" />

      <div className="flex items-start justify-between gap-4">
        <div className="h-3 w-24 animate-pulse rounded bg-aff-border/70" />
        <div className="h-10 w-10 animate-pulse rounded-xl bg-aff-border/70" />
      </div>

      <div className="mt-5 h-8 w-32 animate-pulse rounded bg-aff-border/70" />
      <div className="mt-4 h-4 w-40 animate-pulse rounded bg-aff-border/70" />
    </div>
  );
}