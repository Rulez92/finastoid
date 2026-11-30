import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Shared card shell for the admin dashboard sections. Presentational only:
// no hooks and no data fetching, so it works in server components.
// Uses the .aff-card class from globals.css (ivory gradient, gold top line).

export function AffCard({
  headingId,
  title,
  href,
  hrefLabel = "View all",
  action,
  children,
  footnote,
  className,
}: {
  headingId: string;
  title: string;
  href?: string;
  hrefLabel?: string;
  action?: React.ReactNode; // custom control instead of the link
  children: React.ReactNode;
  footnote?: string; // e.g. "Rate unavailable, showing USD"
  className?: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn("aff-card p-5", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id={headingId}
          className="font-display text-[20px] font-semibold leading-tight text-aff-green-900 sm:text-[22px]"
        >
          {title}
        </h2>

        {action ??
          (href && (
            <Link
              href={href}
              className="group inline-flex items-center gap-1 rounded-md font-sans text-[13px] font-medium text-[#7A5526] transition-colors hover:text-aff-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600"
            >
              {hrefLabel}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Link>
          ))}
      </div>

      {children}

      {footnote && (
        <p className="mt-3 font-sans text-[12px] text-[#7A5526]">{footnote}</p>
      )}
    </section>
  );
}

// Empty state used inside AffCard.
export function AffEmpty({
  title,
  text,
  icon,
  className,
}: {
  title: string;
  text?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-4 flex flex-col items-center rounded-xl border border-dashed border-aff-border bg-aff-ivory/60 px-4 py-10 text-center",
        className,
      )}
    >
      {icon}
      <p className="font-sans text-[14px] font-medium text-aff-green-900">
        {title}
      </p>
      {text && (
        <p className="mt-1 font-sans text-[13px] text-aff-muted">{text}</p>
      )}
    </div>
  );
}

// Loading placeholder with the same footprint as AffCard.
export function AffCardSkeleton({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("aff-card p-5", className)}>
      <div className="h-6 w-40 animate-pulse rounded bg-aff-border/70" />
      <div className="mt-5 space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 animate-pulse rounded bg-aff-border/70"
          />
        ))}
      </div>
    </div>
  );
}