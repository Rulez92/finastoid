"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tag, message,
} from "antd";
import {
  TIER_ICON_KEYS, DEFAULT_TIER_ICON, getTierIcon, type TierIconKey,
} from "@/lib/tier-icons";
import {
  createMasterTier,
  updateMasterTier,
  setMasterTierStatus,
  deleteMasterTier,
  type MasterTierInput,
} from "@/lib/admin/master-tier-actions";
import type { MasterTierListItem } from "@/lib/admin/master-queries";

const usd = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

export function MasterTierManager({ tiers }: { tiers: MasterTierListItem[] }) {
  const router = useRouter();
  const [form] = Form.useForm<MasterTierInput>();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MasterTierListItem | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      name: "",
      joiningBonusUsd: 0,
      overridePercent: 0,
      sortOrder: tiers.length + 1,
      iconKey: DEFAULT_TIER_ICON,
    });
    setOpen(true);
  }

  function openEdit(t: MasterTierListItem) {
    setEditing(t);
    form.setFieldsValue({
      name: t.name,
      joiningBonusUsd: t.joiningBonusUsd,
      overridePercent: t.overridePercent,
      sortOrder: t.sortOrder,
      iconKey: t.iconKey as TierIconKey,
    });
    setOpen(true);
  }

  function handleFinish(values: MasterTierInput) {
    startTransition(async () => {
      const result = editing
        ? await updateMasterTier(editing.id, values)
        : await createMasterTier(values);

      if (result.success) {
        message.success(editing ? "Tier updated" : "Tier created");
        setOpen(false);
        router.refresh();
        return;
      }
      message.error(result.error);
      const mapped = Object.entries(result.fieldErrors ?? {}).map(
        ([name, errors]) => ({ name: name as keyof MasterTierInput, errors }),
      );
      if (mapped.length > 0) form.setFields(mapped);
    });
  }

  function toggleStatus(t: MasterTierListItem) {
    if (busyKey) return;
    setBusyKey(`status:${t.id}`);
    startTransition(async () => {
      const result = await setMasterTierStatus(
        t.id,
        t.status === "active" ? "inactive" : "active",
      );
      if (result.success) {
        message.success(t.status === "active" ? "Tier deactivated" : "Tier activated");
        router.refresh();
      } else message.error(result.error);
      setBusyKey(null);
    });
  }

  function handleDelete(t: MasterTierListItem) {
    if (busyKey) return;
    setBusyKey(`delete:${t.id}`);
    startTransition(async () => {
      const result = await deleteMasterTier(t.id);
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
        title="Master Tiers"
        extra={<Button type="primary" onClick={openCreate}>Add Tier</Button>}
      >
        <Table<MasterTierListItem>
          rowKey="id"
          dataSource={tiers}
          pagination={false}
          scroll={{ x: 820 }}
          columns={[
            {
              title: "Name",
              dataIndex: "name",
              render: (name: string, t) => {
                const Icon = getTierIcon(t.iconKey);
                return (
                  <Space>
                    <Icon size={16} />
                    {name}
                  </Space>
                );
              },
            },
            {
              title: "Joining bonus",
              dataIndex: "joiningBonusUsd",
              render: (v: number) => usd(v),
            },
            {
              title: "Override",
              dataIndex: "overridePercent",
              render: (v: number) => `${v}%`,
            },
            { title: "Order", dataIndex: "sortOrder" },
            { title: "Masters", dataIndex: "masterCount" },
            {
              title: "Status",
              dataIndex: "status",
              render: (s: string) => (
                <Tag color={s === "active" ? "green" : "default"}>
                  {s === "active" ? "Active" : "Inactive"}
                </Tag>
              ),
            },
            {
              title: "Actions",
              width: 280,
              render: (_, t) => (
                <Space>
                  <Button size="small" onClick={() => openEdit(t)}>Edit</Button>
                  <Button
                    size="small"
                    className="!min-w-[96px] justify-center"
                    onClick={() => toggleStatus(t)}
                    loading={busyKey === `status:${t.id}`}
                  >
                    {t.status === "active" ? "Deactivate" : "Activate"}
                  </Button>
                  <Popconfirm
                    title="Delete this tier?"
                    description="Only possible if no master has ever used it."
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
        title={editing ? `Edit ${editing.name}` : "Add Master Tier"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText={editing ? "Save changes" : "Create Tier"}
        confirmLoading={isPending}
        forceRender
      >
        <Form<MasterTierInput>
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          disabled={isPending}
        >
          <Form.Item
            label="Tier name"
            name="name"
            rules={[{ required: true, whitespace: true, message: "Enter a tier name" }]}
          >
            <Input maxLength={80} placeholder="e.g. Master Gold" />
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
            label="Joining Bonus (USD)"
            name="joiningBonusUsd"
            rules={[{ required: true, message: "Enter an amount" }]}
            extra={<span className="text-[11px]">Paid once for each associate who joins this master.</span>}
          >
            <InputNumber min={0} max={1000000} precision={2} className="!w-full" prefix="$" />
          </Form.Item>

          <Form.Item
            label="Override commission %"
            name="overridePercent"
            rules={[{ required: true, message: "Enter a percentage" }]}
            extra={
              <span className="text-[11px]">
                Paid on every verified sale of his associates and their affiliates.
                Changes only affect future sales.
              </span>
            }
          >
            <InputNumber min={0} max={100} precision={2} className="!w-full" suffix="%" />
          </Form.Item>

          <Form.Item
            label="Display order"
            name="sortOrder"
            rules={[{ required: true, message: "Enter a number" }]}
          >
            <InputNumber min={0} max={9999} precision={0} className="!w-full" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}