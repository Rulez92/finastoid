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

// Never throws: a failed email must not undo the status change.
export async function notifyOrderDelivered(orderId: string): Promise<void> {
  try {
    const apiKey = process.env.RESEND_KEY;
    const from = process.env.SUPPORT_FROM_EMAIL;
    if (!apiKey || !from) {
      console.error("[delivered-email] Missing env vars");
      return;
    }

    const admin = createAdminClient();
    const { data: o, error } = await admin
      .from("orders")
      .select("order_number, customer_name, customer_email, status")
      .eq("id", orderId)
      .maybeSingle();

    if (error || !o) {
      console.error("[delivered-email] order not found", error);
      return;
    }
    if (o.status !== "delivered" || !o.customer_email) return;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE).replace(/\/$/, "");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank you | FINASTO™</title>
</head>
<body style="margin:0;padding:0;background-color:#F1EADB;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1EADB">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">
        <tr>
          <td align="center" bgcolor="#10260F" style="padding:30px;border-bottom:4px solid #C9803F;font-family:Georgia,serif;font-size:30px;font-weight:bold;letter-spacing:8px;color:#E0A56D;">FINASTO™</td>
        </tr>
        <tr>
          <td align="center" style="${FONT}padding:34px 36px 0;font-size:15px;line-height:1.8;color:#5F554D;">
            <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:28px;color:#2B1810;">Thank you, ${esc(o.customer_name)}</h1>
            Your order <strong style="color:#2B1810;">${esc(o.order_number)}</strong>
            <a href="${esc(`${siteUrl}/copy-order?code=${encodeURIComponent(String(o.order_number))}`)}" title="Copy order code" aria-label="Copy order code" style="display:inline-block;margin:0 4px;padding:0 7px;border:1px solid #C9803F;border-radius:6px;font-size:16px;line-height:24px;color:#C9803F;text-decoration:none;">&#10697;</a>
            has been delivered.<br />
            We truly appreciate your trust in FINASTO™ and hope you enjoy your purchase.
            <p style="margin:16px 0 0;">If anything is not right with your order, simply reply to this email and we will be glad to help.</p>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 32px 34px;">
            <a href="${esc(siteUrl)}" style="${FONT}display:inline-block;padding:15px 40px;background-color:#234D2A;border-radius:999px;font-size:15px;font-weight:bold;color:#F7F1E6;text-decoration:none;">Visit FINASTO™</a>
            <p style="${FONT}margin:24px 0 0;font-size:14px;line-height:1.7;color:#5F554D;">Warm regards,<br />The FINASTO™ Team</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const text = [
      `Thank you, ${o.customer_name}.`,
      `Your order ${o.order_number} has been delivered.`,
      `We truly appreciate your trust in FINASTO™ and hope you enjoy your purchase.`,
      `Warm regards, The FINASTO™ Team`,
    ].join("\n");

    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send(
      {
        from,
        to: o.customer_email,
        replyTo: from,
        subject: `Thank you for your order ${o.order_number}`,
        html,
        text,
      },
      { idempotencyKey: `order-delivered/${orderId}` },
    );

    if (sendError) console.error("[delivered-email] Resend rejected", sendError);
  } catch (e) {
    console.error("[delivered-email] unexpected failure", e);
  }
}