"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function CopyOrder() {
  const code = (useSearchParams().get("code") ?? "")
    .replace(/[^A-Za-z0-9#_-]/g, "")
    .slice(0, 40);
  const [status, setStatus] = useState("");

  if (!code) return <p>No order code found.</p>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied ✓");
    } catch {
      setStatus("Press and hold the code to copy it.");
    }
  }

  return (
    <div style={{ textAlign: "center" }}>
      <p>Your order code</p>
      <p style={{ fontSize: 24, fontWeight: "bold", userSelect: "all" }}>{code}</p>
      <button
        onClick={copy}
        style={{ padding: "12px 28px", borderRadius: 999, border: 0, background: "#234D2A", color: "#F7F1E6", cursor: "pointer" }}
      >
        ⧉ Copy
      </button>
      <p aria-live="polite">{status}</p>
    </div>
  );
}

export default function Page() {
  return (
    <main style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: 16 }}>
      <Suspense>
        <CopyOrder />
      </Suspense>
    </main>
  );
}