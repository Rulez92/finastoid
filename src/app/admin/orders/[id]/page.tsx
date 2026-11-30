// import type { Metadata } from "next";
// import { notFound } from "next/navigation";
// import { getOrderById } from "@/lib/admin/order-queries";
// import { OrderDetailPanel } from "@/components/admin/orders/order-detail-panel";

// export async function generateMetadata({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }): Promise<Metadata> {
//   const { id } = await params;
//   const order = await getOrderById(id);
//   return {
//     title: order
//       ? `Order ${order.trackingCode} — Finasto Admin`
//       : "Order — Finasto Admin",
//     robots: { index: false, follow: false },
//   };
// }

// export default async function AdminOrderDetailPage({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = await params;
//   const order = await getOrderById(id);

//   if (!order) notFound();

//   return (
//     <div className="mx-auto max-w-[900px]">
//       <OrderDetailPanel order={order} />
//     </div>
//   );
// }
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/admin/order-queries";
import { OrderDetailPanel } from "@/components/admin/orders/order-detail-panel";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrderById(id);
  return {
    title: order
      ? `Order ${order.trackingCode} — Finasto Admin`
      : "Order — Finasto Admin",
    robots: { index: false, follow: false },
  };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Order {order.trackingCode}
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          Order details, referral attribution and fulfillment status.
        </p>
      </header>

      <OrderDetailPanel order={order} />
    </div>
  );
}