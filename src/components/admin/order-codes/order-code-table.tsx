"use client";

// Admin list of single-use order codes. Same pattern as promotion-table.tsx:
// the server page passes `items`, and after any action the server calls
// revalidatePath so new props arrive. Table on large screens, cards below.
// Colours come from the Ant Design theme, so light and dark mode both work.

import { useState, useSyncExternalStore, useTransition } from "react";
import {
  Button,
  Card,
  Empty,
  Input,
  message,
  Pagination,
  Popconfirm,
  Select,
  Table,
  Tag,
  type TableProps,
} from "antd";
import dayjs from "dayjs";
import { Copy, Plus, Search } from "lucide-react";
import { cancelOrderCode } from "@/lib/admin/order-code-actions";
import type {
  OrderCodeItem,
  OrderCodeStatus,
  PartnerOption,
  VariantOption,
} from "@/lib/admin/order-code-queries";
import { OrderCodeForm } from "./order-code-form";

type Props = {
  items: OrderCodeItem[];
  partners: PartnerOption[];
  variants: VariantOption[];
};

// "expired" is display only: an active code whose expiry date has passed.
type Phase = OrderCodeStatus | "expired";

const PHASES: Record<Phase, { label: string; color: string }> = {
  active: { label: "Active", color: "success" },
  reserved: { label: "Reserved", color: "warning" },
  used: { label: "Used", color: "processing" },
  cancelled: { label: "Cancelled", color: "default" },
  expired: { label: "Expired", color: "error" },
};

const PAGE_SIZE = 10;

const formatUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const formatIdr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const subscribe = () => () => {};

export function OrderCodeTable({ items, partners, variants }: Props) {
  const [msg, msgContext] = message.useMessage();
  const [pending, startTransition] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [phase, setPhase] = useState<Phase | "all">("all");
  const [page, setPage] = useState(1);

  // Dates and expiry depend on the viewer's clock, so they are worked out
  // in the browser only. This avoids a server/client hydration mismatch.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const phaseOf = (item: OrderCodeItem): Phase =>
    isClient &&
    item.status === "active" &&
    item.expiresAt &&
    dayjs(item.expiresAt).isBefore(dayjs())
      ? "expired"
      : item.status;

  const formatDate = (value: string | null) => {
    if (!value) return "Never";
    return isClient ? dayjs(value).format("DD MMM YYYY, HH:mm") : "…";
  };

  const term = search.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      (phase === "all" || phaseOf(item) === phase) &&
      (!term ||
        [
          item.code,
          item.partnerName,
          item.productName,
          item.variantName,
          item.orderNumber ?? "",
        ].some((v) => v.toLowerCase().includes(term))),
  );

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
  );
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      msg.success("Code copied");
    } catch {
      msg.error("Could not copy. Select the code and copy it manually.");
    }
  }

  function handleCancel(id: string) {
    setCancellingId(id);
    startTransition(async () => {
      const res = await cancelOrderCode(id);
      if (res.success) msg.success("Code cancelled");
      else msg.error(res.error);
      setCancellingId(null);
    });
  }

  const renderCode = (item: OrderCodeItem) => (
    <div className="flex items-center gap-1">
      <span className="break-all font-mono text-[13px] font-semibold text-aff-gold-600">
        {item.code}
      </span>
      <Button
        type="text"
        size="small"
        icon={<Copy size={14} />}
        aria-label={`Copy code ${item.code}`}
        onClick={() => copyCode(item.code)}
      />
    </div>
  );

  const renderStatus = (item: OrderCodeItem) => {
    const { label, color } = PHASES[phaseOf(item)];
    return (
      <div>
        <Tag color={color} style={{ background: "transparent" }}>{label}</Tag>
        {item.orderNumber && (
          <div className="mt-1 break-all text-xs opacity-70">
            Order {item.orderNumber}
          </div>
        )}
      </div>
    );
  };

  const renderCancel = (item: OrderCodeItem, block = false) =>
    item.status === "active" ? (
      <Popconfirm
        title="Cancel this code?"
        description="The partner will no longer be able to use it."
        okText="Cancel code"
        
        cancelText="Keep"
        okButtonProps={{ danger: true }}
        onConfirm={() => handleCancel(item.id)}
      >
        <Button
          danger
          size="small"
          block={block}
          loading={pending && cancellingId === item.id}
          disabled={pending}
        >
          Cancel
        </Button>
      </Popconfirm>
    ) : null;

  const partnerLabel = (item: OrderCodeItem) =>
    item.partnerType === "associate"
      ? "Associate"
      : item.partnerType === "affiliate"
        ? "Affiliate"
        : "";

  const columns: TableProps<OrderCodeItem>["columns"] = [
    { title: "Code", key: "code", render: (_, item) => renderCode(item) },
    {
      title: "Pack",
      key: "pack",
      render: (_, item) => (
        <div>
          <div>{item.productName}</div>
          <div className="text-xs opacity-70">
            {item.variantName} · Qty {item.quantity}
          </div>
        </div>
      ),
    },
    {
      title: "Price",
      key: "price",
      render: (_, item) => (
        <div className="whitespace-nowrap">
          <div>{formatUsd(item.priceUsd)}</div>
          <div className="text-xs opacity-70">{formatIdr(item.priceIdr)}</div>
        </div>
      ),
    },
    {
      title: "Partner",
      key: "partner",
      render: (_, item) => (
        <div>
          <div className="text-aff-gold-600">{item.partnerName}</div>
          <div className="text-xs opacity-70 ">{partnerLabel(item)}</div>
        </div>
      ),
    },
    { title: "Status", key: "status", render: (_, item) => renderStatus(item) },
    {
      title: "Redeem before",
      key: "expires",
      render: (_, item) => formatDate(item.expiresAt),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, item) => renderCancel(item),
    },
  ];

  const empty = (
    <Empty
      description={
        items.length === 0 ? "No order codes yet" : "No codes match your filters"
      }
    />
  );

  return (
    <>
      {msgContext}

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          allowClear
          prefix={<Search size={14} />}
          placeholder="Search code, partner, pack or order"
          aria-label="Search order codes"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="sm:!max-w-xs"
        />
        <Select<Phase | "all">
          value={phase}
          aria-label="Filter by status"
          onChange={(value) => {
            setPhase(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All statuses" },
            ...(Object.keys(PHASES) as Phase[]).map((value) => ({
              value,
              label: PHASES[value].label,
            })),
          ]}
          className="w-full sm:!w-44"
        />
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => setFormOpen(true)}
          className="sm:ml-auto"
        >
          New codes
        </Button>
      </div>

      <div className="hidden lg:block">
        <Table<OrderCodeItem>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          locale={{ emptyText: empty }}
          scroll={{ x: "max-content" }}
          pagination={{
            current: currentPage,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            hideOnSinglePage: true,
          }}
        />
      </div>

      <div className="lg:hidden">
        {filtered.length === 0 ? (
          <Card>{empty}</Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pageItems.map((item) => (
              <Card key={item.id} size="small">
                <div className="flex flex-col gap-2">
                  {renderCode(item)}
                  <div>
                    <div className="font-medium">{item.productName}</div>
                    <div className="text-xs opacity-70">
                      {item.variantName} · Qty {item.quantity}
                    </div>
                  </div>
                  <div className="font-semibold">
                    {formatUsd(item.priceUsd)} · {formatIdr(item.priceIdr)}
                  </div>
                  <div className="text-xs opacity-70">
                    {item.partnerName}
                    {partnerLabel(item) && ` · ${partnerLabel(item)}`}
                    <br />
                    Redeem before: {formatDate(item.expiresAt)}
                  </div>
                  {renderStatus(item)}
                  {renderCancel(item, true)}
                </div>
              </Card>
            ))}
          </div>
        )}
        <Pagination
          className="!mt-4"
          align="center"
          current={currentPage}
          pageSize={PAGE_SIZE}
          total={filtered.length}
          onChange={setPage}
          showSizeChanger={false}
          hideOnSinglePage
        />
      </div>

      <OrderCodeForm
        open={formOpen}
        partners={partners}
        variants={variants}
        onClose={() => setFormOpen(false)}
      />
    </>
  );
}