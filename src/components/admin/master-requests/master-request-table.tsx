"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button, Descriptions, Input, Modal, Table, message } from "antd";
import type { MasterRequestItem } from "@/lib/admin/master-request-queries";
import {
  approveMasterRequest,
  getMasterProofUrl,
  rejectMasterRequest,
} from "@/lib/admin/master-request-actions";
import { RequestStatusBadge } from "@/components/admin/requests/request-status-badge";

export function MasterRequestTable({
  items,
  total,
  page,
  pageSize,
}: {
  items: MasterRequestItem[];
  total: number;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<MasterRequestItem | null>(null);
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  const [toast, holder] = message.useMessage();

  function open(item: MasterRequestItem) {
    setNote("");
    setSelected(item);
  }

  function decide(kind: "approve" | "reject") {
    if (!selected) return;
    if (kind === "reject" && note.trim().length < 3) {
      toast.error("Add a short note explaining the rejection");
      return;
    }
    startTransition(async () => {
      const action = kind === "approve" ? approveMasterRequest : rejectMasterRequest;
      const res = await action(selected.id, note);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      if (res.inviteError) toast.warning(`Approved, but: ${res.inviteError}`, 8);
      else toast.success(kind === "approve" ? "Approved and invited" : "Rejected");
      setSelected(null);
      router.refresh();
    });
  }

  async function viewProof() {
    if (!selected) return;
    const tab = window.open("", "_blank"); // open first, or the browser blocks it
    const url = await getMasterProofUrl(selected.id);
    if (url && tab) tab.location.href = url;
    else {
      tab?.close();
      toast.error("Could not open the proof");
    }
  }

  function changePage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <>
      {holder}
      <Table<MasterRequestItem>
        rowKey="id"
        dataSource={items}
        scroll={{ x: 800 }}
        pagination={{ current: page, pageSize, total, onChange: changePage, hideOnSinglePage: true }}
        columns={[
          { title: "Master", dataIndex: "masterName" },
          { title: "Associate", dataIndex: "name" },
          { title: "Email", dataIndex: "email" },
          { title: "Tier", dataIndex: "tierName" },
          { title: "Status", render: (_, r) => <RequestStatusBadge status={r.status} /> },
          { title: "", render: (_, r) => <Button onClick={() => open(r)}>Review</Button> },
        ]}
      />

      <Modal
        title="Associate request"
        open={!!selected}
        onCancel={() => !pending && setSelected(null)}
        footer={
          selected?.status === "pending"
            ? [
                <Button key="reject" danger disabled={pending} onClick={() => decide("reject")}>
                  Reject
                </Button>,
                <Button key="approve" type="primary" loading={pending} onClick={() => decide("approve")}>
                  Approve
                </Button>,
              ]
            : null
        }
      >
        {selected && (
          <div className="flex flex-col gap-3">
            <Descriptions
              column={1}
              size="small"
              bordered
              items={[
                { key: "m", label: "Master", children: selected.masterName },
                { key: "n", label: "Associate", children: selected.name },
                { key: "e", label: "Email", children: selected.email },
                { key: "p", label: "Phone", children: selected.phone },
                {
                  key: "t",
                  label: "Tier",
                  children: `${selected.tierName} · $${selected.tierPriceUsd} · ${selected.commissionPercent}%`,
                },
                { key: "o", label: "Master's note", children: selected.note ?? "-" },
              ]}
            />
            <Button onClick={viewProof}>View payment proof</Button>
            {selected.status === "pending" ? (
              <Input.TextArea
                rows={3}
                maxLength={500}
                showCount
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (required to reject)"
              />
            ) : (
              <p>Admin note: {selected.adminNote ?? "-"}</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}