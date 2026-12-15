"use client";

// Generate single-use order codes for one partner, in an Ant Design Modal.
// Same pattern as promotion-form.tsx. Colours come from the Ant Design theme,
// so light and dark mode both work.
// Browser checks are for convenience only. The server action and the
// database check again.

import { useTransition } from "react";
import {
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  Button,
  message,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import {
  createOrderCodes,
  type CreateOrderCodesInput,
} from "@/lib/admin/order-code-actions";
import type {
  PartnerOption,
  VariantOption,
} from "@/lib/admin/order-code-queries";

type FormValues = {
  assignedTo?: string;
  variantId?: string;
  quantity: number | null;
  priceUsd: number | null;
  priceIdr: number | null;
  count: number | null;
  expiresAt?: Dayjs | null;
};

type Props = {
  open: boolean;
  partners: PartnerOption[];
  variants: VariantOption[];
  onClose: () => void;
};

const DATE_FORMAT = "DD MMM YYYY, HH:mm";

const initialValues: FormValues = {
  quantity: null,
  priceUsd: null,
  priceIdr: null,
  count: 1,
  expiresAt: null,
};

const formatUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const formatIdr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export function OrderCodeForm({ open, partners, variants, onClose }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [msg, msgContext] = message.useMessage();
  const [pending, startTransition] = useTransition();

  const variantId = Form.useWatch("variantId", form);
  const quantity = Form.useWatch("quantity", form);
  const variant = variants.find((v) => v.id === variantId);

  // Shown only as a guide, so admin can compare with the code price.
  const regularPrice =
    variant && quantity
      ? [
          formatUsd(variant.priceUsd * quantity),
          variant.priceIdr != null
            ? formatIdr(variant.priceIdr * quantity)
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : null;

  const lowStock = !!variant && !!quantity && quantity > variant.stock;

  function handleFinish(values: FormValues) {
    const payload: CreateOrderCodesInput = {
      assignedTo: values.assignedTo!,
      variantId: values.variantId!,
      quantity: values.quantity!,
      priceUsd: values.priceUsd!,
      priceIdr: values.priceIdr!,
      count: values.count!,
      expiresAt: values.expiresAt ? values.expiresAt.toISOString() : null,
    };

    startTransition(async () => {
      const res = await createOrderCodes(payload);

      if (!res.success) {
        if (res.fieldErrors) {
          form.setFields(
            Object.entries(res.fieldErrors).map(([name, errors]) => ({
              name: name as keyof FormValues,
              errors,
            })),
          );
        }
        msg.error(res.error);
        return;
      }

      const made = res.codes?.length ?? 0;
      msg.success(`${made} code${made === 1 ? "" : "s"} created`);
      onClose();
    });
  }

  return (
    <>
      {msgContext}
      <Modal
        open={open}
        title="New order codes"
        onCancel={pending ? undefined : onClose}
        footer={null}
        destroyOnHidden
        afterClose={() => form.resetFields()}
        maskClosable={!pending}
        width="min(600px, calc(100vw - 32px))"
        style={{ top: 16 }}
      >
        <Form<FormValues>
          form={form}
          layout="vertical"
          initialValues={initialValues}
          onFinish={handleFinish}
          disabled={pending}
          requiredMark={false}
        >
          <Form.Item
            name="assignedTo"
            label="Partner"
            rules={[{ required: true, message: "Select a partner" }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Search affiliate or associate"
              options={partners.map((p) => ({
                value: p.profileId,
                label: `${p.name} · ${p.type === "associate" ? "Associate" : "Affiliate"} · ${p.email}`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="variantId"
            label="Product pack"
            rules={[{ required: true, message: "Select a pack" }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Search product"
              options={variants.map((v) => ({
                value: v.id,
                label: `${v.productName} · ${v.variantName} (${v.stock} in stock)`,
              }))}
            />
          </Form.Item>

          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <Form.Item
              name="quantity"
              label="Quantity per code"
              rules={[{ required: true, message: "Enter a quantity" }]}
              validateStatus={lowStock ? "warning" : undefined}
              extra={
                lowStock
                  ? `Only ${variant.stock} in stock. Redeeming will fail until restocked.`
                  : undefined
              }
            >
              <InputNumber<number>
                min={1}
                max={10000}
                precision={0}
                inputMode="numeric"
                style={{ width: "100%" }}
                placeholder="e.g. 20"
              />
            </Form.Item>

            <Form.Item
              name="count"
              label="Number of codes"
              rules={[{ required: true, message: "Enter how many codes" }]}
              extra="Each code works once."
            >
              <InputNumber<number>
                min={1}
                max={50}
                precision={0}
                inputMode="numeric"
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              name="priceUsd"
              label="Total price (USD)"
              rules={[{ required: true, message: "Enter the USD price" }]}
            >
              <InputNumber<number>
                min={0.01}
                precision={2}
                prefix="$"
                inputMode="decimal"
                style={{ width: "100%" }}
                placeholder="e.g. 400"
              />
            </Form.Item>

            <Form.Item
              name="priceIdr"
              label="Total price (IDR)"
              rules={[{ required: true, message: "Enter the IDR price" }]}
            >
              <InputNumber<number>
                min={1}
                precision={0}
                prefix="Rp"
                inputMode="numeric"
                style={{ width: "100%" }}
                formatter={(v) =>
                  `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                }
                parser={(v) => Number((v ?? "").replace(/\D/g, ""))}
                placeholder="e.g. 6.500.000"
              />
            </Form.Item>
          </div>

          {regularPrice && (
            <p className="-mt-2 mb-4 break-words text-xs opacity-70">
              Regular price for {quantity}: {regularPrice}
            </p>
          )}

          <Form.Item name="expiresAt" label="Redeem before (optional)">
            <DatePicker
              showTime={{ format: "HH:mm" }}
              format={DATE_FORMAT}
              needConfirm={false}
              disabledDate={(d) => d.isBefore(dayjs().startOf("day"))}
              style={{ width: "100%" }}
              placeholder="Never expires"
            />
          </Form.Item>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={pending}>
              Generate codes
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}