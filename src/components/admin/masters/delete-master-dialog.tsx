"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "antd";
import { AlertTriangle, Loader2 } from "lucide-react";
import { setMasterStatus } from "@/lib/admin/master-actions";
import type { MasterListItem } from "@/lib/admin/master-queries";

// Soft delete only (status = 'deleted'). Earnings history must stay intact.

export function DeleteMasterDialog({
  master,
  onClose,
}: {
  master: MasterListItem | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [master]);

  function handleDelete() {
    if (!master) return;
    setError(null);
    startTransition(async () => {
      const result = await setMasterStatus(master.id, "deleted");
      if (result.success) {
        router.refresh();
        onClose();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <Modal
      open={!!master}
      onCancel={() => !isPending && onClose()}
      footer={null}
      closable={!isPending}
      maskClosable={!isPending}
      centered
      width={400}
      styles={{
        mask: { backgroundColor: "rgba(3, 24, 7, 0.55)", backdropFilter: "blur(2px)" },
        container: {
          position: "relative",
          overflow: "hidden",
          borderRadius: 16,
          padding: 24,
          border: "1px solid var(--color-aff-border, #E5E0D2)",
          background: "linear-gradient(to bottom, #FBF8F0, #FFFFFF)",
          boxShadow: "0 24px 60px -24px rgba(3, 24, 7, 0.45)",
        },
      }}
    >
      {master && (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
          />

          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(190,60,50,0.10)] text-[#A3342B] ring-1 ring-inset ring-[rgba(190,60,50,0.25)]">
            <AlertTriangle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>

          <h2 className="mt-4 break-words pr-8 font-display text-[22px] font-semibold leading-tight text-aff-green-900">
            Delete “{master.name}”?
          </h2>
          <p className="mt-2 font-sans text-[14px] leading-relaxed text-aff-muted">
            {master.associateCount > 0
              ? `This master has ${master.associateCount} assigned ${
                  master.associateCount === 1 ? "associate" : "associates"
                }. Earnings history stays intact, but a deleted master earns nothing on new sales, so reassign ${
                  master.associateCount === 1 ? "that associate" : "those associates"
                } afterward.`
              : "This marks the master as deleted. The record and any earnings history are kept, not erased."}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[rgba(190,60,50,0.3)] bg-[rgba(190,60,50,0.06)] px-4 py-3 font-sans text-[13px] leading-relaxed text-[#A3342B]"
            >
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              aria-busy={isPending}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#A3342B] px-5 font-sans text-[14px] font-medium text-white transition-colors hover:bg-[#8A2B24] disabled:cursor-not-allowed disabled:bg-aff-border disabled:text-aff-muted"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Delete Master
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-aff-border bg-white px-5 font-sans text-[14px] font-medium text-aff-green-900 transition-colors hover:border-aff-gold-500 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}