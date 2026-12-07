// import type { Metadata } from "next";
// import { listOrders } from "@/lib/admin/order-queries";
// import { OrderFilters } from "@/components/admin/orders/order-filters";
// import { OrderTable } from "@/components/admin/orders/order-table";
// import type { OrderStatus, PaymentStatus } from "@/lib/admin/order-queries";

// export const metadata: Metadata = {
//   title: "Orders — Finasto Admin",
//   robots: { index: false, follow: false },
// };

// const VALID_ORDER_STATUSES: (OrderStatus | "all")[] = [
//   "all",
//   "pending",
//   "processing",
//   "shipped",
//   "delivered",
//   "cancelled",
// ];
// const VALID_PAYMENT_STATUSES: (PaymentStatus | "all")[] = [
//   "all",
//   "pending",
//   "paid",
//   "failed",
//   "refunded",
// ];

// function parseOrderStatus(value: string | undefined): OrderStatus | "all" {
//   return VALID_ORDER_STATUSES.includes(value as OrderStatus | "all")
//     ? (value as OrderStatus | "all")
//     : "all";
// }

// function parsePaymentStatus(value: string | undefined): PaymentStatus | "all" {
//   return VALID_PAYMENT_STATUSES.includes(value as PaymentStatus | "all")
//     ? (value as PaymentStatus | "all")
//     : "all";
// }

// export default async function AdminOrdersPage({
//   searchParams,
// }: {
//   searchParams: Promise<{
//     q?: string;
//     status?: string;
//     payment?: string;
//     page?: string;
//   }>;
// }) {
//   const params = await searchParams;
//   const search = params.q ?? "";
//   const orderStatus = parseOrderStatus(params.status);
//   const paymentStatus = parsePaymentStatus(params.payment);
//   const page = Math.max(1, Number(params.page) || 1);

//   const { items, total, pageSize } = await listOrders({
//     search,
//     orderStatus,
//     paymentStatus,
//     page,
//   });

//   return (
//     <div className="flex flex-col gap-6">
//       <div>
//         <h1 className="font-display text-[28px] leading-tight text-espresso">
//           Orders
//         </h1>
//         <p className="mt-1 font-sans text-[14px] text-warm-gray">
//           Every order placed at checkout, with referral attribution and
//           fulfillment status.
//         </p>
//       </div>

//       <OrderFilters
//         search={search}
//         orderStatus={orderStatus}
//         paymentStatus={paymentStatus}
//         resultCount={total}
//       />
//       <OrderTable orders={items} page={page} pageSize={pageSize} />

//       {total > pageSize && (
//         <p className="text-center font-sans text-[13px] text-warm-gray">
//           Showing {items.length} of {total} orders
//         </p>
//       )}
//     </div>
//   );
// }
import type { Metadata } from "next";
import { ShoppingBag, ShoppingBasket } from "lucide-react";
import { listOrders } from "@/lib/admin/order-queries";
import { OrderFilters } from "@/components/admin/orders/order-filters";
import { OrderTable } from "@/components/admin/orders/order-table";
import type { OrderStatus, PaymentStatus } from "@/lib/admin/order-queries";

export const metadata: Metadata = {
  title: "Orders — Finasto Admin",
  robots: { index: false, follow: false },
};

const VALID_ORDER_STATUSES: (OrderStatus | "all")[] = [
  "all",
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
const VALID_PAYMENT_STATUSES: (PaymentStatus | "all")[] = [
  "all",
  "pending",
  "paid",
  "failed",
  "refunded",
];

function parseOrderStatus(value: string | undefined): OrderStatus | "all" {
  return VALID_ORDER_STATUSES.includes(value as OrderStatus | "all")
    ? (value as OrderStatus | "all")
    : "all";
}

function parsePaymentStatus(value: string | undefined): PaymentStatus | "all" {
  return VALID_PAYMENT_STATUSES.includes(value as PaymentStatus | "all")
    ? (value as PaymentStatus | "all")
    : "all";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    payment?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const orderStatus = parseOrderStatus(params.status);
  const paymentStatus = parsePaymentStatus(params.payment);
  const page = Math.max(1, Number(params.page) || 1);

  const { items, total, pageSize } = await listOrders({
    search,
    orderStatus,
    paymentStatus,
    page,
  });

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Orders
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Every order placed at checkout, with referral attribution and
            fulfillment status.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-aff-gold-600/40 bg-aff-gold-300/10 py-2 pl-4 pr-2">
          <div className="text-right">
            <p className="font-sans text-[11px] uppercase tracking-wide text-aff-gold-400/80">
              Total orders
            </p>
            <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900">
            <ShoppingBasket
              className="h-5 w-5"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </span>
        </div>
      </header>

      <OrderFilters
        search={search}
        orderStatus={orderStatus}
        paymentStatus={paymentStatus}
        resultCount={total}
      />
      <OrderTable orders={items} page={page} pageSize={pageSize} />

      {total > pageSize && (
        <p className="text-center font-sans text-[13px] text-aff-muted">
          Showing {items.length} of {total} orders
        </p>
      )}
    </div>
  );
}