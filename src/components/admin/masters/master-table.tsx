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
import { DeleteOutlined, EditOutlined, MoreOutlined } from "@ant-design/icons";
import { cn } from "@/lib/utils";
import type { MasterListItem, MasterStatus } from "@/lib/admin/master-queries";
import { setMasterStatus, inviteMasterUser } from "@/lib/admin/master-actions";
import { StockistStatusBadge } from "@/components/admin/stockists/stockist-status-badge";
import { DeleteMasterDialog } from "./delete-master-dialog";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const usd = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

function locationLabel(item: MasterListItem) {
  return [item.region, item.country].filter(Boolean).join(", ") || "—";
}

export function MasterTable({
  masters,
  page,
  pageSize,
}: {
  masters: MasterListItem[];
  page: number;
  pageSize: number;
}) {
  const startIndex = (page - 1) * pageSize;
  const [deleteTarget, setDeleteTarget] = useState<MasterListItem | null>(null);

  const columns: TableColumnsType<MasterListItem> = [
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
      title: "Master",
      dataIndex: "name",
      render: (_, item) => (
        <div className="min-w-0">
          <Link
            href={`/admin/masters/${item.id}`}
            className="block truncate font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
          >
            {item.name}
          </Link>
          <p className="truncate font-sans text-[12px] text-aff-muted">{item.email}</p>
        </div>
      ),
    },
    {
      title: "Location",
      dataIndex: "region",
      render: (_, item) => (
        <span className="font-sans text-[13px] text-aff-muted">{locationLabel(item)}</span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, item) => <StockistStatusBadge status={item.status} />,
    },
    {
      title: "Associates",
      dataIndex: "associateCount",
      align: "right",
      render: (_, item) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {item.associateCount}
        </span>
      ),
    },
    {
      title: "Tier",
      dataIndex: "tierName",
      render: (_, item) => (
        <div>
          <p className="font-sans text-[13px] text-aff-green-900">{item.tierName}</p>
          <p className="font-sans text-[12px] tabular-nums text-aff-muted">
            {usd(item.joiningBonusUsd)} bonus · {item.overridePercent}% override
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
          {item.hasAccount ? <StatusToggle item={item} /> : <InviteButton item={item} />}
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
        <Table<MasterListItem>
          columns={columns}
          dataSource={masters}
          rowKey="id"
          pagination={false}
          className="aff-orders-table"
          scroll={{ x: 900 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <p className="m-0 font-medium text-aff-green-900">No masters found</p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Try a different search or status filter, or add your first master.
                    </p>
                  </div>
                }
              />
            ),
          }}
        />
      </div>

      <DeleteMasterDialog master={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  );
}

function InviteButton({ item }: { item: MasterListItem }) {
  const router = useRouter();
  const { message } = App.useApp();
  const [isPending, startTransition] = useTransition();

  function resend() {
    startTransition(async () => {
      const result = await inviteMasterUser(item.id, item.name, item.email);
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
        style={{ cursor: "pointer" }}
      >
        {isPending ? "Sending..." : "Resend invite"}
      </button>
    </Tooltip>
  );
}

function StatusToggle({ item }: { item: MasterListItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next: MasterStatus = item.status === "active" ? "inactive" : "active";
    startTransition(async () => {
      const result = await setMasterStatus(item.id, next);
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
      style={{ cursor: "pointer" }}
    >
      {item.status === "active" ? "Deactivate" : "Reactivate"}
    </button>
  );
}

function RowActions({
  item,
  onDelete,
}: {
  item: MasterListItem;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  const items: MenuProps["items"] = [
    { key: "edit", label: "Edit", icon: <EditOutlined /> },
    { type: "divider" as const },
    { key: "delete", label: "Delete", icon: <DeleteOutlined />, danger: true },
  ];

  function handleClick({ key }: { key: string }) {
    if (key === "edit") {
      setIsNavigating(true);
      router.push(`/admin/masters/${item.id}`);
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
          if (open) router.prefetch(`/admin/masters/${item.id}`);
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