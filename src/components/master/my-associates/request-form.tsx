"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Col,
  Form,
  Input,
  Row,
  Select,
  Upload,
  message,
  type UploadFile,
} from "antd";
import { Send, Upload as UploadIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client"; // your browser client helper
import { submitMasterAssociateRequest } from "@/lib/master/associate-requests-actions";
import type { AssociateTierOption } from "@/lib/master/associate-requests-queries";
import { PhoneInput, phoneRule } from "@/components/ui/phone-input";

const BUCKET = "master-associate-proofs";
const MAX_BYTES = 10 * 1024 * 1024; // same limit as the bucket

// Safe file name from the file type, never from what the user typed.
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

type FormValues = {
  associateName?: string;
  associateEmail?: string;
  associatePhone?: string;
  tierId?: string;
  proof?: UploadFile[];
  note?: string;
};

export function RequestForm({
  masterId,
  tiers,
}: {
  masterId: string;
  tiers: AssociateTierOption[];
}) {
  const [form] = Form.useForm<FormValues>();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [phoneKey, setPhoneKey] = useState(0);

  function beforeUpload(file: File) {
    if (!EXT[file.type]) {
      message.error("Upload a JPG, PNG, WebP or PDF file.");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_BYTES) {
      message.error("The file must be 10 MB or smaller.");
      return Upload.LIST_IGNORE;
    }
    return false; // keep it in the form; it is uploaded on submit
  }

  function onFinish(values: FormValues) {
    setFormError(null);

    const file = values.proof?.[0]?.originFileObj;
    if (!file) {
      form.setFields([
        { name: "proof", errors: ["Upload the payment screenshot"] },
      ]);
      return;
    }

    startTransition(async () => {
      const requestId = crypto.randomUUID();
      const path = `${masterId}/${requestId}/proof.${EXT[file.type]}`;

      // 1) Upload the screenshot into this master's own folder.
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        setFormError("The screenshot could not be uploaded. Please try again.");
        return;
      }

      // 2) Save the request. The database checks the file and every field.
      const result = await submitMasterAssociateRequest({
        requestId,
        associateName: values.associateName ?? "",
        associateEmail: values.associateEmail ?? "",
        associatePhone: values.associatePhone ?? "",
        tierId: values.tierId ?? "",
        proofPath: path,
        note: values.note ?? "",
      });

      if (result.success) {
        message.success("Request sent. Finasto™ Team will review it.");
        form.resetFields();
        setPhoneKey((k) => k + 1);
        router.refresh();
        return;
      }

      if (result.fieldErrors) {
        form.setFields(
          Object.entries(result.fieldErrors).map(([name, errors]) => ({
            name: name as keyof FormValues,
            errors,
          })),
        );
      }
      setFormError(result.error);
    });
  }

  return (
    <div className="aff-card aff-antd-card p-4 pt-5 sm:p-6 sm:pt-7">
      <h2 className="font-display text-[20px] font-semibold leading-tight text-aff-green-900">
        Add an associate
      </h2>
      <p className="mb-5 mt-1 max-w-2xl font-sans text-[13px] leading-relaxed text-aff-muted">
        Enter the associate&apos;s details, choose their tier and upload the
        payment screenshot. The associate joins your team once Finasto™ approves
        the request.
      </p>

      {formError && (
        <Alert
          type="error"
          showIcon
          closable
          onClose={() => setFormError(null)}
          message={formError}
          className="mb-4"
        />
      )}

      <Form<FormValues>
        form={form}
        layout="vertical"
        requiredMark={true}
        onFinish={onFinish}
        disabled={pending}
        scrollToFirstError={{ behavior: "smooth", block: "center" }}
      >
        <Row gutter={[16, 0]}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Full Name"
              name="associateName"
              rules={[
                { required: true, message: "Enter the name" },
                { min: 2, message: "Enter at least 2 characters" },
                { max: 100, message: "Keep the name under 100 characters" },
              ]}
            >
              <Input size="large" placeholder="Full name" autoComplete="off" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Email Address"
              name="associateEmail"
              rules={[
                { required: true, message: "Enter the email address" },
                { type: "email", message: "Enter a valid email address" },
                { max: 254, message: "That email is too long" },
              ]}
            >
              <Input
                size="large"
                type="email"
                inputMode="email"
                placeholder="name@example.com"
                autoComplete="off"
                dir="auto"
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Phone Number"
              name="associatePhone"
              rules={[{ required: true, message: "Enter the phone number" }, phoneRule]}
            >
              <PhoneInput key={phoneKey} disabled={pending} />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Associate Tier"
              name="tierId"
              rules={[{ required: true, message: "Choose a tier" }]}
            >
              <Select
                size="large"
                placeholder="Choose a tier"
                notFoundContent="No tiers are available right now."
                options={tiers.map((t) => ({
                  value: t.id,
                  label: `${t.name} · $${t.purchaseAmountUsd.toLocaleString("en-US")}`,
                }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Payment Screenshot"
              name="proof"
              valuePropName="fileList"
              getValueFromEvent={(e: { fileList?: UploadFile[] }) =>
                e?.fileList ?? []
              }
              rules={[
                
                {
                    required: true,
                  validator: (_, value?: UploadFile[]) =>
                    value && value.length > 0
                      ? Promise.resolve()
                      : Promise.reject(new Error("Upload the payment screenshot")),
                },
              ]}
              extra={
                <span className="text-[11px]">
                    JPG, PNG, WebP or PDF, up to 10 MB
                </span>
              }
            >
              
               <Upload.Dragger
  accept=".jpg,.jpeg,.png,.webp,.pdf"
  maxCount={1}
  beforeUpload={beforeUpload}
  height={86}
   listType="picture"
>
  <div className="flex items-center justify-center gap-2">
    <UploadIcon className="h-4 w-4" aria-hidden="true" />
    <span >Click or drag file here</span>
  </div>
</Upload.Dragger>
              
            </Form.Item>    
          </Col>   
          <Col md={12} >
           <Form.Item label="Note (optional)" name="note">
              <Input.TextArea
                rows={3}
                maxLength={500}
                showCount
                dir="auto"
                placeholder="Anything the Finasto™ team should know"
              />
            </Form.Item>
          
          </Col>
        </Row>

        <div className="flex justify-end border-t border-aff-border pt-4">
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={pending}
            icon={<Send className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto sm:min-w-[160px]"
          >
            Send Request
          </Button>
        </div>
      </Form>
    </div>
  );
}