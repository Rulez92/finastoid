import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import { requireRole } from "@/lib/auth/server";
import { listMyOrderCodes } from "@/lib/partner/order-code-queries";
import { OrderCodeList } from "@/components/partner/order-codes/order-code-list";
import { Reveal } from "@/components/affiliate/dashboard/reveal";

// Always read fresh codes for the signed-in associate.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Order codes" };

export default async function AssociateOrderCodesPage() {
  await requireRole("stockist");
  const items = await listMyOrderCodes();
  const ready = items.filter((c) => c.status === "active").length;

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 sm:gap-4">
      <Reveal>
        <header className="rounded-2xl bg-gradient-to-br from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 p-[1.5px] shadow-[0_18px_44px_-20px_rgba(172,131,78,0.55)]">
          <div className="relative isolate overflow-hidden rounded-[15px] bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 -z-10 h-48 w-48 rounded-full bg-aff-gold-400/15 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-aff-gold-400/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
            />

            <div className="relative z-10 flex flex-col justify-center gap-4 px-5 py-5 sm:min-h-[120px] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
              <div className="min-w-0">
                <h1 className="break-words font-display text-[24px] font-semibold leading-tight text-aff-cream-50 sm:text-[32px]">
                  Discount{" "}
                  <span className="bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text text-transparent">
                    codes
                  </span>
                </h1>
                <p className="mt-1.5 max-w-xl font-sans text-[13px] leading-relaxed text-aff-cream-50/75 sm:text-[14px]">
                  Codes assigned to you by Finasto. Each one works once, with a
                  fixed pack and price. Pick one and enter it at checkout.
                </p>
              </div>

              <p className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
                <Ticket
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="tabular-nums">{ready} ready to use</span>
              </p>
            </div>
          </div>
        </header>
      </Reveal>

      <Reveal delay={0.05}>
        <OrderCodeList items={items} />
      </Reveal>
    </div>
  );
}