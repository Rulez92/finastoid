import { cn } from "@/lib/utils";

// One status color map for the whole admin (dashboard, orders, payouts).
// Presentational only. Unknown statuses fall back to a neutral badge, so a
// new status added later never breaks the page. Colors are the aff-* theme.

const STYLES: Record<string, string> = {
  // Waiting for something: gold tint
  pending: "bg-aff-gold-400/25 text-[#7A5526] ring-aff-gold-600/30",
  requested: "bg-aff-gold-400/25 text-[#7A5526] ring-aff-gold-600/30",
  // Good, in progress: green tint
  paid: "bg-aff-green-900/10 text-aff-green-900 ring-aff-green-900/20",
  approved: "bg-aff-green-900/10 text-aff-green-900 ring-aff-green-900/20",
  shipped: "bg-aff-green-900/10 text-aff-green-900 ring-aff-green-900/20",
  // Good, finished: solid dark green with gold text
  delivered: "bg-aff-green-900 text-aff-gold-300 ring-aff-gold-600/40",
  // Bad: muted red, same as the Rejected badge
  failed: "bg-[rgba(190,60,50,0.08)] text-[#A3342B] ring-[rgba(190,60,50,0.3)]",
  rejected:
    "bg-[rgba(190,60,50,0.08)] text-[#A3342B] ring-[rgba(190,60,50,0.3)]",
  // Closed: neutral
  refunded: "bg-aff-ivory text-aff-muted ring-aff-border",
  cancelled: "bg-aff-ivory text-aff-muted ring-aff-border",
};

const NEUTRAL = "bg-aff-ivory text-aff-muted ring-aff-border";

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const key = (value ?? "").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-medium capitalize ring-1 ring-inset",
        STYLES[key] ?? NEUTRAL,
        className,
      )}
    >
      {value || "unknown"}
    </span>
  );
}