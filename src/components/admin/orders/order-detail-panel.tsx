
"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Breadcrumb, Button, Modal, Select, Divider, message } from "antd";
import { Loader2, Mail, MapPin, Phone, Printer, Store, User, Users } from "lucide-react";
import type { OrderDetail, OrderStatus } from "@/lib/admin/order-queries";
import { updateOrderStatus, confirmPayment } from "@/lib/admin/order-actions";
import { countryName } from "@/lib/admin/country-name";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/orders/order-status-badge";

// const moneyFmt = (amount: number, currency: string) =>
//   new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency,
//     maximumFractionDigits: 0,
//   }).format(amount);
const moneyFmt = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(amount);

// Mirrors the server-side ALLOWED_TRANSITIONS in order-actions.ts — this
// copy is for the UI only (which options to even show); the server
// re-validates independently and is the actual authority, so a stale
// copy here would only ever show a wrong option, never allow a bad one.
const NEXT_OPTIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
function AddressField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-aff-gold-600">
        {label}
      </dt>
      <dd className="mt-1 break-words font-sans text-[15px] text-aff-green-900">
        {children}
      </dd>
    </div>
  );
}
export function OrderDetailPanel({ order }: { order: OrderDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [messageApi, contextHolder] = message.useMessage();

  const isPaid = order.paymentStatus === "paid";
  // Unpaid: only Cancel. Paid: fulfillment steps only (refund before cancel).
  const nextOptions = NEXT_OPTIONS[order.orderStatus].filter((s) =>
    s === "cancelled" ? !isPaid : isPaid,
  );

  function handleStatusChange(next: OrderStatus) {
    startTransition(async () => {
      const result = await updateOrderStatus(order.id, next);
      if (result.success) {
        messageApi.success(`Order marked as ${STATUS_LABELS[next]}`);
        router.refresh();
      } else {
        messageApi.error(result.error);
      }
    });
  }

  function requestStatusChange(next: OrderStatus) {
    if (next === "shipped" || next === "cancelled") {
      Modal.confirm({
        title: `Mark as ${STATUS_LABELS[next]}?`,
        content: "This cannot be undone.",
        okText: "Yes, continue",
        onOk: () => handleStatusChange(next),
      });
    } else handleStatusChange(next);
  }

  function handleConfirmPayment() {
    Modal.confirm({
      title: "Confirm payment received?",
      content: "This cannot be undone.",
      okText: "Confirm",
      onOk: async () => {
        const result = await confirmPayment(order.id);
        if (result.success) {
          messageApi.success("Payment confirmed");
          router.refresh();
        } else messageApi.error(result.error);
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {contextHolder}

      <Breadcrumb
        items={[
          { title: <Link href="/admin/orders">Orders</Link> },
          { title: order.trackingCode },
        ]}
      />

      {/* Status, actions, customer, referral.
          The tracking code title now lives in the page header band. */}
      <div className="aff-card rounded-2xl border border-aff-border bg-white p-6 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {order.paymentStatus === "pending" &&
              order.orderStatus !== "cancelled" && (
                <Button
                  type="primary"
                  onClick={handleConfirmPayment}
                  className="!bg-aff-green-900 !text-aff-gold-300 hover:!bg-aff-green-800"
                >
                  Confirm payment
                </Button>
              )}
            {nextOptions.length > 0 && (
              <Select
                value={undefined}
                placeholder={isPending ? "Updating..." : "Update status"}
                onChange={requestStatusChange}
                disabled={isPending}
                suffixIcon={
                  isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : undefined
                }
                options={nextOptions.map((s) => ({
                  value: s,
                  label: `Mark as ${STATUS_LABELS[s]}`,
                }))}
                style={{ width: 200, height: 40 }}
              />
            )}
          </div>
        </div>

        <Divider className="!my-6 !border-aff-border" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 font-sans text-[13px] font-medium text-aff-muted">
              <User
                className="h-4 w-4 text-aff-gold-600"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              Customer
            </h3>
            <p className="mt-2 font-sans text-[14px] font-medium text-aff-green-900">
              {order.customerName}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-sans text-[13px] text-aff-muted">
              <Mail
                className="h-3.5 w-3.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              {order.customerEmail}
            </p>
            {order.customerPhone && (
              <p className="mt-0.5 flex items-center gap-1.5 font-sans text-[13px] text-aff-muted">
                <Phone className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                {order.customerPhone}
              </p>
            )}
          </div>

          <div>
            <h3 className="flex items-center gap-2 font-sans text-[13px] font-medium text-aff-muted">
              <Users
                className="h-4 w-4 text-aff-gold-600"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              Referral Attribution
            </h3>
            {order.orderCode ? (
              <>
                <p className="mt-2 font-sans text-[14px] font-semibold text-aff-gold-600">
                  {order.orderCode}
                </p>
                <p className="mt-0.5 font-sans text-[13px] text-aff-muted">
                  Placed with an order code
                </p>
              </>
            ) : order.affiliateName ? (
              <>
                <p className="mt-2 font-sans text-[14px] font-medium text-aff-green-900">
                  {order.affiliateName}
                  {order.affiliateCommissionPercent != null && (
                    <span className="ml-2 font-sans text-[12px] font-normal text-aff-gold-600">
                      {order.affiliateCommissionPercent}% commission
                    </span>
                  )}
                </p>
                {order.stockistName && (
                  <p className="mt-0.5 flex items-center gap-1.5 font-sans text-[13px] text-aff-muted">
                    <Store
                      className="h-3.5 w-3.5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    via {order.stockistName}
                    {order.stockistProfitPercent != null && (
                      <span className="text-aff-gold-600">
                        · {order.stockistProfitPercent}% profit
                      </span>
                    )}
                  </p>
                )}
                <p className="mt-2 font-sans text-[11px] text-aff-muted">
                  Snapshotted at checkout — stays accurate even if this
                  affiliate is later reassigned.
                </p>
              </>
            ) : (
              <p className="mt-2 font-sans text-[14px] text-aff-muted">
                Direct — no referral
              </p>
            )}
          </div>
        </div>
      </div>
      

      {/* Items */}
      <div className=" rounded-2xl border border-aff-border bg-aff-green-900 text-white p-6 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-8">
        <h2 className="font-display text-[20px] font-semibold leading-tight text-white">
          Items
        </h2>

        <ul className="mt-4 divide-y divide-aff-border">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-sans text-[14px] text-aff-gold-300">
                  {item.productName}
                </p>
                <p className="font-sans text-[12px] text-aff-muted">
                  {item.variantName} · Qty {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-sans text-[13px] tabular-nums text-aff-gold-300">
                               {order.currency === "USD"
                  ? moneyFmt(item.totalUsd, "USD")
                  : moneyFmt(item.totalOriginal, order.currency)}
              </span>
            </li>
          ))}
        </ul>

        <Divider className="!my-4 !border-aff-border" />

        {order.discountAmount > 0 && (
          <>
                        {order.items.length > 1 && (
              <div className="mb-3 flex items-center justify-between font-sans text-[14px] text-white">
                <span>Subtotal</span>
                <span className="tabular-nums text-aff-gold-300">
                  {moneyFmt(order.subtotalAmount, order.currency)}
                </span>
              </div>
            )}
            <div className="mb-3 flex items-center justify-between font-sans text-[14px] text-white">
              <span>Customer Discount ({order.discountPercent}%)</span>
              <span className="tabular-nums text-aff-gold-300">
                −{moneyFmt(order.discountAmount, order.currency)}
              </span>
            </div>
          </>
        )}

        <div className="mb-3 flex items-center justify-between font-sans text-[14px] text-white">
          <span>Shipping Rate</span>
          <span className="tabular-nums text-aff-gold-300">
            {order.shippingIsFree
              ? "Free"
              : order.shippingAmount > 0
                ? moneyFmt(order.shippingAmount, order.currency)
                : "Not charged"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-sans text-[14px] text-white">
            Total Paid by Customer
          </span>
          {/* <span className="font-display text-[20px] font-semibold tabular-nums text-aff-gold-300">
            {moneyFmt(order.totalOriginal, order.currency)}
          </span>
        </div> */}
                  <span className="font-display text-[20px] font-semibold tabular-nums text-aff-gold-300">
            {moneyFmt(order.totalOriginal, order.currency)}
          </span>
        </div>
      </div>
            {/* Shipping address */}
      <div className="aff-card overflow-hidden rounded-2xl border border-aff-border bg-white shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-aff-border bg-aff-ivory px-6 py-4 sm:px-8">
          <h2 className="flex items-center gap-2 font-display text-[20px] font-semibold leading-tight text-aff-green-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aff-green-900 text-aff-gold-300">
              <MapPin className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            Shipping address
          </h2>
          {order.shippingLine1 && (
            <div className="flex flex-wrap gap-2">
              <Button
                href={`/admin/orders/${order.id}/label`}
                target="_blank"
                icon={<Printer className="h-4 w-4" />}
              >
                Shipping label
              </Button>
              <Button
                href={`/admin/orders/${order.id}/packing-slip`}
                target="_blank"
                icon={<Printer className="h-4 w-4" />}
              >
                Packing slip
              </Button>
            </div>
          )}
        </div>

        {order.shippingLine1 ? (
          <dl className="grid grid-cols-1 gap-x-8 gap-y-6 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
            {/* Row 1: contact */}
            <AddressField label="Customer name">
              <span className="font-semibold">{order.customerName}</span>
            </AddressField>
            <AddressField label="Email">{order.customerEmail}</AddressField>
            <AddressField label="Phone number">
              <span className="tabular-nums">{order.customerPhone || "—"}</span>
            </AddressField>

            {/* Row 2: street, apartment, city */}
            <AddressField label="Street address">{order.shippingLine1}</AddressField>
            <AddressField label="Apartment / suite">
              {order.shippingLine2 || "—"}
            </AddressField>
            <AddressField label="Country">
              <span className="inline-block rounded-md bg-aff-green-900 px-2.5 py-0.5 text-[13px] font-semibold text-aff-gold-300">
                {countryName(order.shippingCountry) || "—"}
              </span>
            </AddressField>
            

            {/* Row 3: country, province, postal code */}
           
            <AddressField label="State / province">
              {order.shippingState || "—"}
            </AddressField>
            <AddressField label="City">{order.shippingCity || "—"}</AddressField>
            <AddressField label="Postal code">
              <span className="tabular-nums">{order.shippingPostalCode || "—"}</span>
            </AddressField>
          </dl>
        ) : (
          <p className="p-6 font-sans text-[14px] text-aff-muted sm:p-8">
            No shipping address was saved for this order.
          </p>
        )}
      </div>
    </div>
  );
}