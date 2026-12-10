
"use client";

import { useState } from "react";
import { Button, Empty, Table, type TableColumnsType } from "antd";
import { PackagePlus } from "lucide-react";
import type { InventoryRow } from "@/lib/admin/inventory-queries";
import { LowStockBadge } from "@/components/admin/inventory/low-stock-badge";
import { RestockDialog } from "@/components/admin/inventory/restock-dialog";

// Same pattern as the orders, products, stockists and affiliates tables:
// one responsive Ant Design Table inside an aff-card, scrolling sideways on
// small screens (no separate mobile card layout). Pagination is handled
// by the server component (?page=), not here.

export function InventoryTable({
  items,
  page,
  pageSize,
}: {
  items: InventoryRow[];
  page: number;
  pageSize: number;
}) {
  const startIndex = (page - 1) * pageSize;
  const [restockTarget, setRestockTarget] = useState<InventoryRow | null>(null);

  const columns: TableColumnsType<InventoryRow> = [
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
      title: "Product",
      dataIndex: "productName",
      render: (_, item) => (
        <div className="min-w-0">
          <p className="truncate font-sans text-[13px] font-medium text-aff-green-900">
            {item.productName}
          </p>
          <p className="truncate font-sans text-[12px] text-aff-muted">
            {item.variantName} · SKU {item.sku}
          </p>
        </div>
      ),
    },
    {
      title: "Total Stock",
      dataIndex: "totalStock",
      width: 120,
      render: (_, item) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {item.totalStock}
        </span>
      ),
    },
    {
      title: "Sold",
      dataIndex: "sold",
      align: "right",
      render: (_, item) => (
        <span className="font-sans text-[13px] font-semibold tabular-nums text-aff-gold-600">
          {item.sold}
        </span>
      ),
    },
    {
      title: "Remaining",
      dataIndex: "remaining",
      align: "right",
      render: (_, item) => (
        <span className="font-sans text-[13px] font-semibold tabular-nums text-aff-green-900">
          {item.remaining}
        </span>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 150,
      align: "right",
      render: (_, item) =>
        item.isLowStock ? (
          <LowStockBadge stock={item.totalStock} />
        ) : (
          <span className="font-sans text-[12px] text-aff-muted">In stock</span>
        ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, item) => (
        <Button
          type="text"
          size="small"
          icon={<PackagePlus className="h-4 w-4" strokeWidth={1.8} />}
          onClick={() => setRestockTarget(item)}
          className="!text-aff-gold-600 hover:!bg-aff-gold-600/10"
        >
          Restock
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="aff-card">
        <Table<InventoryRow>
          columns={columns}
          dataSource={items}
          rowKey="variantId"
          pagination={false}
          className="aff-orders-table"
          scroll={{ x: 900 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <p className="m-0 font-medium text-aff-green-900">
                      No inventory to show
                    </p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Try a different search, or add products with variants
                      first.
                    </p>
                  </div>
                }
              />
            ),
          }}
        />
      </div>

      <RestockDialog
        item={restockTarget}
        onClose={() => setRestockTarget(null)}
      />
    </>
  );
}