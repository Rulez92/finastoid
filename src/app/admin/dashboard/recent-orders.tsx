
import Link from "next/link";
import { cn } from "@/lib/utils";
import { money, type RateMap } from "@/lib/currency";
import type { DashboardData } from "@/lib/admin/dashboard-queries";
import { AffCard, AffCardSkeleton, AffEmpty } from "./aff-card";
import { StatusBadge } from "./status-badge";
import { createClient } from "@/lib/supabase/server";

// The latest orders, full width. Server component. Table-like on desktop
// (a CSS grid, so every column stays aligned), stacked cards on mobile.
// Totals arrive in USD and are converted at the live rate; if that rate
// is missing or stale it shows USD with a note instead of a wrong number.
// Each row shows the order status AND the payment status, plus where the
// order came from (direct, an affiliate, and the affiliate's stockist).
// Colors come from the aff-* tokens in globals.css.

const ROW_LIMIT = 5;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : `${dateFmt.format(d)} UTC`;
}

// Same columns for the header and every row.
const GRID =
  "md:grid md:grid-cols-[0.4fr_1.3fr_1.2fr_1.2fr_0.9fr_1.4fr] md:items-center md:gap-4";

export async function RecentOrders({
  orders,
  rates,
  currency,
  className,
}: {
  orders: DashboardData["recentOrders"];
  rates: RateMap;
  currency: string;
  className?: string;
}) {
  const rows = orders.slice(0, ROW_LIMIT).map((o) => ({
    ...o,
    total: money(o.totalUsd, currency, rates),
  }));
    const anyRateFallback = rows.some((r) => r.total.fallback);

  const supabase = await createClient();
  const { data: extras, error } = await supabase
    .from("orders")
    .select(
      "id, order_items ( product_name, variant_name, quantity ), order_codes!order_code_id ( code )",
    )
    .in("id", rows.map((r) => r.id));

  if (error) console.error("Recent order details failed:", error.message);
  const extraById = new Map((extras ?? []).map((e) => [e.id, e]));

  return (
    <AffCard
      headingId="recent-orders-heading"
      title="Recent orders"
      href="/admin/orders"
      className={className}
      footnote={anyRateFallback ? "" : undefined}
    >
      {rows.length === 0 ? (
        <AffEmpty
          title="No orders yet"
          text="New orders will show up here as soon as they come in."
        />
      ) : (
        <div className="mt-4 max-h-96 overflow-y-auto">
          {/* Column headings (desktop only) */}
          <div
            aria-hidden="true"
            className={cn(
              "sticky top-0 z-10 hidden border-b border-aff-border bg-aff-ivory px-1 pb-2 pt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-aff-muted",
              GRID,
            )}
          >
            <span>SR No.</span>
            <span>Order</span>
            <span>Customer</span>
            <span>Source</span>
            <span>Total</span>
            <span>Status</span>
          </div>

          <ul className="divide-y divide-aff-border/70">
            {rows.map((row, index) => (
              <li key={row.id}>
                <Link
                  href={`/admin/orders/${row.id}`}
                  className={cn(
                    "block rounded-lg px-1 py-3 transition-colors hover:bg-aff-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600",
                    GRID,
                  )}
                >
                  {/* SR number */}
                  <p className="mb-1 font-sans text-[12px] font-semibold tabular-nums text-aff-gold-600 md:mb-0">
                    {String(index + 1).padStart(2, "0")}
                  </p>

                  {/* Order */}
                  <div className="flex items-baseline justify-between gap-3 md:block">
                    <p className="truncate font-sans text-[14px] font-medium text-aff-green-900">
                      {row.number}
                    </p>
                    <p className="font-sans text-[12px] text-aff-muted">
                      {formatDate(row.createdAt)}
                    </p>
                    {extraById.get(row.id)?.order_items.map((item, i) => (
                      <p
                        key={i}
                        className="truncate font-sans text-[12px] text-aff-green-900/80"
                      >
                        {item.quantity} × {item.product_name}
                        {item.variant_name ? ` (${item.variant_name})` : ""}
                      </p>
                    ))}
                  </div>

                  {/* Customer */}
                  <p className="mt-1 truncate font-sans text-[14px] text-aff-green-900 md:mt-0">
                    {row.customer}
                  </p>

                  {/* Source */}
                  <div className="min-w-0 font-sans text-[12px] text-aff-muted">
                    <p className="break-words text-[13px] text-aff-green-900/80">
                      {(() => {
                        const linked = extraById.get(row.id)?.order_codes;
                        const code = (
                          Array.isArray(linked) ? linked[0] : linked
                        )?.code;
                        if (code) return `Code: ${code}`;
                        return row.affiliate ? `via ${row.affiliate}` : "Direct";
                      })()}
                    </p>
                    {row.stockist && (
                      <p className="break-words">Associate: {row.stockist}</p>
                    )}
                  </div>

                  {/* Total (title shows the full amount if it is cut off) */}
                  <p
                    title={row.total.text}
                    className="mt-1 truncate font-sans text-[14px] font-semibold tabular-nums text-aff-green-900 md:mt-0"
                  >
                    {row.total.text}
                  </p>

                  {/* Status */}
                  <div className="mt-2 flex flex-wrap gap-2 md:mt-0">
                    <StatusBadge value={row.status} />
                    <StatusBadge value={row.paymentStatus} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AffCard>
  );
}

// Loading placeholder with the same footprint as RecentOrders.
export function RecentOrdersSkeleton({ className }: { className?: string }) {
  return <AffCardSkeleton rows={5} className={className} />;
}