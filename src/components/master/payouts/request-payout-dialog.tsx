"use client";

// Confirmation step. Only the commission ids are sent; the database
// recalculates the real total.

import { useState } from "react";
import { Alert, Descriptions, Modal, Typography, message } from "antd";
import { requestMasterPayout } from "@/lib/master/master-payout-actions";
import type { MasterBankSummary } from "@/lib/master/master-payout-queries";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  commissionIds: string[];
  itemsTotalUsd: number;
  adjustmentsUsd: number; // zero or negative
  totalUsd: number;
  bank: MasterBankSummary;
};

export default function RequestPayoutDialog({
  open,
  onClose,
  onSuccess,
  commissionIds,
  itemsTotalUsd,
  adjustmentsUsd,
  totalUsd,
  bank,
}: Props) {
  const [messageApi, contextHolder] = message.useMessage();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleSend = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await requestMasterPayout(commissionIds);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      messageApi.success(
        result.requestNumber
          ? `Payout request ${result.requestNumber} sent.`
          : "Payout request sent.",
      );
      onSuccess();
      onClose();
    } catch {
      setError("Network problem. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {contextHolder}
      <Modal
        title="Confirm payout request"
        rootClassName="aff-dialog"
        open={open}
        onCancel={handleClose}
        onOk={handleSend}
        okText="Send Request"
        confirmLoading={submitting}
        cancelButtonProps={{ disabled: submitting }}
        maskClosable={false}
        keyboard={!submitting}
        closable={!submitting}
        width="min(520px, calc(100vw - 32px))"
        destroyOnClose
      >
        <Descriptions column={1} size="small" bordered style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Commissions">
            {commissionIds.length}
          </Descriptions.Item>
          <Descriptions.Item label="Amount">
            {usd(itemsTotalUsd)}
          </Descriptions.Item>
          {adjustmentsUsd < 0 && (
            <Descriptions.Item label="Refund adjustments">
              {usd(adjustmentsUsd)}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Total">
            <span className="font-display text-[18px] font-semibold text-aff-green-900">
              {usd(totalUsd)}
            </span>
          </Descriptions.Item>
        </Descriptions>

        <p className="font-sans text-[13px] font-semibold text-aff-green-900">
          Payment will be sent to
        </p>
        <Descriptions column={1} size="small" bordered style={{ margin: "8px 0 16px" }}>
          <Descriptions.Item label="Account holder">
            {bank.accountHolderName}
          </Descriptions.Item>
          <Descriptions.Item label="Bank">
            {bank.bankName} ({bank.bankCountry})
          </Descriptions.Item>
          <Descriptions.Item label="Account">
            {bank.accountMasked}
          </Descriptions.Item>
          <Descriptions.Item label="Payout currency">
            {bank.payoutCurrency}
          </Descriptions.Item>
        </Descriptions>

        <Typography.Paragraph className="text-aff-muted" style={{ marginBottom: 0 }}>
          Payouts are converted into your local currency at our designated
          exchange rate. Any applicable bank and transaction fees will be
          deducted from the payout amount.
        </Typography.Paragraph>

        {error && (
          <Alert type="error" showIcon style={{ marginTop: 16 }} message={error} />
        )}
      </Modal>
    </>
  );
}