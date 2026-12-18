


"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Dropdown,
  Empty,
  message,
  Table,
  Tooltip,
  type MenuProps,
  type TableColumnsType,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  LoadingOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { cn } from "@/lib/utils";
import type {
  AffiliateListItem,
  AffiliateStatus,
} from "@/lib/admin/affiliate-queries";
import {
  inviteAffiliateUser,
  setAffiliateStatus,
} from "@/lib/admin/affiliate-actions";
import { AffiliateStatusBadge } from "@/components/admin/affiliates/affiliate-status-badge";
import { DeleteAffiliateDialog } from "./delete-affiliate-dialog";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function AffiliateTable({
  affiliates,
  page,
  pageSize,
}: {
  affiliates: AffiliateListItem[];
  page: number;
  pageSize: number;
}) {
  const startIndex = (page - 1) * pageSize;
  const [deleteTarget, setDeleteTarget] = useState<AffiliateListItem | null>(
    null,
  );

  const columns: TableColumnsType<AffiliateListItem> = [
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
      title: "Affiliate",
      dataIndex: "name",
      render: (_, item) => (
        <div className="min-w-0">
          <Link
            href={`/admin/affiliates/${item.id}`}
            className="block truncate font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:text-aff-gold-600"
          >
            {item.name}
          </Link>
          <p className="truncate font-sans text-[12px] text-aff-muted">
            {item.email}
          </p>
          {!item.profileComplete && <ProfileIncompleteHint />}
          {!item.bankComplete && <BankMissingHint />}
        </div>
      ),
    },
    {
      title: "Associate",
      dataIndex: "stockistName",
      render: (_, item) => <StockistCell item={item} />,
    },
    {
      title: "Commission",
      dataIndex: "commissionPercent",
      render: (_, item) => (
        <div>
          <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
            {item.commissionPercent}%
          </span>
          <p className="font-sans text-[11px] text-aff-muted">
            {item.commissionTier}
          </p>
        </div>
      ),
    },
    {
      title: "Discount",
      dataIndex: "discountPercent",
      render: (_, item) => (
        <span className="font-sans text-[13px] tabular-nums text-aff-green-900">
          {item.discountPercent > 0 ? `${item.discountPercent}%` : "—"}
        </span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 120,
      render: (_, item) => <AffiliateStatusBadge status={item.status} />,
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      width: 120,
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
        <Table<AffiliateListItem>
          columns={columns}
          dataSource={affiliates}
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
                    <p className="m-0 font-medium text-aff-green-900">
                      No affiliates found
                    </p>
                    <p className="m-0 text-[13px] text-aff-muted">
                      Try a different search or filter, or add your first
                      affiliate.
                    </p>
                  </div>
                }
              />
            ),
          }}
        />
      </div>

      <DeleteAffiliateDialog
        affiliate={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                         */
/* ------------------------------------------------------------------ */

// Shown until the affiliate fills in phone + country from their own
// dashboard settings. The admin never has to enter these.
function ProfileIncompleteHint() {
  return (
    <Tooltip title="The affiliate hasn't completed their profile (phone, country) yet">
      <span className="mt-0.5 inline-block font-sans text-[11px] text-aff-muted">
        Profile incomplete
      </span>
    </Tooltip>
  );
}

// Shown until the affiliate saves their bank details from their dashboard.
function BankMissingHint() {
  return (
    <Tooltip title="The affiliate hasn't added their bank details yet">
      <span className="mt-0.5 block font-sans text-[11px] text-aff-muted">
        Bank details missing
      </span>
    </Tooltip>
  );
}

function StockistCell({ item }: { item: AffiliateListItem }) {
  if (!item.stockistId || !item.stockistName) {
    return (
      <span className="font-sans text-[13px] text-aff-muted">Unassigned</span>
    );
  }
  return (
    <Link
      href={`/admin/associates/${item.stockistId}`}
      className="font-sans text-[13px] text-aff-green-900 transition-colors hover:text-aff-gold-600"
    >
      {item.stockistName}
    </Link>
  );
}

function InviteButton({ item }: { item: AffiliateListItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function resend() {
    startTransition(async () => {
      // Only the id is sent; the server reads name/email from the database.
      const result = await inviteAffiliateUser(item.id);
      if (result.success) {
        message.success(`Invite sent to ${item.email}`);
        router.refresh();
      } else {
        message.error(result.error ?? "Could not send the invite");
      }
    });
  }

  return (
    <Tooltip title="No login yet — click to send the invite email">
      <button
        type="button"
        onClick={resend}
        disabled={isPending}
        className={cn(
          "cursor-pointer font-sans text-[12px] text-aff-gold-600 underline decoration-dotted underline-offset-2 transition-colors hover:text-aff-green-900",
          isPending && "opacity-50",
        )}
      >
        {isPending ? "Sending..." : "Resend invite"}
      </button>
    </Tooltip>
  );
}

function StatusToggle({ item }: { item: AffiliateListItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next: AffiliateStatus =
      item.status === "active" ? "inactive" : "active";
    startTransition(async () => {
      const result = await setAffiliateStatus(item.id, next);
      if (result.success) router.refresh();
      else message.error(result.error);
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className={cn(
        "cursor-pointer font-sans text-[12px] text-aff-muted underline decoration-dotted underline-offset-2 transition-colors hover:text-aff-green-900",
        isPending && "opacity-50",
      )}
    >
      {item.status === "active" ? "Deactivate" : "Reactivate"}
    </button>
  );
}

function RowActions({
  item,
  onDelete,
}: {
  item: AffiliateListItem;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const items: MenuProps["items"] = [
    { key: "edit", label: "Edit",  icon: isPending ? <LoadingOutlined spin /> : <EditOutlined />, },
    { type: "divider" as const },
    { key: "delete", label: "Delete", icon: <DeleteOutlined />, danger: true },
  ];

  function handleClick({ key }: { key: string }) {
    if (key === "edit") {
      startTransition(() => {
        router.push(`/admin/affiliates/${item.id}`);
      });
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
          if (open) router.prefetch(`/admin/affiliates/${item.id}`);
        }}
      >
        <Button
          type="text"
          disabled={isPending}
          icon={isPending ? <LoadingOutlined spin /> : <MoreOutlined />}
          aria-label={`Actions for ${item.name}`}
          className="!text-aff-green-900 hover:!bg-aff-gold-400/20"
        />
      </Dropdown>
    </div>
  );
}