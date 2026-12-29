
"use client";

import Link from "next/link";
import { Empty, Table, type TableColumnsType } from "antd";
import type { OrderListItem } from "@/lib/admin/order-queries";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/orders/order-status-badge";

// Same pattern as the products, stockists and affiliates tables: one
// responsive Ant Design Table inside an aff-card, scrolling sideways on
// small screens (no separate mobile card layout). Pagination is handled
// by the server component (?page=), not here.

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const moneyFmt = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(amount);

export function OrderTable({
  orders,
  page,
  pageSize,
}: {
  orders: OrderListItem[];
  page: number;
  pageSize: number;
}) {
  const startIndex = (page - 1) * pageSize;

  const columns: TableColumnsType<OrderListItem> = [
    {
      title: "#",
      key: "sr",
      width: 60,
      render: (_, __, index) => (
        <span className="font-semibold tabular-nums text-aff-gold-600">
          {String(startIndex + index + 1).padStart(2, "0")}
        </span>
      ),
    },
    {
      title: "Order",
      dataIndex: "trackingCode",
      width: 230,
      render: (_, item) => (
        <div className="min-w-0">
          <Link
            href={`/admin/orders/${item.id}`}
            className="block whitespace-nowrap font-sans text-[13px] font-medium tabular-nums text-aff-green-900 transition-colors hover:text-aff-gold-600"
          >
            {item.trackingCode}
          </Link>
          <p className="truncate font-sans text-[12px] text-aff-muted">
            {item.itemCount} {item.itemCount === 1 ? "item" : "items"}
          </p>
        </div>
      ),
    },
    {
      title: "Items",
      key: "items",
      width: 240,
      render: (_, item) => (
        <div className="flex min-w-0 flex-col gap-1.5">
          {item.items.map((line, i) => (
            <div key={i}>
              <p className="font-sans text-[13px] text-aff-green-900">
                {line.productName}
              </p>
              <p className="font-sans text-[12px] text-aff-muted">
                {line.variantName} · Qty {line.quantity}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      width: 240,
      render: (_, item) => (
        <div className="min-w-0">
          <p className="truncate font-sans text-[13px] text-aff-green-900">
            {item.customerName}
          </p>
          <p className="break-all font-sans text-[12px] text-aff-muted">
            {item.customerEmail}
          </p>
        </div>
      ),
    },
        {
      title: "Source",
      key: "source",
      width: 210,
      render: (_, item) => (
        <div className="min-w-0 font-sans">
          <p className="break-words text-[13px] text-aff-green-900">
            {item.orderCode
              ? `Code: ${item.orderCode}`
              : item.affiliateName
                ? `via ${item.affiliateName}`
                : "Direct"}
          </p>
          {item.stockistName && (
            <p className="break-words text-[12px] text-aff-muted">
              Associate: {item.stockistName}
            </p>
          )}
        </div>
      ),
    },
    {
      title: "Total",
      dataIndex: "totalOriginal",
      width: 130,
      render: (_, item) => {
        const extras: string[] = [];
        if (item.discountAmount > 0) {
          extras.push(`−${item.discountPercent}% off`);
        }
        if (item.shippingIsFree) {
          extras.push("Free shipping");
        } else if (item.shippingAmount > 0) {
          extras.push(
            `+ ${moneyFmt(item.shippingAmount, item.currency)}  `,
          );
        }
        return (
          <div className="min-w-0">
            <span className="font-sans text-[13px] font-semibold tabular-nums text-aff-green-900">
              {moneyFmt(item.totalOriginal, item.currency)}
            </span>
            {extras.length > 0 && (
              <p className="font-sans text-[11px] leading-snug text-aff-muted">
                {extras.join(" · ")}
              </p>
            )}
          </div>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      width: 190,
      render: (_, item) => (
        <div className="flex flex-col gap-1.5">
          <OrderStatusBadge status={item.orderStatus} />
          <PaymentStatusBadge status={item.paymentStatus} />
        </div>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      width: 140,
      render: (_, item) => (
        <span className="whitespace-nowrap font-sans text-[13px] text-aff-muted">
          {dateFmt.format(new Date(item.createdAt))}
        </span>
      ),
    },
  ];

  return (
    <div className="aff-card">
      <Table<OrderListItem>
        columns={columns}
        dataSource={orders}
        rowKey="id"
        pagination={false}
        className="aff-orders-table"
        bordered
        tableLayout="fixed"
        scroll={{ x: 1480 }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <p className="m-0 font-medium text-aff-green-900">
                    No orders found
                  </p>
                  <p className="m-0 text-[13px] text-aff-muted">
                    Try a different search or filter — orders placed at
                    checkout will appear here.
                  </p>
                </div>
              }
            />
          ),
        }}
      />
    </div>
  );
}