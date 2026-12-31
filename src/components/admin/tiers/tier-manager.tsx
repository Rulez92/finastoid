"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import {
  TIER_ICON_KEYS, DEFAULT_TIER_ICON, getTierIcon, type TierIconKey,
} from "@/lib/tier-icons";
import {
  createTier,
  updateTier,
  setTierStatus,
  deleteTier,
  type TierInput,
} from "@/lib/admin/tier-actions";
import type { TierListItem } from "@/lib/admin/stockist-queries";

export function TierManager({ tiers }: { tiers: TierListItem[] }) {
  const router = useRouter();
  const [form] = Form.useForm<TierInput>();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TierListItem | null>(null);
  // Which row and which action is running, e.g. "archive:<id>" or "delete:<id>"
  const [busyKey, setBusyKey] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      name: "",
      purchaseAmount: 0,
      commissionPercent: 0,
      sortOrder: tiers.length + 1,
      
    });
    setOpen(true);
  }

  function openEdit(t: TierListItem) {
    setEditing(t);
    form.setFieldsValue({
      name: t.name,
      purchaseAmount: t.purchaseAmount,
      commissionPercent: t.commissionPercent,
      sortOrder: t.sortOrder,
            iconKey: (t.iconKey ?? undefined) as TierIconKey | undefined,
    });
    setOpen(true);
  }

  function handleFinish(values: TierInput) {
    startTransition(async () => {
      const result = editing
        ? await updateTier(editing.id, values)
        : await createTier(values);

      if (result.success) {
        message.success(editing ? "Tier updated" : "Tier created");
        setOpen(false);
        router.refresh();
        return;
      }

      message.error(result.error);
      const mapped = Object.entries(result.fieldErrors ?? {}).map(
        ([name, errors]) => ({ name: name as keyof TierInput, errors }),
      );
      if (mapped.length > 0) form.setFields(mapped);
    });
  }

  function toggleStatus(t: TierListItem) {
    if (busyKey) return;
    setBusyKey(`status:${t.id}`);
    startTransition(async () => {
      const result = await setTierStatus(
        t.id,
        t.status === "active" ? "archived" : "active",
      );
      if (result.success) {
        message.success(t.status === "active" ? "Tier archived" : "Tier restored");
        router.refresh();
      } else message.error(result.error);
      setBusyKey(null);
    });
  }

  function handleDelete(t: TierListItem) {
    if (busyKey) return;
    setBusyKey(`delete:${t.id}`);
    startTransition(async () => {
      const result = await deleteTier(t.id);
      if (result.success) {
        message.success("Tier deleted");
        router.refresh();
      } else message.error(result.error);
      setBusyKey(null);
    });
  }

  return (
    <>
      <Card
        title="Associate Tiers"
        extra={
          <Button type="primary" onClick={openCreate}>
            Add Tier
          </Button>
        }
      >
        <Table<TierListItem>
          rowKey="id"
          dataSource={tiers}
          pagination={false}
          scroll={{ x: 760 }}
          columns={[
            {
              title: "Name",
              dataIndex: "name",
              render: (name: string, t) => {
                const Icon = t.iconKey ? getTierIcon(t.iconKey) : null;
                return (
                  <Space>
                    {Icon && <Icon size={16} />}
                    {name}
                  </Space>
                );
              },
            },
            {
              title: "Purchase amount",
              dataIndex: "purchaseAmount",
              render: (v: number) => `$${v.toLocaleString("en-US")}`,
            },
            {
              title: "Commission",
              dataIndex: "commissionPercent",
              render: (v: number) => `${v}%`,
            },
            { title: "Order", dataIndex: "sortOrder" },
            { title: "Associates", dataIndex: "stockistCount" },
            {
              title: "Status",
              dataIndex: "status",
              render: (s: string) => (
                <Tag color={s === "active" ? "green" : "default"}>
                  {s === "active" ? "Active" : "Archived"}
                </Tag>
              ),
            },
            {
              title: "Actions",
              width: 260,
              render: (_, t) => (
                <Space>
                  <Button size="small" onClick={() => openEdit(t)}>
                    Edit
                  </Button>
                  <Button
                    size="small"
                    className="!min-w-[84px] justify-center"
                    onClick={() => toggleStatus(t)}
                    loading={busyKey === `status:${t.id}`}
                  >
                    {t.status === "active" ? "Archive" : "Restore"}
                  </Button>
                  <Popconfirm
                    title="Delete this tier?"
                    description="Only possible if no associate has ever used it."
                    okText="Delete"
                    onConfirm={() => handleDelete(t)}
                  >
                    <Button
                      size="small"
                      danger
                      className="!min-w-[72px] justify-center"
                      loading={busyKey === `delete:${t.id}`}
                    >
                      Delete
                    </Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
  title={editing ? `Edit ${editing.name}` : "Add Tier"}
  open={open}
  onCancel={() => setOpen(false)}
  footer={null}
  forceRender
>
        <Form<TierInput>
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          disabled={isPending}
          className="grid grid-cols-1 md:grid-cols-2 gap-x-4 content-start"
        >
          <Form.Item
            label="Tier name"
            name="name"
            rules={[{ required: true, whitespace: true, message: "Enter a Tier Name" }]}
          >
            <Input maxLength={80} placeholder="e.g. Gold" />
          </Form.Item>

          <Form.Item
            label="Tier icon"
            name="iconKey"
            rules={[{ required: true, message: "Choose an icon" }]}
          >
            <Select
              showSearch
              optionFilterProp="value"
              placeholder="Search icons"
              options={TIER_ICON_KEYS.map((key) => {
                const Icon = getTierIcon(key);
                return {
                  value: key,
                  label: (
                    <Space>
                      <Icon size={16} />
                      {key}
                    </Space>
                  ),
                };
              })}
            />
          </Form.Item>

          <Form.Item
            label="Purchase amount (USD)"
            name="purchaseAmount"
            rules={[{ required: true, message: "Enter an amount" }]}
          >
            <InputNumber min={0} className="!w-full" prefix="$" />
          </Form.Item>

          <Form.Item
            label="Commission %"
            name="commissionPercent"
            rules={[{ required: true, message: "Enter a Percentage" }]}
            tooltip="Changes only affect future verified sales."
          >
            <InputNumber min={0} max={100} className="!w-full" suffix="%" />
          </Form.Item>

          <Form.Item
            label="Display order"
            name="sortOrder"
            rules={[{ required: true, message: "Enter a number" }]}
          >
            <InputNumber min={0} max={9999} precision={0} className="!w-full" />
            
          </Form.Item>
          <Form.Item label=" " colon={false} required={false}>
            <div className="flex justify-end items-end gap-2">
  <Button onClick={() => setOpen(false)}>
    Cancel
  </Button>

  <Button
    type="primary"
    htmlType="submit"
    loading={isPending}
  >
    {editing ? "Update" : "Create Tier"}
  </Button>
</div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}