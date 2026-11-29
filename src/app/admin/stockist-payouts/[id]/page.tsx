// Admin page for ONE stockist payout request. Server component: it loads
// the request and hands it to a client component that draws everything and
// holds the action buttons.
//
// Next 15: params is a Promise, so it must be awaited.
// (Next 14: type it as { id: string } and remove the await.)

import { notFound } from "next/navigation";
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
    <div
      style={{
        width: "100%",
        maxWidth: 1200,
        margin: "0 auto",
        padding: "16px clamp(12px, 3vw, 24px)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <StockistPayoutDetail detail={detail} />
    </div>
  );
}