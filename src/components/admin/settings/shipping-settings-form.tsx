"use client";

import { useState, useTransition } from "react";
import { Button, Input, message } from "antd";
import { CountrySelect } from "@/components/ui/country-select";
import type { ShippingSettings } from "@/lib/admin/shipping-settings";
import { saveShippingSettings } from "@/lib/admin/shipping-settings-actions";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-aff-gold-600">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 font-sans text-[12px] text-aff-muted">{hint}</p>}
    </div>
  );
}

export function ShippingSettingsForm({ initial }: { initial: ShippingSettings }) {
  const [v, setV] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [messageApi, contextHolder] = message.useMessage();

  const set = <K extends keyof ShippingSettings>(k: K, val: ShippingSettings[K]) =>
    setV((p) => ({ ...p, [k]: val }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveShippingSettings(v);
      if (res.success) messageApi.success("Shipping settings saved");
      else messageApi.error(res.error);
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {contextHolder}

      <section className="aff-card rounded-2xl border border-aff-border bg-white p-6 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-8">
        <h2 className="font-display text-[20px] font-semibold text-aff-green-900">
          Return address (FROM)
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Business name">
            <Input value={v.senderName} onChange={(e) => set("senderName", e.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Street address">
              <Input value={v.line1} onChange={(e) => set("line1", e.target.value)} />
            </Field>
          </div>
          <Field label="City">
            <Input value={v.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
          <Field label="State / province">
            <Input value={v.state} onChange={(e) => set("state", e.target.value)} />
          </Field>
          <Field label="Postal code">
            <Input value={v.postalCode} onChange={(e) => set("postalCode", e.target.value)} />
          </Field>
          <Field label="Country" hint="Also used as the country of origin on customs.">
            <CountrySelect
              value={v.countryCode}
              onChange={(c: string | undefined) => set("countryCode", c ?? "")}
              size="large"
            />
          </Field>
          <Field label="Business phone">
            <Input value={v.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="Support email">
            <Input value={v.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="aff-card rounded-2xl border border-aff-border bg-white p-6 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-8">
        <h2 className="font-display text-[20px] font-semibold text-aff-green-900">
          Customs and weight
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Contents description" hint="Printed on international labels.">
            <Input
              value={v.customsDescription}
              onChange={(e) => set("customsDescription", e.target.value)}
            />
          </Field>
          <Field label="HS code" hint="Optional. Ask your courier if unsure.">
            <Input value={v.hsCode} onChange={(e) => set("hsCode", e.target.value)} />
          </Field>
          <Field
            label="Default item weight (grams)"
            hint="Used for any product that has no weight set."
          >
            <Input
              type="number"
              min={1}
              value={v.defaultItemWeightGrams}
              onChange={(e) => set("defaultItemWeightGrams", Number(e.target.value))}
            />
          </Field>
        </div>
      </section>

      <div>
        <Button
          type="primary"
          htmlType="submit"
          loading={isPending}
          className="!h-11 !bg-aff-green-900 !px-8 !text-aff-gold-300 hover:!bg-aff-green-800"
        >
          Save settings
        </Button>
      </div>
    </form>
  );
}