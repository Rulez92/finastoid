"use client";

// Approve / Reject / Mark paid for one master payout request. The database
// checks the status again, so a stale page cannot move it wrongly.

import { useState } from "react";
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Upload,
  message,
} from "antd";
import type { UploadFile } from "antd";
import { createClient } from "@/lib/supabase/client";
import {
  approveMasterPayout,
  markMasterPayoutPaid,
  rejectMasterPayout,
} from "@/lib/admin/master-payout-actions";
import type { PayoutStatus } from "@/lib/master/master-payout-queries";

const MAX_BYTES = 10 * 1024 * 1024;
const PROOF_BUCKET = "payout-proofs";
const PROOF_PREFIX = "master";
const EXT_BY_TYPE: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PRIMARY_BTN =
  "!border-aff-green-900 !bg-aff-green-900 !text-aff-gold-300 hover:!bg-aff-green-800";

type Props = {
  requestId: string;
  status: PayoutStatus;
  totalUsd: number;
  payoutCurrency: string;
  totalPayoutAmount: number | null;
};

type PaidForm = {
  reference: string;
  paidAmount: number;
  paidCurrency: string;
  proof: UploadFile[];
};

export default function MasterPayoutActions({
  requestId,
  status,
  totalUsd,
  payoutCurrency,
  totalPayoutAmount,
}: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [paidOpen, setPaidOpen] = useState(false);
  const [paidError, setPaidError] = useState<string | null>(null);
  const [form] = Form.useForm<PaidForm>();

  if (status === "paid" || status === "rejected") return contextHolder;

  const handleApprove = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await approveMasterPayout(requestId);
      if (res.ok) messageApi.success("Request approved.");
      else messageApi.error(res.error);
    } catch {
      messageApi.error("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (busy) return;
    const reason = rejectReason.trim();
    if (reason.length < 3) {
      setRejectError("Please give the master a reason (at least 3 characters).");
      return;
    }
    setBusy(true);
    setRejectError(null);
    try {
      const res = await rejectMasterPayout(requestId, reason);
      if (res.ok) {
        messageApi.success("Request rejected.");
        setRejectOpen(false);
      } else {
        setRejectError(res.error);
      }
    } catch {
      setRejectError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleMarkPaid = async () => {
    if (busy) return;
    let values: PaidForm;
    try {
      values = await form.validateFields();
    } catch {
      return; // antd shows the field errors
    }

    const file = values.proof?.[0]?.originFileObj;
    const ext = file ? EXT_BY_TYPE[file.type] : undefined;
    if (!file || !ext) {
      setPaidError("The proof must be a PDF, JPG, PNG or WebP file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setPaidError("The proof file is too large (10 MB max).");
      return;
    }

    setBusy(true);
    setPaidError(null);
    const path = `${PROOF_PREFIX}/${requestId}/proof-${Date.now()}.${ext}`;
    const supabase = createClient();

    try {
      const { error: uploadError } = await supabase.storage
        .from(PROOF_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) {
        setPaidError("Could not upload the proof file. Please try again.");
        return;
      }

      const res = await markMasterPayoutPaid({
        requestId,
        reference: values.reference,
        proofPath: path,
        paidAmount: values.paidAmount,
        paidCurrency: values.paidCurrency,
      });

      if (res.ok) {
        messageApi.success("Marked as paid.");
        setPaidOpen(false);
      } else {
        setPaidError(res.error);
        // Not marked paid: remove the unused file.
        await supabase.storage.from(PROOF_BUCKET).remove([path]);
      }
    } catch {
      // The server may have saved it, so the file is kept.
      setPaidError("Network problem. Refresh the page and check the status.");
    } finally {
      setBusy(false);
    }
  };

  const suggestedAmount =
    totalPayoutAmount ?? (payoutCurrency === "USD" ? totalUsd : undefined);

  return (
    <>
      {contextHolder}
      <Space wrap>
        {status === "requested" && (
          <Popconfirm
            title="Approve this request?"
            okText="Approve"
            onConfirm={handleApprove}
            disabled={busy}
          >
            <Button type="primary" loading={busy} className={PRIMARY_BTN}>
              Approve
            </Button>
          </Popconfirm>
        )}
        {status === "approved" && (
          <Button
            type="primary"
            disabled={busy}
            className={PRIMARY_BTN}
            onClick={() => {
              setPaidError(null);
              setPaidOpen(true);
            }}
          >
            Mark as paid
          </Button>
        )}
        <Button
          danger
          disabled={busy}
          onClick={() => {
            setRejectError(null);
            setRejectOpen(true);
          }}
        >
          Reject
        </Button>
      </Space>

      <Modal
        title="Reject payout request"
        open={rejectOpen}
        onCancel={() => !busy && setRejectOpen(false)}
        onOk={handleReject}
        okText="Reject request"
        okButtonProps={{ danger: true }}
        confirmLoading={busy}
        maskClosable={false}
        destroyOnClose
      >
        <p className="text-aff-muted">
          The master will see this reason, and the earnings become available to
          request again.
        </p>
        <Input.TextArea
          rows={3}
          showCount
          maxLength={500}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Reason for rejecting"
        />
        {rejectError && (
          <Alert type="error" showIcon style={{ marginTop: 12 }} message={rejectError} />
        )}
      </Modal>

      <Modal
        title="Mark as paid"
        open={paidOpen}
        onCancel={() => !busy && setPaidOpen(false)}
        onOk={handleMarkPaid}
        okText="Mark as paid"
        okButtonProps={{ className: PRIMARY_BTN }}
        confirmLoading={busy}
        maskClosable={false}
        destroyOnClose
      >
        <Form<PaidForm>
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={{
            paidAmount: suggestedAmount,
            paidCurrency: payoutCurrency,
          }}
        >
          <Form.Item
            name="reference"
            label="Payment reference"
            rules={[
              { required: true, whitespace: true, message: "Enter the payment reference" },
              { max: 200, message: "Too long (200 characters max)" },
            ]}
          >
            <Input placeholder="Bank transaction ID or reference" />
          </Form.Item>
          <Form.Item
            name="paidAmount"
            label="Amount sent"
            rules={[{ required: true, message: "Enter the amount you sent" }]}
          >
            <InputNumber min={0.01} precision={2} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="paidCurrency"
            label="Currency"
            normalize={(v: string) => (v ?? "").toUpperCase()}
            rules={[
              { required: true, message: "Required" },
              { pattern: /^[A-Z]{3}$/, message: "3 letters, e.g. USD" },
            ]}
          >
            <Input maxLength={3} />
          </Form.Item>
          <Form.Item
            name="proof"
            label="Payment proof (PDF, JPG, PNG or WebP, 10 MB max)"
            valuePropName="fileList"
            getValueFromEvent={(e: { fileList?: UploadFile[] }) => e?.fileList ?? []}
            rules={[{ required: true, message: "Upload the payment proof" }]}
          >
            <Upload maxCount={1} beforeUpload={() => false} accept=".pdf,.jpg,.jpeg,.png,.webp">
              <Button>Choose file</Button>
            </Upload>
          </Form.Item>
        </Form>
        {paidError && <Alert type="error" showIcon message={paidError} />}
      </Modal>
    </>
  );
}