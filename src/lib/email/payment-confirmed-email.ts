import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";

const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const SITE = "https://www.finasto.id";
const FONT = "font-family:Arial,Helvetica,sans-serif;";

// Never throws: a failed email must not undo a confirmed payment.
export async function notifyPaymentConfirmed(orderId: string): Promise<void> {
  try {
    const apiKey = process.env.RESEND_KEY;
    const from = process.env.SUPPORT_FROM_EMAIL;
    if (!apiKey || !from) {
      console.error("[payment-email] Missing env vars");
      return;
    }

    const admin = createAdminClient();
    const { data: o, error } = await admin
      .from("orders")
      .select(
        `order_number, customer_name, customer_email, order_currency,
         total_amount, shipping_amount, shipping_is_free, payment_status,
         order_items ( product_name, variant_name, quantity )`,
      )
      .eq("id", orderId)
      .maybeSingle();

    if (error || !o) {
      console.error("[payment-email] order not found", error);
      return;
    }
    if (o.payment_status !== "paid" || !o.customer_email) return;

    const money = (n: unknown) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: o.order_currency,
      }).format(Number(n));

    const total = money(o.total_amount);
    const shipping = o.shipping_is_free ? "Free" : money(o.shipping_amount);

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE).replace(/\/$/, "");
    const trackUrl = `${siteUrl}/track-order?code=${encodeURIComponent(o.order_number)}&email=${encodeURIComponent(o.customer_email)}`;

    const items = (o.order_items ?? []).map((i) => ({
      label: `${i.product_name}${i.variant_name ? ` (${i.variant_name})` : ""}`,
      quantity: i.quantity,
    }));

    const itemsHtml = items
      .map(
        (i) => `
<tr>
  <td style="${FONT}padding:8px 0;font-size:14px;color:#2B1810;border-bottom:1px solid #E4DAC8;">${esc(i.label)}</td>
  <td align="right" style="${FONT}padding:8px 0;font-size:14px;color:#234D2A;border-bottom:1px solid #E4DAC8;white-space:nowrap;">&times; ${esc(i.quantity)}</td>
</tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment confirmed | FINASTO™</title>
</head>
<body style="margin:0;padding:0;background-color:#F1EADB;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1EADB">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">
        <tr>
          <td align="center" bgcolor="#10260F" style="padding:30px;border-bottom:4px solid #C9803F;font-family:Georgia,serif;font-size:30px;font-weight:bold;letter-spacing:8px;color:#E0A56D;">FINASTO™</td>
        </tr>
        <tr>
          <td style="${FONT}padding:30px 32px 0;font-size:15px;line-height:1.7;color:#5F554D;">
            <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:26px;color:#2B1810;">Payment confirmed</h1>
            Hi ${esc(o.customer_name)}, we have received your payment. Thank you for your order.
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:24px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="border-radius:12px;">
              <tr><td align="center" style="${FONT}padding:18px;">
                <div style="font-size:11px;letter-spacing:2px;color:#7A6F66;">TRACKING CODE</div>
                <div style="margin-top:6px;font-size:20px;font-weight:bold;color:#2B1810;">${esc(o.order_number)}
                  <a href="${esc(`${siteUrl}/copy-order?code=${encodeURIComponent(o.order_number)}`)}" title="Copy tracking code" aria-label="Copy tracking code" style="display:inline-block;margin-left:8px;padding:0 7px;border:1px solid #8A5A1F;border-radius:6px;font-size:16px;line-height:24px;color:#8A5A1F;text-decoration:none;">&#10697;</a>
                </div>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemsHtml}</table>
            <p style="${FONT}margin:14px 0 0;font-size:14px;line-height:1.8;color:#2B1810;">Shipping: ${esc(shipping)}<br /><strong>Total paid: ${esc(total)}</strong></p>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 32px;">
            <a href="${esc(trackUrl)}" style="${FONT}display:inline-block;padding:15px 40px;background-color:#234D2A;border-radius:999px;font-size:15px;font-weight:bold;color:#F7F1E6;text-decoration:none;">Track order</a>
            <p style="${FONT}margin:16px 0 0;font-size:12px;color:#7A6F66;">Your email and tracking code will be filled in automatically. Please do not forward this email, as the link contains your order details.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const text = [
      `Hi ${o.customer_name}, your payment is confirmed.`,
      `Tracking code: ${o.order_number}`,
      `Items: ${items.map((i) => `${i.label} x${i.quantity}`).join(", ")}`,
      `Shipping: ${shipping}`,
      `Total paid: ${total}`,
      `Track your order: ${trackUrl}`,
    ].join("\n");

    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send(
      {
        from,
        to: o.customer_email,
        subject: `Payment confirmed: order ${o.order_number}`,
        html,
        text,
      },
      // Stops a second copy if the same order is confirmed twice within 24h.
      { idempotencyKey: `payment-confirmed/${orderId}` },
    );

    if (sendError) console.error("[payment-email] Resend rejected", sendError);
  } catch (e) {
    console.error("[payment-email] unexpected failure", e);
  }
}