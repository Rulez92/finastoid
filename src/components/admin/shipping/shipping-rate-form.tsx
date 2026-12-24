"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Form, InputNumber, Modal, Select, Switch, message } from "antd";
import { getCountries } from "libphonenumber-js";
import { Globe } from "lucide-react";
import { Flag } from "@/components/ui/flag";
import { countryName } from "@/lib/admin/country-name";
import {
  createShippingRate,
  updateShippingRate,
} from "@/lib/admin/shipping-rate-actions";
import type { ShippingRate } from "@/lib/admin/shipping-rate-queries";

const COUNTRY_OPTIONS = [
  { value: "ZZ", label: "Rest of world" },
  ...getCountries()
    .map((code) => ({ value: code as string, label: countryName(code) }))
    .sort((a, b) => a.label.localeCompare(b.label)),
];

type Values = {
  countryCode?: string;
  priceUsd?: number | null;
  priceIdr?: number | null;
  isFree: boolean;
  active: boolean;
};

type Props = {
  open: boolean;
  rate: ShippingRate | null; // null = adding a new rate
  usedCodes: string[];
  onClose: () => void;
};

export function ShippingRateForm({ open, rate, usedCodes, onClose }: Props) {
  const router = useRouter();
  const [form] = Form.useForm<Values>();
  const [messageApi, contextHolder] = message.useMessage();
  const [isPending, startTransition] = useTransition();
  const isFree = Form.useWatch("isFree", form);

  // Fill the form every time it opens.
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      countryCode: rate?.countryCode,
      priceUsd: rate && !rate.isFree ? rate.priceUsd : null,
      priceIdr: rate?.priceIdr ?? null,
      isFree: rate?.isFree ?? false,
      active: rate?.active ?? true,
    });
  }, [open, rate, form]);

  function save(values: Values) {
    startTransition(async () => {
      const input = {
        countryCode: values.countryCode ?? "",
        priceUsd: values.priceUsd ?? 0,
        priceIdr: values.priceIdr ?? null,
        isFree: values.isFree,
        active: values.active,
      };
      const result = rate
        ? await updateShippingRate(rate.id, input)
        : await createShippingRate(input);

      if (result.success) {
        messageApi.success("Rate saved");
        onClose();
        router.refresh();
        return;
      }
      messageApi.error(result.error);
      form.setFields(
        Object.entries(result.fieldErrors ?? {}).map(([name, errors]) => ({
          name: name as keyof Values,
          errors,
        })),
      );
    });
  }

  return (
    <>
      {contextHolder}
      <Modal
        forceRender
        open={open}
        title={rate ? `Edit ${rate.countryName}` : "Add Shipping Rate"}
        okText="Save"
        confirmLoading={isPending}
        onOk={() => form.submit()}
        onCancel={onClose}
        okButtonProps={{
          className: "!bg-aff-green-900 !text-aff-gold-300 hover:!bg-aff-green-800",
        }}
      >
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
          <Form.Item
            name="countryCode"
            label="Country"
            rules={[{ required: true, message: "Choose a country" }]}
          >
            <Select
              showSearch
              size="large"
                            optionFilterProp="search"
              placeholder="Choose a country"
              options={COUNTRY_OPTIONS.map((o) => ({
                value: o.value,
                search: `${o.label} ${o.value}`,
                label: (
                  <span className="flex items-center gap-2">
                    {o.value === "ZZ" ? (
                      <Globe className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Flag code={o.value} />
                    )}
                    {o.label}
                  </span>
                ),
                disabled:
                  usedCodes.includes(o.value) && o.value !== rate?.countryCode,
              }))}
            />
          </Form.Item>

          <Form.Item name="isFree" label="Free Delivery" valuePropName="checked">
            <Switch />
          </Form.Item>

          {!isFree && (
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Form.Item
                name="priceUsd"
                label="Price in USD"
                rules={[{ required: true, message: "Enter a USD price" }]}
              >
                <InputNumber
                  prefix="$"
                  min={0}
                  max={1000}
                  precision={2}
                  size="large"
                  className="!w-full"
                />
              </Form.Item>
              <Form.Item
                name="priceIdr"
                label="Price in IDR"
                rules={[{ required: true, message: "Enter an IDR price" }]}
              >
                <InputNumber
                  prefix="Rp"
                  min={0}
                  max={20000000}
                  precision={0}
                  size="large"
                  className="!w-full"
                />
              </Form.Item>
            </div>
          )}

          <Form.Item name="active" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}