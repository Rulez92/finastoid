// "use client";

// import { useEffect, useMemo, useOptimistic, useState, useTransition } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { Button, Dropdown, Empty, Table, Typography } from "antd";
// import type { MenuProps } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import {
//   CheckCircleOutlined,
//   DeleteOutlined,
//   EditOutlined,
//   LoadingOutlined,
//   MoreOutlined,
//   StopOutlined,
// } from "@ant-design/icons";
// import { Leaf } from "lucide-react";
// import {
//   money,
//   toBase,
//   formatMoneyFit,
//   type RateMap,
// } from "@/lib/currency";
// import type {
//   ProductListItem,
//   ProductStatus,
// } from "@/lib/admin/product-queries";
// import { setProductStatus } from "@/lib/admin/product-actions";
// import { ProductStatusBadge, LowStockBadge } from "./product-status-badge";
// import { DeleteProductDialog } from "./delete-product-dialog";

// // Products list as one responsive Ant Design Table. It scrolls sideways on
// // small screens, so the separate mobile card layout is no longer needed.
// // Pagination is handled by the server component (?page=), not here.

// const dateFmt = new Intl.DateTimeFormat("en-GB", {
//   day: "numeric",
//   month: "short",
//   year: "numeric",
// });

// // priceMin/priceMax are in the PRODUCT's own currency (item.currencyCode).
// // `currency` is the admin's chosen display currency.
// function priceLabel(item: ProductListItem, rates: RateMap, currency: string) {
//   const show = (native: number): string => {
//     // Same currency: show the exact stored number, no conversion round trip.
//     if (item.currencyCode === currency) {
//       return formatMoneyFit(native, currency);
//     }
//     // Otherwise: product currency -> USD -> display currency.
//     const usd = toBase(native, item.currencyCode, rates);
//     // No usable rate: show the real price in its own currency, never a guess.
//     if (usd === null) return formatMoneyFit(native, item.currencyCode);
//     return money(usd, currency, rates).text;
//   };

//   const min = show(item.priceMin);
//   if (item.priceMin === item.priceMax) return min;
//   return `${min} – ${show(item.priceMax)}`;
// }

// function Thumbnail({ item, size }: { item: ProductListItem; size: number }) {
//   return (
//     <div
//       className="relative shrink-0 overflow-hidden rounded-md border border-[#f0f0f0] bg-[#fafafa]"
//       style={{ width: size, height: size }}
//     >
//       {item.thumbnailUrl ? (
//         <Image
//           src={item.thumbnailUrl}
//           alt={item.name}
//           fill
//           sizes={`${size}px`}
//           className="object-contain p-1"
//         />
//       ) : (
//         <div className="flex h-full w-full items-center justify-center text-neutral-400">
//           <Leaf className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />
//         </div>
//       )}
//     </div>
//   );
// }

// // One three-dot menu per row: Edit, Disable/Activate, Delete.
// // Draft products get no toggle (status changes through the edit form).
// function RowActions({
//   item,
//   onDelete,
//   onOptimisticStatus,
// }: {
//   item: ProductListItem;
//   onDelete: (item: ProductListItem) => void;
//   onOptimisticStatus: (id: string, status: ProductStatus) => void;
// }) {
//   const router = useRouter();
//   const [isPending, startTransition] = useTransition();
 
//   const isActive = item.status === "active";

//   const items: MenuProps["items"] = [
//     { key: "edit", label: "Edit", icon: <EditOutlined /> },
//     ...(item.status !== "draft"
//       ? [
//           {
//             key: "toggle",
//             label: isActive ? "Disable" : "Activate",
//             icon: isActive ? <StopOutlined /> : <CheckCircleOutlined />,
//           },
//         ]
//       : []),
//     { type: "divider" as const },
//     { key: "delete", label: "Delete", icon: <DeleteOutlined />, danger: true },
//   ];

//   function handleClick({ key }: { key: string }) {
//     if (key === "edit") router.push(`/admin/products/${item.id}`);
//     if (key === "delete") onDelete(item);
    
//     if (key === "toggle") {
      
      
//       const next: ProductStatus = isActive ? "disabled" : "active";
  
//       startTransition(async () => {
//          onOptimisticStatus(item.id, next); 
//             console.log("[toggle] start", item.id, "->", next);
//          try {
//       const result = await setProductStatus(item.id, next);
//       console.log("[toggle] done", result);
//     } catch (err) {
//       console.error("[toggle] failed", err);
//     }
//       });
//     }
//   }

//   return (
//     <div onClick={(e) => e.stopPropagation()}>
//       <Dropdown
//         trigger={["click"]}
//         placement="bottomRight"
  
//         menu={{ items, onClick: handleClick }}
        
//       >
//         <Button
//           type="text"
//           icon={isPending ? <LoadingOutlined /> : <MoreOutlined />}
//           aria-label={`Actions for ${item.name}`}
//         />
//       </Dropdown>
//     </div>
//   );
// }

// export function ProductTable({
//   products,
//   rates,
//   currency,
//   startIndex = 0,
// }: {
//   products: ProductListItem[];
//   rates: RateMap;
//   currency: string;
//   startIndex?: number; // (page - 1) * pageSize, so numbering continues across pages
// }) {
//   const [deleteTarget, setDeleteTarget] = useState<ProductListItem | null>(
//     null,
//   );
//   const [optimisticProducts, setOptimistic] = useOptimistic(
//     products,
//     (state, { id, status }: { id: string; status: ProductStatus }) =>
//       state.map((p) => (p.id === id ? { ...p, status } : p)),
//   );
//   const handleOptimisticStatus = (id: string, status: ProductStatus) =>
//     setOptimistic({ id, status });

//   const columns: ColumnsType<ProductListItem> = useMemo(
//     () => [
//       {
//         title: "#",
//         key: "sr",
//         width: 60,
//         render: (_, __, index) => (
//           <span className="tabular-nums text-neutral-500">
//             {startIndex + index + 1}
//           </span>
//         ),
//       },
//       {
//         title: "Product",
//         key: "product",
//         width: 240,
//         render: (_, item) => (
//           <div className="flex items-center gap-3">
//             <Thumbnail item={item} size={44} />
//             <Link
//               href={`/admin/products/${item.id}`}
//               className="min-w-0 truncate"
//             >
//               {item.name}
//             </Link>
//           </div>
//         ),
//       },
//       {
//         title: "Category",
//         dataIndex: "category",
//         key: "category",
//         render: (category: string | null) => category ?? "—",
//       },
//       {
//         title: "Status",
//         key: "status",
//         render: (_, item) => (
//           <div className="flex flex-wrap items-center gap-1.5">
//             <ProductStatusBadge status={item.status} />
//             {item.isLowStock && <LowStockBadge />}
//           </div>
//         ),
//       },
//       {
//         title: "Price",
//         key: "price",
//         render: (_, item) => (
//           <span className="tabular-nums">
//             {priceLabel(item, rates, currency)}
//           </span>
//         ),
//       },
//       {
//         title: "Stock",
//         dataIndex: "totalStock",
//         key: "stock",
//         render: (stock: number) => <span className="tabular-nums">{stock}</span>,
//       },
//       {
//         title: "Updated",
//         dataIndex: "updatedAt",
//         key: "updated",
//         render: (updatedAt: string) => (
//           <Typography.Text type="secondary">
//             {dateFmt.format(new Date(updatedAt))}
//           </Typography.Text>
//         ),
//       },
//       {
//         title: "Actions",
//         key: "actions",
//         align: "center",
//         render: (_, item) => (
//           <RowActions
//             item={item}
//             onDelete={setDeleteTarget}
//             onOptimisticStatus={handleOptimisticStatus}
//           />
//         ),
//       },
//     ],
//     [startIndex, rates, currency]
//   );

//   return (
//     <>
//       <Table<ProductListItem>
//         rowKey="id"
//         columns={columns}
//         dataSource={optimisticProducts}
//         pagination={false}
      
//         locale={{
//           emptyText: (
//             <Empty
//               image={Empty.PRESENTED_IMAGE_SIMPLE}
//               description={
//                 <div>
//                   <p className="m-0">No products found</p>
//                   <p className="m-0 text-[13px] text-neutral-500">
//                     Try a different search or status filter, or add your first
//                     product.
//                   </p> 
//                 </div>
//               }
//             />
//           ),
//         }}
//       />

//       <DeleteProductDialog
//         product={deleteTarget}
//         onClose={() => setDeleteTarget(null)}
//       />
//     </>
//   );
// }


"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Dropdown, Empty, Table } from "antd";
import type { MenuProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  LoadingOutlined,
  MoreOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { Leaf } from "lucide-react";
import { money, toBase, formatMoneyFit, type RateMap } from "@/lib/currency";
import type {
  ProductListItem,
  ProductStatus,
} from "@/lib/admin/product-queries";
import { setProductStatus } from "@/lib/admin/product-actions";
import { ProductStatusBadge, LowStockBadge } from "./product-status-badge";
import { DeleteProductDialog } from "./delete-product-dialog";

// Products list as one responsive Ant Design Table. It scrolls sideways on
// small screens, so the separate mobile card layout is no longer needed.
// Pagination is handled by the server component (?page=), not here.
// Styled by .aff-orders-table in globals.css and the antd theme.

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// priceMin/priceMax are in the PRODUCT's own currency (item.currencyCode).
// `currency` is the admin's chosen display currency.
function priceLabel(item: ProductListItem, rates: RateMap, currency: string) {
  const show = (native: number): string => {
    // Same currency: show the exact stored number, no conversion round trip.
    if (item.currencyCode === currency) {
      return formatMoneyFit(native, currency);
    }
    // Otherwise: product currency -> USD -> display currency.
    const usd = toBase(native, item.currencyCode, rates);
    // No usable rate: show the real price in its own currency, never a guess.
    if (usd === null) return formatMoneyFit(native, item.currencyCode);
    return money(usd, currency, rates).text;
  };

  const min = show(item.priceMin);
  if (item.priceMin === item.priceMax) return min;
  return `${min} – ${show(item.priceMax)}`;
}

function Thumbnail({ item, size }: { item: ProductListItem; size: number }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-xl border border-aff-border bg-aff-ivory ring-1 ring-inset ring-aff-gold-600/10"
      style={{ width: size, height: size }}
    >
      {item.thumbnailUrl ? (
        <Image
          src={item.thumbnailUrl}
          alt={item.name}
          fill
          sizes={`${size}px`}
          className="object-contain p-1"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-aff-gold-600">
          <Leaf className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

// One three-dot menu per row: Edit, Disable/Activate, Delete.
// Draft products get no toggle (status changes through the edit form).
function RowActions({
  item,
  onDelete,
  onOptimisticStatus,
}: {
  item: ProductListItem;
  onDelete: (item: ProductListItem) => void;
  onOptimisticStatus: (id: string, status: ProductStatus) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isActive = item.status === "active";

  const items: MenuProps["items"] = [
    { key: "edit", label: "Edit", icon: <EditOutlined /> },
    ...(item.status !== "draft"
      ? [
          {
            key: "toggle",
            label: isActive ? "Disable" : "Activate",
            icon: isActive ? <StopOutlined /> : <CheckCircleOutlined />,
          },
        ]
      : []),
    { type: "divider" as const },
    { key: "delete", label: "Delete", icon: <DeleteOutlined />, danger: true },
  ];

  function handleClick({ key }: { key: string }) {
    if (key === "edit") {
      // Inside a transition, isPending stays true until the edit page is
      // ready, so the three-dot button shows its spinner right away.
      startTransition(() => {
        router.push(`/admin/products/${item.id}`);
      });
    }
    if (key === "delete") onDelete(item);

    if (key === "toggle") {
      const next: ProductStatus = isActive ? "disabled" : "active";

      startTransition(async () => {
        onOptimisticStatus(item.id, next);
        try {
          await setProductStatus(item.id, next);
        } catch (err) {
          console.error("[toggle] failed", err);
        }
      });
    }
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        menu={{ items, onClick: handleClick }}
        onOpenChange={(open) => {
          if (open) router.prefetch(`/admin/products/${item.id}`);
        }}
      >
        <Button
          type="text"
          disabled={isPending}
          icon={isPending ? <LoadingOutlined /> : <MoreOutlined />}
          aria-label={`Actions for ${item.name}`}
          className="!text-aff-green-900 hover:!bg-aff-gold-400/20"
        />
      </Dropdown>
    </div>
  );
}

export function ProductTable({
  products,
  rates,
  currency,
  startIndex = 0,
}: {
  products: ProductListItem[];
  rates: RateMap;
  currency: string;
  startIndex?: number; // (page - 1) * pageSize, so numbering continues across pages
}) {
  const [deleteTarget, setDeleteTarget] = useState<ProductListItem | null>(
    null,
  );
  const [optimisticProducts, setOptimistic] = useOptimistic(
    products,
    (state, { id, status }: { id: string; status: ProductStatus }) =>
      state.map((p) => (p.id === id ? { ...p, status } : p)),
  );
  const handleOptimisticStatus = (id: string, status: ProductStatus) =>
    setOptimistic({ id, status });

  const columns: ColumnsType<ProductListItem> = useMemo(
    () => [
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
        key: "product",
        width: 260,
        render: (_, item) => (
          <div className="flex items-center gap-3">
            <Thumbnail item={item} size={44} />
            <Link
              href={`/admin/products/${item.id}`}
              title={item.name}
              className="min-w-0 max-w-[180px] truncate font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
            >
              {item.name}
            </Link>
          </div>
        ),
      },
      {
        title: "Category",
        dataIndex: "category",
        key: "category",
        render: (category: string | null) => (
          <span className="text-aff-muted">{category ?? "—"}</span>
        ),
      },
      {
        title: "Status",
        key: "status",
        render: (_, item) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <ProductStatusBadge status={item.status} />
            {item.isLowStock && <LowStockBadge />}
          </div>
        ),
      },
      {
        title: "Price",
        key: "price",
        width: 170,
        render: (_, item) => {
          const label = priceLabel(item, rates, currency);
          return (
            <span
              title={label}
              className="block max-w-[150px] truncate font-semibold tabular-nums text-aff-green-900"
            >
              {label}
            </span>
          );
        },
      },
      {
        title: "Stock",
        dataIndex: "totalStock",
        key: "stock",
        render: (stock: number) => (
          <span className="tabular-nums text-aff-green-900">{stock}</span>
        ),
      },
      {
        title: "Updated",
        dataIndex: "updatedAt",
        key: "updated",
        render: (updatedAt: string) => (
          <span className="whitespace-nowrap text-aff-muted">
            {dateFmt.format(new Date(updatedAt))}
          </span>
        ),
      },
      {
        title: "Actions",
        key: "actions",
        align: "center",
        render: (_, item) => (
          <RowActions
            item={item}
            onDelete={setDeleteTarget}
            onOptimisticStatus={handleOptimisticStatus}
          />
        ),
      },
    ],
    [startIndex, rates, currency],
  );

  return (
    <>
      <div className="aff-card">
        <Table<ProductListItem>
          rowKey="id"
          columns={columns}
          dataSource={optimisticProducts}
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
                      No products found
                    </p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Try a different search or status filter, or add your first
                      product.
                    </p>
                  </div>
                }
              />
            ),
          }}
        />
      </div>

      <DeleteProductDialog
        product={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}