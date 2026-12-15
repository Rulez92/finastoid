"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { startPayment } from "@/lib/payments/payment-actions";

// Opens the Midtrans Snap popup for ONE order.
// The browser sends only the order id and email. The amount, currency and
// customer details are read from the saved order on the server.
//
// Environment variables (public, safe for the browser)
//   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY      client key (sandbox for now)
//   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION   "true" only for live

type SnapResult = Record<string, unknown>;

type SnapCallbacks = {
  onSuccess?: (r: SnapResult) => void;
  onPending?: (r: SnapResult) => void;
  onError?: (r: SnapResult) => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: { pay: (token: string, callbacks: SnapCallbacks) => void };
  }
}

const IS_PRODUCTION = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
const CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "";
const SNAP_SRC = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

// Loads snap.js once and reuses it.
let snapLoading: Promise<void> | null = null;

function loadSnap(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.snap) return Promise.resolve();
  if (snapLoading) return snapLoading;

  snapLoading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SNAP_SRC;
    script.async = true;
    script.setAttribute("data-client-key", CLIENT_KEY);
    script.onload = () => resolve();
    script.onerror = () => {
      snapLoading = null; // allow a retry
      script.remove();
      reject(new Error("snap load failed"));
    };
    document.body.appendChild(script);
  });
  return snapLoading;
}

export function PayButton({
  orderId,
  email,
  trackingCode,
}: {
  orderId: string;
  email: string;
  trackingCode: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Payment status is confirmed by the webhook, never by this page. So every
  // outcome sends the customer to track-order, which shows the real status.
  function goToTracking() {
    router.push(
      `/track-order?code=${encodeURIComponent(trackingCode)}&email=${encodeURIComponent(email)}`,
    );
  }

  async function handlePay() {
    if (busy) return;
    setMessage(null);

    if (!CLIENT_KEY) {
      console.error("[pay] NEXT_PUBLIC_MIDTRANS_CLIENT_KEY is not set");
      setMessage("Online payment is not available right now.");
      return;
    }

    setBusy(true);
    try {
      const [result] = await Promise.all([
        startPayment({ orderId, email }),
        loadSnap(),
      ]);

      if (!result.success) {
        setMessage(result.error);
        setBusy(false);
        return;
      }
      if (!window.snap) {
        setMessage("The payment window could not load. Please try again.");
        setBusy(false);
        return;
      }

      window.snap.pay(result.token, {
        onSuccess: () => goToTracking(),
        onPending: () => goToTracking(),
        onError: () => {
          setMessage("The payment did not go through. You can try again.");
          setBusy(false);
        },
        onClose: () => {
          setMessage("Payment window closed. Your order is saved, you can pay when ready.");
          setBusy(false);
        },
      });
    } catch {
      setMessage("Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handlePay}
        disabled={busy}
        aria-busy={busy}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-green px-7 font-sans text-[14px] font-medium text-cream transition-colors hover:bg-espresso-deep disabled:cursor-not-allowed disabled:bg-disabled"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Lock className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        )}
        {busy ? "Opening payment..." : "Pay now"}
      </button>

      {message && (
        <p role="alert" className="text-center font-sans text-[12px] leading-relaxed text-copper">
          {message}
        </p>
      )}
    </div>
  );
}