"use server";

// Starts an online payment for ONE order and returns the Midtrans Snap
// token the browser needs to open the payment popup.
//
// Why this uses the service-role client: a guest has no permission to
// read the orders table or write the payments table (that is deliberate,
// see payments.sql). So the server reads the order itself, after proving
// the caller knows both the order id AND the email it was placed with.
//
// What the browser may send: the order id and the email. Nothing else.
// The amount, the currency and the customer details all come from the
// order saved in the database.

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getIdrChargeAmount } from "@/lib/payments/idr-amount";
import { createSnapTransaction } from "@/lib/payments/midtrans-client";

const inputSchema = z.object({
  orderId: z.string().uuid(),
  email: z.string().trim().toLowerCase().email(),
});

export type StartPaymentResult =
  | { success: true; token: string; redirectUrl: string; amount: number }
  | { success: false; error: string };

// A Snap token is valid for the 24 hours set in midtrans-client.ts. Reuse
// one only while it still has an hour left.
const REUSE_WINDOW_MS = 23 * 60 * 60 * 1000;

// Stops anyone from creating endless payment attempts for one order.
const MAX_ATTEMPTS = 5;

const NOT_FOUND = "We could not find this order.";

export async function startPayment(input: {
  orderId: string;
  email: string;
}): Promise<StartPaymentResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: NOT_FOUND };
  const { orderId, email } = parsed.data;

  const admin = createAdminClient();

  // 1) Load the order, and prove the caller owns it. A wrong id and a
  //    wrong email give the SAME message, so nobody can learn which
  //    orders exist.
  const { data: order, error: orderError } = await admin
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, customer_phone, order_currency, total_amount, payment_status, status",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) {
    console.error("[payments] order lookup failed:", orderError.message);
    return { success: false, error: "Something went wrong. Please try again." };
  }
  if (!order || String(order.customer_email ?? "").trim().toLowerCase() !== email) {
    return { success: false, error: NOT_FOUND };
  }

  // 2) Only an unpaid, open order can be paid.
  if (order.payment_status === "paid") {
    return { success: false, error: "This order is already paid." };
  }
  if (order.payment_status !== "pending" || order.status === "cancelled") {
    return { success: false, error: "This order can no longer be paid online." };
  }

  // 3) The amount, decided by the one shared rule.
  const charge = getIdrChargeAmount({
    order_currency: order.order_currency,
    total_amount: order.total_amount,
  });
  if (!charge.ok) return { success: false, error: charge.error };

  // 4) Earlier attempts for this order.
  const { data: attempts, error: attemptsError } = await admin
    .from("payments")
    .select("id, status, snap_token, redirect_url, gross_amount, created_at")
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  if (attemptsError) {
    console.error("[payments] attempts lookup failed:", attemptsError.message);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  const history = attempts ?? [];

  if (history.some((p) => p.status === "paid")) {
    return { success: false, error: "This order is already paid." };
  }
  if (history.some((p) => p.status === "review")) {
    return {
      success: false,
      error: "Your payment is being checked by our team. We will email you shortly.",
    };
  }

  // Reuse the open payment link instead of creating a second one, if it
  // is still fresh and for the same amount (a customer closing and
  // reopening the popup must not create duplicates).
  const latest = history[0];
  if (
    latest &&
    latest.status === "pending" &&
    latest.snap_token &&
    latest.redirect_url &&
    Number(latest.gross_amount) === charge.amount &&
    Date.now() - Date.parse(latest.created_at) < REUSE_WINDOW_MS
  ) {
    return {
      success: true,
      token: latest.snap_token,
      redirectUrl: latest.redirect_url,
      amount: charge.amount,
    };
  }

  if (history.length >= MAX_ATTEMPTS) {
    return {
      success: false,
      error: "Too many payment attempts for this order. Please contact us for help.",
    };
  }

  // 5) Reserve a new attempt BEFORE calling Midtrans. Midtrans never lets
  //    an order id be used twice, so every attempt gets its own number:
  //    FIN-20261203-AB12CD34-1, then -2, and so on. The unique column on
  //    payments.provider_order_id stops two simultaneous requests from
  //    both taking the same number.
  const providerOrderId = `${order.order_number}-${history.length + 1}`;

  const { data: reserved, error: reserveError } = await admin
    .from("payments")
    .insert({
      order_id: order.id,
      provider_order_id: providerOrderId,
      gross_amount: charge.amount,
      status: "pending",
    })
    .select("id")
    .single();

  if (reserveError || !reserved) {
    if (reserveError?.code === "23505") {
      return {
        success: false,
        error: "Your payment is being prepared. Please try again in a moment.",
      };
    }
    console.error("[payments] could not reserve attempt:", reserveError?.message);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // 6) Ask Midtrans for the payment token.
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const snap = await createSnapTransaction({
    providerOrderId,
    grossAmount: charge.amount,
    itemName: `Finasto order ${order.order_number}`,
    customer: {
      name: order.customer_name ?? "Customer",
      email,
      phone: order.customer_phone,
    },
    finishUrl: site
      ? `${site}/track-order?code=${encodeURIComponent(order.order_number)}&email=${encodeURIComponent(email)}`
      : undefined,
  });

  if (!snap.ok) {
    // Close the reserved attempt so it does not sit "pending" forever.
    await admin.from("payments").update({ status: "failed" }).eq("id", reserved.id);
    return { success: false, error: snap.error };
  }

  const { error: saveError } = await admin
    .from("payments")
    .update({ snap_token: snap.token, redirect_url: snap.redirectUrl })
    .eq("id", reserved.id);

  if (saveError) {
    // The customer can still pay: the webhook finds this payment by its
    // provider_order_id, not by the saved token. Only reuse is lost.
    console.error("[payments] could not save token:", saveError.message);
  }

  return {
    success: true,
    token: snap.token,
    redirectUrl: snap.redirectUrl,
    amount: charge.amount,
  };
}