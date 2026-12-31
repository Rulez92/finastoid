"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, AutoComplete, Button, Card, Col, Form, Input, Row, Select, Space, message } from "antd";
import { Mail } from "lucide-react";
import {
  createMaster,
  updateMaster,
  type MasterInput,
} from "@/lib/admin/master-actions";
import type {
  MasterDetail,
  MasterFieldSuggestions,
  MasterTierOption,
} from "@/lib/admin/master-queries";
import { StockistStatusBadge } from "@/components/admin/stockists/stockist-status-badge";

type Status = "active" | "inactive";

type FormValues = {
  name: string;
  email: string;
  phone: string;
  country: string;
  region: string;
  tierId?: string;
  status: Status;
  notes: string;
};

const FORM_FIELDS: (keyof FormValues)[] = [
  "name", "email", "phone", "country", "region", "tierId", "status", "notes",
];

const trimOrNull = (s?: string) => (s && s.trim() !== "" ? s.trim() : null);

const filterOption = (
  input: string,
  option?: { value?: string | number | null },
) =>
  String(option?.value ?? "").toLowerCase().includes(input.toLowerCase());

export function MasterForm({
  mode,
  master,
  suggestions,
  tiers,
}: {
  mode: "create" | "edit";
  master: MasterDetail | null;
  suggestions: MasterFieldSuggestions;
  tiers: MasterTierOption[];
}) {
  const router = useRouter();
  const [form] = Form.useForm<FormValues>();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const status: Status =
    Form.useWatch("status", form) ??
    (master?.status === "active" || !master ? "active" : "inactive");

  const initialValues: FormValues = {
    name: master?.name ?? "",
    email: master?.email ?? "",
    phone: master?.phone ?? "",
    country: master?.country ?? "",
    region: master?.region ?? "",
    tierId: master?.tierId,
    status: !master || master.status === "active" ? "active" : "inactive",
    notes: master?.notes ?? "",
  };

  function handleFinish(values: FormValues) {
    setFormError(null);

    const input: MasterInput = {
      name: values.name,
      email: values.email,
      phone: trimOrNull(values.phone),
      country: trimOrNull(values.country),
      region: trimOrNull(values.region),
      tierId: values.tierId as string,
      notes: trimOrNull(values.notes),
      status: values.status,
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createMaster(input)
          : await updateMaster(master!.id, input);

      if (result.success) {
        if (result.warning) message.warning(result.warning, 8);
        router.push("/admin/masters");
        router.refresh();
        return;
      }

      setFormError(result.error);
      const mapped = Object.entries(result.fieldErrors ?? {})
        .filter(([key]) => (FORM_FIELDS as string[]).includes(key))
        .map(([key, messages]) => ({
          name: key as keyof FormValues,
          errors: messages,
        }));
      if (mapped.length > 0) form.setFields(mapped);
    });
  }

  return (
    <Form<FormValues>
      form={form}
      layout="vertical"
      requiredMark="optional"
      initialValues={initialValues}
      onFinish={handleFinish}
      scrollToFirstError={{ behavior: "smooth", block: "center" }}
      disabled={isPending}
    >
      {formError && (
        <Alert
          type="error"
          showIcon
          closable
          message={formError}
          onClose={() => setFormError(null)}
          className="mb-4"
        />
      )}

      <Row gutter={[16, 16]} align="top">
        <Col xs={24} lg={16}>
          <Space direction="vertical" size={16} className="w-full">
            <Card title="Master details">
              <Form.Item
                label="Name"
                name="name"
                rules={[
                  { required: true, whitespace: true, message: "Enter the master's name" },
                  { max: 120, message: "Keep it under 120 characters" },
                ]}
              >
                <Input size="large" placeholder="e.g. Budi Santoso" />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: "Enter an email address" },
                      { type: "email", message: "Enter a valid email" },
                    ]}
                    extra={
                      mode === "edit"
                        ? "Email is the master's login and can't be changed here."
                        : undefined
                    }
                  >
                    <Input
                      prefix={<Mail className="h-4 w-4 text-neutral-400" strokeWidth={1.6} aria-hidden="true" />}
                      disabled={mode === "edit"}
                      placeholder="master@example.com"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="Phone" name="phone" rules={[{ max: 30, message: "Max 30 characters" }]}>
                    <Input placeholder="Optional" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item label="Country" name="country" rules={[{ max: 60, message: "Max 60 characters" }]}>
                    <AutoComplete
                      allowClear
                      options={suggestions.country.map((v) => ({ value: v }))}
                      placeholder="Pick one or type a new country"
                      filterOption={filterOption}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="Region / City" name="region" rules={[{ max: 60, message: "Max 60 characters" }]}>
                    <AutoComplete
                      allowClear
                      options={suggestions.region.map((v) => ({ value: v }))}
                      placeholder="Pick one or type a new region"
                      filterOption={filterOption}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Master tier"
                name="tierId"
                rules={[{ required: true, message: "Choose a tier" }]}
                extra={
                  <span className="text-[11px]">
                    Sets the joining bonus and the override commission this master earns.
                  </span>
                }
                className="!mb-0"
              >
                <Select
                  placeholder="Choose a tier"
                  notFoundContent="No tiers yet. Create one in Master Tiers."
                  options={tiers.map((t) => ({
                    value: t.id,
                    label: `${t.name} · $${t.joiningBonusUsd.toLocaleString("en-US")} bonus · ${t.overridePercent}% override${
                      t.status === "inactive" ? " (inactive)" : ""
                    }`,
                  }))}
                />
              </Form.Item>
            </Card>

            <Card
              title="Internal notes"
              extra={
                <span className="text-[13px] text-neutral-500">
                  Visible to admin only, never shown to the master
                </span>
              }
            >
              <Form.Item name="notes" rules={[{ max: 2000, message: "Max 2000 characters" }]} className="!mb-0">
                <Input.TextArea rows={4} showCount maxLength={2000} placeholder="Optional" style={{ borderRadius: 8 }} />
              </Form.Item>
            </Card>
          </Space>
        </Col>

        <Col xs={24} lg={8}>
          <div className="lg:sticky lg:top-4">
            <Space direction="vertical" size={16} className="w-full">
              <Card title="Account" extra={<StockistStatusBadge status={status} />}>
                <Form.Item label="Status" name="status">
                  <Select
                    options={[
                      { value: "active", label: "Active" },
                      { value: "inactive", label: "Inactive (paused, not deleted)" },
                    ]}
                  />
                </Form.Item>

                {mode === "create" && (
                  <p className="mb-4 text-[13px] leading-relaxed text-neutral-500">
                    An invite email is sent automatically when the master is
                    created, so they can set their own password and log in.
                  </p>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={() => router.push("/admin/masters")}
                    disabled={isPending}
                    style={{ width: "35%" }}
                    size="large"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isPending}
                    style={{ width: "65%" }}
                    size="large"
                  >
                    {mode === "create" ? "Create & invite" : "Save changes"}
                  </Button>
                </div>
              </Card>
            </Space>
          </div>
        </Col>
      </Row>
    </Form>
  );
}