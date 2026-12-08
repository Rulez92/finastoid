// // Admin page for ONE stockist payout request. Server component: it loads
// // the request and hands it to a client component that draws everything and
// // holds the action buttons.
// //
// // Next 15: params is a Promise, so it must be awaited.
// // (Next 14: type it as { id: string } and remove the await.)

// import { notFound } from "next/navigation";
// import { getAdminStockistPayoutDetail } from "@/lib/admin/stockist-payout-queries";
// import StockistPayoutDetail from "@/components/admin/stockist-payouts/payout-detail";

// export const metadata = { title: "Stockist Payout Request" };

// export default async function AdminStockistPayoutDetailPage({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = await params;

//   const detail = await getAdminStockistPayoutDetail(id);

//   // A bad id, or a request that does not exist, is a 404 page.
//   if (!detail) notFound();

//   return (
//     <div
//       style={{
//         width: "100%",
//         maxWidth: 1200,
//         margin: "0 auto",
//         padding: "16px clamp(12px, 3vw, 24px)",
//         display: "flex",
//         flexDirection: "column",
//         gap: 16,
//       }}
//     >
//       <StockistPayoutDetail detail={detail} />
//     </div>
//   );
// }
// Admin page for ONE stockist payout request. Server component: it loads
// the request and hands it to a client component that draws everything and
// holds the action buttons.
//
// Next 15: params is a Promise, so it must be awaited.
// (Next 14: type it as { id: string } and remove the await.)

import { notFound } from "next/navigation";
import { Store } from "lucide-react";
import { getAdminStockistPayoutDetail } from "@/lib/admin/stockist-payout-queries";
import StockistPayoutDetail from "@/components/admin/stockist-payouts/payout-detail";

export const metadata = { title: "Stockist Payout Request" };

export default async function AdminStockistPayoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const detail = await getAdminStockistPayoutDetail(id);

  // A bad id, or a request that does not exist, is a 404 page.
  if (!detail) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:px-6">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-semibold leading-tight text-aff-gold-300">
            Associate Payout Request
          </h2>
          <p className="mt-1 font-sans text-[14px] text-[#e6c399]/80">
            Review the request details and approve, reject or mark it as paid.
          </p>
        </div>

        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-aff-gold-600/40 bg-aff-gold-300/10 text-aff-gold-300">
          <Store className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </span>
      </header>

      <StockistPayoutDetail detail={detail} />
    </div>
  );
}