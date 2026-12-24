"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Empty, Popconfirm, Table, message, type TableColumnsType } from "antd";
import { Globe, Pencil, Plus, Trash2 } from "lucide-react";
import type { CountryCode } from "libphonenumber-js";
import { Flag } from "@/components/ui/flag";
import { deleteShippingRate } from "@/lib/admin/shipping-rate-actions";
import type { ShippingRate } from "@/lib/admin/shipping-rate-queries";
import { ShippingRateForm } from "@/components/admin/shipping/shipping-rate-form";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const CARD =
  "rounded-2xl border border-aff-border bg-white shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)]";

function Country({ rate }: { rate: ShippingRate }) {
  return (
    <span className="flex min-w-0 items-center gap-2 font-sans text-[14px] font-medium text-aff-green-900">
      {rate.countryCode === "ZZ" ? (
        <Globe className="h-4 w-4 shrink-0 text-aff-gold-600" aria-hidden="true" />
      ) : (
        <Flag code={rate.countryCode as CountryCode} />
      )}
      <span className="truncate">{rate.countryName}</span>
    </span>
  );
}

function Price({ rate }: { rate: ShippingRate }) {
  if (rate.isFree) {
    return (
      <span className="rounded-full bg-aff-gold-300 px-2.5 py-0.5 font-sans text-[12px] font-semibold text-aff-green-900">
        Free Delivery
      </span>
    );
  }
  return (
    <span className="font-sans text-[14px] tabular-nums text-aff-green-900">
      {usd.format(rate.priceUsd)}
      <span className="block text-[12px] text-aff-muted">
        {rate.priceIdr === null ? "No IDR price" : idr.format(rate.priceIdr)}
      </span>
    </span>
  );
}

function Status({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-sans text-[13px] text-aff-muted">
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${active ? "bg-[#2F9E6B]" : "bg-[#C8553D]"}`}
      />
      {active ? "Active" : "Disabled"}
    </span>
  );
}

export function ShippingRatesTable({ rates }: { rates: ShippingRate[] }) {
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ShippingRate | null>(null);

  function openForm(rate: ShippingRate | null) {
    setEditing(rate);
    setOpen(true);
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteShippingRate(id);
      if (result.success) {
        messageApi.success("Rate deleted");
        router.refresh();
      } else messageApi.error(result.error);
    });
  }

  const actions = (rate: ShippingRate) => (
    <div className="flex gap-2">
      <Button
        icon={<Pencil className="h-4 w-4" />}
        onClick={() => openForm(rate)}
        aria-label={`Edit ${rate.countryName}`}
      />
      <Popconfirm
        title={`Delete ${rate.countryName}?`}
        description="Old orders keep their saved shipping amount."
        okText="Delete"
        okButtonProps={{ danger: true }}
        onConfirm={() => remove(rate.id)}
      >
        <Button
          danger
          disabled={isPending}
          icon={<Trash2 className="h-4 w-4" />}
          aria-label={`Delete ${rate.countryName}`}
        />
      </Popconfirm>
    </div>
  );

  const columns: TableColumnsType<ShippingRate> = [
    { title: "Country", key: "country", render: (_, r) => <Country rate={r} /> },
    { title: "Shipping price", key: "price", render: (_, r) => <Price rate={r} /> },
    { title: "Status", key: "status", render: (_, r) => <Status active={r.active} /> },
    { title: "Actions", key: "actions", width: 120, render: (_, r) => actions(r) },
  ];

  return (
    <div className="flex flex-col gap-4">
      {contextHolder}

      <div className="flex justify-end">
        <Button
          type="primary"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => openForm(null)}
          className="!h-10 w-full !bg-aff-green-900 !text-aff-gold-300 hover:!bg-aff-green-800 sm:w-auto"
        >
          Add rate
        </Button>
      </div>

      {/* Tablet and desktop: table */}
      <div className={`${CARD} hidden overflow-hidden md:block`}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={rates}
          pagination={{ pageSize: 20, hideOnSinglePage: true }}
        />
      </div>

      {/* Phones: one card per country */}
      <div className="flex flex-col gap-3 md:hidden">
        {rates.length === 0 ? (
          <div className={`${CARD} p-6`}>
            <Empty description="No shipping rates yet" />
          </div>
        ) : (
          rates.map((r) => (
            <div key={r.id} className={`${CARD} flex flex-col gap-3 p-4`}>
              <div className="flex items-center justify-between gap-3">
                <Country rate={r} />
                <Status active={r.active} />
              </div>
              <div className="flex items-end justify-between gap-3">
                <Price rate={r} />
                {actions(r)}
              </div>
            </div>
          ))
        )}
      </div>

      <ShippingRateForm
        open={open}
        rate={editing}
        usedCodes={rates.map((r) => r.countryCode)}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}