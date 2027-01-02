"use client";

// Status filter and request-number search. The filter lives in the URL.

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Input, Select } from "antd";

const OPTIONS = [
  { value: "", label: "All status" },
  { value: "requested", label: "Requested" },
  { value: "approved", label: "Approved" },
  { value: "paid", label: "Paid" },
  { value: "rejected", label: "Rejected" },
];

type Props = { status: string; search: string };

export default function MasterPayoutFilters({ status, search }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState(search);

  // Any filter change goes back to page 1.
  const apply = (next: { status?: string; search?: string }) => {
    const params = new URLSearchParams();
    const s = next.status ?? status;
    const q = (next.search ?? search).trim();
    if (s) params.set("status", s);
    if (q) params.set("search", q);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    });
  };

  return (
    <div className="aff-card aff-antd-card flex flex-wrap items-center gap-3 rounded-2xl border border-aff-border p-4 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-5">
      <Input.Search
        size="large"
        value={text}
        placeholder="Search request number, e.g. MPAY-2027"
        allowClear
        maxLength={40}
        loading={isPending}
        aria-label="Search master payout requests"
        style={{ flex: "2 1 220px", maxWidth: 360 }}
        onChange={(e) => {
          setText(e.target.value);
          if (e.target.value === "" && search !== "") apply({ search: "" });
        }}
        onSearch={(v) => apply({ search: v })}
      />
      <Select
        size="large"
        value={status}
        onChange={(v) => apply({ status: v })}
        disabled={isPending}
        aria-label="Filter by status"
        className="ml-auto"
        style={{ flex: "1 1 160px", maxWidth: 220 }}
        options={OPTIONS}
      />
    </div>
  );
}