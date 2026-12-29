"use server";

// Fulfillment status updates (status column) + manual payment confirmation (via RPC)
// (processing/shipped/delivered/cancelled). This file never touches
// payment_status, totals, or the affiliate/stockist snapshot — those
// are locked at checkout (or later, at the payment webhook) and this
// is purely a fulfillment status layer on top, exactly as we agreed.

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { notifyPaymentConfirmed } from "@/lib/email/payment-confirmed-email";
import { notifyOrderDelivered } from "@/lib/email/order-delivered-email";
const orderStatusSchema = z.enum([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

// A forward-only progression, plus cancellation from any non-final
// state. Prevents nonsensical transitions like "delivered" back to
// "pending" from a stray click.
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [], // final
  cancelled: [], // final
};

export type ActionResult =
  | { success: true; orderId: string }
  | { success: false; error: string };

export async function updateOrderStatus(
  orderId: string,
  nextStatus: z.infer<typeof orderStatusSchema>,
): Promise<ActionResult> {
  await requireRole("admin");

  const parsed = orderStatusSchema.safeParse(nextStatus);
  if (!parsed.success) {
    return { success: false, error: "Invalid status." };
  }

  const supabase = await createClient();

  const { data: order, error: readError } = await supabase
    .from("orders")
    .select("id, status, payment_status")
    .eq("id", orderId)
    .maybeSingle();

  if (readError || !order) {
    return { success: false, error: "Order not found." };
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(parsed.data)) {
    return {
      success: false,
      error: `Can't move an order from "${order.status}" to "${parsed.data}".`,
    };
  }

  if (parsed.data !== "cancelled" && order.payment_status !== "paid") {
    return { success: false, error: "Confirm payment first." };
  }
  if (parsed.data === "cancelled" && order.payment_status === "paid") {
    return { success: false, error: "Refund the order before cancelling." };
  }

  const { data: updated, error: updateError } = await supabase
    .from("orders")
    .update({ status: parsed.data }) // updated_at is stamped by the DB trigger
    .eq("id", orderId)
    .eq("status", order.status) // blocks double-click / two-admin races
    .select("id");

  if (updateError) {
    return {
      success: false,
      error: `Could not update status: ${updateError.message}`,
    };
  }
  if (parsed.data === "delivered") {
    await notifyOrderDelivered(orderId);
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true, orderId };
}
export async function confirmPayment(orderId: string): Promise<ActionResult> {
  await requireRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.rpc("confirm_order_payment", {
    p_order_id: orderId,
  });
    if (error) return { success: false, error: error.message };

  await notifyPaymentConfirmed(orderId);

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true, orderId };
}