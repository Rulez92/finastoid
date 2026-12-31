"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  App,
  Button,
  Dropdown,
  Empty,
  Table,
  Tooltip,
  type MenuProps,
  type TableColumnsType,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
    LoadingOutlined,
} from "@ant-design/icons";
import { cn } from "@/lib/utils";
import type {
  StockistListItem,
  StockistStatus,
} from "@/lib/admin/stockist-queries";
import {
  setStockistStatus,
  inviteStockistUser,
} from "@/lib/admin/stockist-actions";
import { StockistStatusBadge } from "@/components/admin/stockists/stockist-status-badge";
import { DeleteStockistDialog } from "./delete-stockist-dialog";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function locationLabel(item: StockistListItem) {
  return [item.region, item.country].filter(Boolean).join(", ") || "—";
}

export function StockistTable({
  stockists,
  page,
  pageSize,
}: {
  stockists: StockistListItem[];
  page: number;
  pageSize: number;
}) {
  const startIndex = (page - 1) * pageSize;
  const [deleteTarget, setDeleteTarget] = useState<StockistListItem | null>(
    null,
  );

  // if (stockists.length === 0) {
  //   return (
  //     <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-white py-16 text-center">
  //       <Store
  //         className="h-6 w-6 text-warm-gray"
  //         strokeWidth={1.4}
  //         aria-hidden="true"
  //       />
  //       <p className="mt-3 font-sans text-[14px] text-espresso">
  //         No stockists found
  //       </p>
  //       <p className="mt-1 max-w-xs font-sans text-[13px] text-warm-gray">
  //         Try a different search or status filter, or add your first stockist.
  //       </p>
  //     </div>
  //   );
  // }

  const columns: TableColumnsType<StockistListItem> = [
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
      title: "Associates",
      dataIndex: "name",
      render: (_, item) => (
        <div className="min-w-0">
          <Link
            href={`/admin/associates/${item.id}`}
            className="block truncate font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
          >
            {item.name}
          </Link>
          <p className="truncate font-sans text-[12px] text-aff-muted">
            {item.email}
          </p>
        </div>
      ),
    },
    {
      title: "Master",
      dataIndex: "masterName",
      render: (_, item) => (
        <span className="font-sans text-[13px] text-aff-muted">
          {item.masterName ?? "—"}
        </span>
      ),
    },
    {
      title: "Location",
      dataIndex: "region",
      render: (_, item) => (
        <span className="font-sans text-[13px] text-aff-muted">
          {locationLabel(item)}
        </span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, item) => <StockistStatusBadge status={item.status} />,
    },
    {
      title: "Affiliates",
      dataIndex: "affiliateCount",
      align: "right",
      render: (_, item) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {item.affiliateCount}
        </span>
      ),
    },
    {
      title: "Tier",
      dataIndex: "tierName",
      render: (_, item) => (
        <div>
          <p className="font-sans text-[13px] text-aff-green-900">
            {item.tierName}
          </p>
          <p className="font-sans text-[12px] tabular-nums text-aff-muted">
            {item.commissionPercent}% commission
          </p>
        </div>
      ),
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      render: (_, item) => (
        <div>
          <p className="whitespace-nowrap font-sans text-[13px] text-aff-muted">
            {dateFmt.format(new Date(item.updatedAt))}
          </p>
          {item.hasAccount ? (
            <StatusToggle item={item} />
          ) : (
            <InviteButton item={item} />
          )}
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, item) => (
        <RowActions item={item} onDelete={() => setDeleteTarget(item)} />
      ),
    },
  ];

  return (
    <>
      <div className="aff-card">
        <Table<StockistListItem>
          columns={columns}
          dataSource={stockists}
          rowKey="id"
          pagination={false}
          className="aff-orders-table"
          scroll={{ x: 1050 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <p className="m-0 font-medium text-aff-green-900">
                      No associates found
                    </p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Try a different search or status filter, or add your
                      first associate.
                    </p>
                  </div>
                }
              />
            ),
          }}
        />
      </div>

      <DeleteStockistDialog
        stockist={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}

function InviteButton({ item }: { item: StockistListItem }) {
  const router = useRouter();
  const { message } = App.useApp();
  const [isPending, startTransition] = useTransition();

  function resend() {
    startTransition(async () => {
      const result = await inviteStockistUser(item.id, item.name, item.email);
      if (result.success) {
        message.success(`Invite sent to ${item.email}`);
        router.refresh();
      } else {
        message.error(result.error ?? "Could not send the invite");
      }
    });
  }

  return (
    <Tooltip title="No login yet — click to resend the invite email">
      <button
        type="button"
        onClick={resend}
        disabled={isPending}
        className={cn(
          "font-sans text-[12px] text-aff-gold-600 underline decoration-dotted underline-offset-2 transition-colors hover:text-aff-green-900",
          isPending && "opacity-50",
        )}
        style={{
          cursor: "pointer",
        }}
      >
        {isPending ? "Sending..." : "Resend invite"}
      </button>
    </Tooltip>
  );
}

function StatusToggle({ item }: { item: StockistListItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  //   if (item.status === "deleted") return null;

  function toggle() {
    const next: StockistStatus =
      item.status === "active" ? "inactive" : "active";
    startTransition(async () => {
      const result = await setStockistStatus(item.id, next);
      if (result.success) router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className={cn(
        "font-sans text-[12px] text-aff-muted underline decoration-dotted underline-offset-2 transition-colors hover:text-aff-green-900",
        isPending && "opacity-50",
      )}
      style={{
        cursor: "pointer",
      }}
    >
      {item.status === "active" ? "Deactivate" : "Reactivate"}
    </button>
  );
}

function RowActions({
  item,
  onDelete,
}: {
  item: StockistListItem;
  onDelete: () => void;
}) {
  const router = useRouter();
    const [isNavigating, setIsNavigating] = useState(false);

  const items: MenuProps["items"] = [
    {
      key: "edit",
      label: "Edit",
       icon: <EditOutlined />,
    },
    { type: "divider" as const },
    { key: "delete", label: "Delete", icon: <DeleteOutlined />, danger: true },
  ];

  function handleClick({ key }: { key: string }) {
   if (key === "edit") {
      setIsNavigating(true);
      router.push(`/admin/associates/${item.id}`);
    }
    if (key === "delete") onDelete();
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        menu={{ items, onClick: handleClick }}
        onOpenChange={(open) => {
          if (open) router.prefetch(`/admin/associates/${item.id}`);
        }}
      >
        <Button
          type="text"
           loading={isNavigating}
          icon={<MoreOutlined />}
          aria-label={`Actions for ${item.name}`}
          className="!text-aff-green-900 hover:!bg-aff-gold-400/20"
        />
      </Dropdown>
    </div>
  );
}

