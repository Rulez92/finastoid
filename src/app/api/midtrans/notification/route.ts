import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidMidtransSignature } from "@/lib/payments/midtrans-signature";
import { mapMidtransStatus } from "@/lib/payments/payment-status";
import { getTransactionStatus } from "@/lib/payments/midtrans-client";

// The endpoint Midtrans calls when a payment changes.
//
// Order of checks (each one must pass before the next runs):
//   1. The body is JSON and carries the fields we need.
//   2. The signature is valid (proves the message came from Midtrans).
//   3. We ask Midtrans directly what really happened. From here on we
//      trust ONLY that answer, never the notification body.
//   4. The status is mapped to our own words.
//   5. The database function compares the amount with the stored payment
//      and order, ignores repeats, and marks the order paid.
//
// Answer codes
//   200  handled, or nothing to do. Midtrans stops retrying.
//   400  unreadable body.
//   401  bad signature (forged or wrong key).
//   500/503  something temporary failed. Midtrans retries later.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROVIDER_ORDER_ID_RE = /^[A-Za-z0-9._~-]{1,50}$/;

export async function POST(request: Request) {
  // 1) Read the body.
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // 2) Signature.
  if (!isValidMidtransSignature(body, process.env.MIDTRANS_SERVER_KEY)) {
    console.error("[midtrans-webhook] invalid signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const providerOrderId = typeof body.order_id === "string" ? body.order_id : "";
  if (!PROVIDER_ORDER_ID_RE.test(providerOrderId)) {
    console.error("[midtrans-webhook] bad order_id format");
    return NextResponse.json({ ok: true, ignored: "bad order id" });
  }

  // 3) Ask Midtrans what really happened.
  const check = await getTransactionStatus(providerOrderId);
  if (!check.ok) {
    // Temporary problem: let Midtrans retry.
    return NextResponse.json({ error: "Status check failed" }, { status: 503 });
  }

  const real = check.data;

  // Midtrans answers HTTP 200 for an unknown order and puts "404" in the body.
  if (String(real.status_code) === "404") {
    console.error("[midtrans-webhook] Midtrans has no such transaction", providerOrderId);
    return NextResponse.json({ ok: true, ignored: "unknown transaction" });
  }

  if (real.order_id !== providerOrderId) {
    console.error("[midtrans-webhook] order id mismatch", providerOrderId);
    return NextResponse.json({ ok: true, ignored: "order id mismatch" });
  }

  // 4) Map the status. null means "do not change anything automatically"
  //    (partial refund, chargeback, unknown word).
  const status = mapMidtransStatus({
    transaction_status: real.transaction_status,
    fraud_status: real.fraud_status,
  });

  if (!status) {
    console.error("[midtrans-webhook] status needs admin attention", {
      providerOrderId,
      transaction_status: real.transaction_status,
    });
    return NextResponse.json({ ok: true, ignored: "no automatic action" });
  }

  // Amount as Midtrans reports it, e.g. "129000.00" -> 129000.
  const grossAmount = Number(real.gross_amount);
  if (!Number.isFinite(grossAmount)) {
    console.error("[midtrans-webhook] bad gross_amount", providerOrderId);
    return NextResponse.json({ ok: true, ignored: "bad amount" });
  }

  // 5) Apply it in the database (one transaction, repeat-safe).
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("apply_midtrans_notification", {
    p_provider_order_id: providerOrderId,
    p_status: status,
    p_gross_amount: grossAmount,
    p_transaction_id: typeof real.transaction_id === "string" ? real.transaction_id : null,
    p_payment_type: typeof real.payment_type === "string" ? real.payment_type : null,
    p_raw: real,
  });

  if (error) {
    // A payment we never created: retrying will not help.
    if (error.message.includes("Unknown payment")) {
      console.error("[midtrans-webhook] unknown payment", providerOrderId);
      return NextResponse.json({ ok: true, ignored: "unknown payment" });
    }
    console.error("[midtrans-webhook] database error", error.message);
    return NextResponse.json({ error: "Could not apply" }, { status: 500 });
  }

  if (data === "review") {
    console.error("[midtrans-webhook] payment flagged for review", providerOrderId);
  }

  return NextResponse.json({ ok: true, result: data });
}