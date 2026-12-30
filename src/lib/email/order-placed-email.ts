import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { accountsFor } from "@/lib/checkout/bank-accounts";

const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const SITE = "https://www.finasto.id";
const SUPPORT_EMAIL = "support@finasto.id";
const FONT = "font-family:Arial,Helvetica,sans-serif;";

// Never throws: a failed email must not break checkout.
export async function notifyOrderPlaced(orderId: string): Promise<void> {
  try {
    const apiKey = process.env.RESEND_KEY;
    const from = process.env.SUPPORT_FROM_EMAIL;
    if (!apiKey || !from) {
      console.error("[order-placed-email] Missing env vars");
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
      console.error("[order-placed-email] order not found", error);
      return;
    }
    // Only ask for a bank transfer when money is still owed.
    if (
      o.payment_status !== "pending" ||
      Number(o.total_amount) <= 0 ||
      !o.customer_email
    ) {
      return;
    }

    const money = (n: unknown) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: o.order_currency,
      }).format(Number(n));

    const total = money(o.total_amount);
    const shipping = o.shipping_is_free ? "Free" : money(o.shipping_amount);

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE).replace(/\/$/, "");
    const trackUrl = `${siteUrl}/track-order?code=${encodeURIComponent(o.order_number)}&email=${encodeURIComponent(o.customer_email)}`;
    const slipUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Payment slip for order ${o.order_number}`)}`;

    const items = (o.order_items ?? []).map((i) => ({
      label: `${i.product_name}${i.variant_name ? ` (${i.variant_name})` : ""}`,
      quantity: i.quantity,
    }));

    const accounts = accountsFor(o.order_currency as "USD" | "IDR").map((a) => ({
      title: `${a.country} · ${a.currency}`,
      matches: a.currency === o.order_currency,
      rows: [
        { label: "Bank", value: a.bankName },
        { label: "Account name", value: a.accountName },
        { label: "Account number", value: a.accountNumber },
        ...a.extras,
      ],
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

    const accountsHtml = accounts
      .map(
        (a) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="margin-top:12px;border-radius:12px;border:${a.matches ? "2px solid #234D2A" : "1px solid #E4DAC8"};">
  <tr><td style="padding:14px 18px;${FONT}">
    <div style="font-size:13px;font-weight:bold;color:#2B1810;">${esc(a.title)}${a.matches ? ' <span style="font-size:11px;color:#234D2A;">(matches your order)</span>' : ""}</div>
    ${a.rows
      .map(
        (r) => `
    <div style="margin-top:10px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#7A6F66;">${esc(r.label)}</div>
    <div style="font-size:15px;font-weight:bold;color:#2B1810;word-break:break-all;">${esc(r.value)}</div>`,
      )
      .join("")}
  </td></tr>
</table>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order received | FINASTO™</title>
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
            <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:26px;color:#2B1810;">We have received your order</h1>
            Hi ${esc(o.customer_name)}, thank you for choosing FINASTO™. Please transfer the total amount below to complete your order.
          </td>
        </tr>
        <tr>
          <td style="padding:22px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#10260F" style="border-radius:14px;">
              <tr><td align="center" style="${FONT}padding:20px;color:#F7F1E6;">
                <div style="font-size:11px;letter-spacing:3px;color:#E0A56D;">AMOUNT TO PAY</div>
                <div style="margin-top:6px;font-size:30px;font-weight:bold;">${esc(total)}</div>
                <div style="margin-top:14px;font-size:11px;letter-spacing:3px;color:#E0A56D;">TRACKING CODE</div>
                <div style="margin-top:6px;font-size:18px;font-weight:bold;">${esc(o.order_number)}
                  <a href="${esc(`${siteUrl}/copy-order?code=${encodeURIComponent(o.order_number)}`)}" title="Copy tracking code" aria-label="Copy tracking code" style="display:inline-block;margin-left:8px;padding:0 7px;border:1px solid #E0A56D;border-radius:6px;font-size:16px;line-height:24px;color:#E0A56D;text-decoration:none;">&#10697;</a>
                </div>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemsHtml}</table>
            <p style="${FONT}margin:12px 0 0;font-size:14px;color:#2B1810;">Shipping: ${esc(shipping)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 32px 0;">
            <h2 style="margin:0;font-family:Georgia,serif;font-size:19px;color:#2B1810;">Bank details</h2>
            ${accountsHtml}
          </td>
        </tr>
        <tr>
          <td style="${FONT}padding:24px 32px 0;font-size:14px;line-height:1.9;color:#2B1810;">
            <strong>How to complete your payment</strong><br />
            1. Transfer the exact amount and write your tracking code in the payment reference.<br />
            2. Take a screenshot or photo of your payment slip.<br />
            3. Email the slip to ${SUPPORT_EMAIL}.<br />
            4. We will verify your payment and email you a confirmation.
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 32px 34px;">
            <a href="${esc(slipUrl)}" style="${FONT}display:inline-block;padding:15px 36px;background-color:#234D2A;border-radius:999px;font-size:15px;font-weight:bold;color:#F7F1E6;text-decoration:none;">Email payment slip</a>
            <p style="${FONT}margin:18px 0 0;font-size:14px;"><a href="${esc(trackUrl)}" style="color:#8A5A1F;">Track this order</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const text = [
      `Hi ${o.customer_name}, we have received your order.`,
      `Tracking code: ${o.order_number}`,
      `Amount to pay: ${total}`,
      `Items: ${items.map((i) => `${i.label} x${i.quantity}`).join(", ")}`,
      `Shipping: ${shipping}`,
      "",
      "Bank details:",
      ...accounts.flatMap((a) => [
        a.title,
        ...a.rows.map((r) => `${r.label}: ${r.value}`),
        "",
      ]),
      `Transfer the exact amount, write your tracking code in the reference, then email your payment slip to ${SUPPORT_EMAIL}.`,
      `Track your order: ${trackUrl}`,
    ].join("\n");

    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send(
      {
        from,
        to: o.customer_email,
        replyTo: SUPPORT_EMAIL,
        subject: `Order received: ${o.order_number} (payment pending)`,
        html,
        text,
      },
      { idempotencyKey: `order-placed/${orderId}` },
    );

    if (sendError) console.error("[order-placed-email] Resend rejected", sendError);
  } catch (e) {
    console.error("[order-placed-email] unexpected failure", e);
  }
}