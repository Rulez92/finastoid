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

// One label/value row of the details card.
const row = (label: string, value: string, last = false) => `
<tr>
  <td style="padding:12px 18px;${last ? "" : "border-bottom:1px solid #E4DAC8;"}font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#7A6F66;width:38%;vertical-align:top;">${label}</td>
  <td style="padding:12px 18px;${last ? "" : "border-bottom:1px solid #E4DAC8;"}font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#2B1810;vertical-align:top;">${esc(value)}</td>
</tr>`;

function buildOrderEmail(d: {
  orderNumber: string;
  total: string;
  shipping: string;
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  affiliateName: string;
  associateName: string;
  code: string;
  createdAt: string;
  items: { name: string; variant: string; quantity: number }[];
  adminUrl: string;
}) {
  const itemsHtml = d.items
    .map(
      (i, idx) => `
<tr>
  <td style="padding:12px 18px;${idx === d.items.length - 1 ? "" : "border-bottom:1px solid #E4DAC8;"}font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#2B1810;">
    <strong>${esc(i.name)}</strong>${i.variant ? `<br /><span style="font-size:12px;color:#7A6F66;">${esc(i.variant)}</span>` : ""}
  </td>
  <td align="right" style="padding:12px 18px;${idx === d.items.length - 1 ? "" : "border-bottom:1px solid #E4DAC8;"}font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#234D2A;white-space:nowrap;">&times; ${i.quantity}</td>
</tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <title>New order ${esc(d.orderNumber)} | FINASTO™</title>
</head>
<body style="margin:0;padding:0;background-color:#F1EADB;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F1EADB;font-size:1px;line-height:1px;">
    New order ${esc(d.orderNumber)} (${esc(d.total)}) is waiting for payment. Affiliate: ${esc(d.affiliateName)}.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1EADB" style="background-color:#F1EADB;">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">

        <!-- Header -->
        <tr>
            <td align="center" bgcolor="#10260F" style="background-color:#10260F;background-image:linear-gradient(135deg,#10260F 0%,#1B4A24 100%);padding:34px 32px 30px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td align="center" style="padding:0;">
                    <a href="https://www.finasto.id" target="_blank" style="text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:bold;letter-spacing:8px;color:#E0A56D;">
                      FINASTO™
                    </a>
                  </td>
                </tr>
              </table>
              
            </td>
          </tr>
        <tr><td height="4" bgcolor="#C9803F" style="height:4px;line-height:4px;font-size:0;background-color:#C9803F;">&nbsp;</td></tr>

        <!-- Badge + title -->
        <tr>
          <td align="center" style="padding:34px 32px 0 32px;">
            <span style="display:inline-block;background-color:#FBF0E0;color:#8A5A1F;border:1px solid #E9CFA3;border-radius:999px;padding:7px 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">New Order &middot; Payment Pending</span>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:20px 36px 0 36px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#2B1810;font-weight:bold;">Order ${esc(d.orderNumber)}</td>
        </tr>
        <tr>
          <td align="center" style="padding:14px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#5F554D;">
            A new order was placed on ${esc(d.createdAt)} and is waiting for payment confirmation.
          </td>
        </tr>

        <!-- Total highlight -->
        <tr>
          <td align="center" style="padding:26px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#10260F" style="background-color:#10260F;border-radius:14px;border:2px solid #C9803F;"><tr>
              <td align="center" style="padding:20px 16px;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#E0A56D;">Order total</div>
                <div style="margin-top:6px;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:bold;color:#F7F1E6;">${esc(d.total)}</div>
              </td>
            </tr></table>
          </td>
        </tr>

        <!-- Referral (affiliate / associate / code) -->
        <tr>
          <td style="padding:26px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#234D2A;">Referral</td>
        </tr>
        <tr>
          <td style="padding:10px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="background-color:#F7F1E6;border-radius:12px;">
              ${row("Affiliate", d.affiliateName)}
              ${row("Associate", d.associateName)}
              ${row("Order code", d.code, true)}
            </table>
          </td>
        </tr>

        <!-- Customer -->
        <tr>
          <td style="padding:26px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#234D2A;">Customer</td>
        </tr>
        <tr>
          <td style="padding:10px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="background-color:#F7F1E6;border-radius:12px;">
              ${row("Name", d.customerName)}
              ${row("Email", d.customerEmail)}
              ${row("Phone", d.customerPhone)}
              ${row("Country", d.country)}
              ${row("Shipping", d.shipping)}
              ${row("Payment", d.paymentStatus, true)}
            </table>
          </td>
        </tr>

        <!-- Items -->
        <tr>
          <td style="padding:26px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#234D2A;">Items</td>
        </tr>
        <tr>
          <td style="padding:10px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="background-color:#F7F1E6;border-radius:12px;">
              ${itemsHtml}
            </table>
          </td>
        </tr>

        <!-- Button -->
        <tr>
          <td align="center" style="padding:30px 32px 6px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td align="center" bgcolor="#234D2A" style="background-color:#234D2A;border-radius:999px;border:2px solid #C9803F;">
                <a href="${esc(d.adminUrl)}" target="_blank" style="display:inline-block;padding:16px 44px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#F7F1E6;text-decoration:none;border-radius:999px;">View order &rarr;</a>
              </td>
            </tr></table>
          </td>
        </tr>

        <tr>
          <td align="center" style="padding:24px 40px 34px 40px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#7A6F66;">
            Confirm payment from the admin Orders page to start fulfillment.<br />
            This is an automated notification for the FINASTO™ team.
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" bgcolor="#10260F" style="background-color:#10260F;padding:18px 32px;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:2px;color:#E0A56D;">&copy; FINASTO™</td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// Never throws: a failed email must not break checkout.
export async function notifyNewOrder(orderId: string): Promise<void> {
  try {
    const apiKey = process.env.RESEND_KEY;
    const from = process.env.SUPPORT_FROM_EMAIL;
        const to = (process.env.ORDER_NOTIFY_EMAIL ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!apiKey || !from || to.length === 0) {
      console.error("[order-notify] Missing env vars");
      return;
    }

    const admin = createAdminClient();
    const { data: o, error } = await admin
      .from("orders")
      .select(
        `order_number, customer_name, customer_email, customer_phone, country,
         order_currency, total_amount, shipping_amount, shipping_is_free,
         payment_status, affiliate_id, stockist_id,
         created_at,
         order_items ( product_name, variant_name, quantity ),
         order_codes!order_code_id ( code )`,
      )
      .eq("id", orderId)
      .maybeSingle();

    if (error || !o) {
      console.error("[order-notify] order not found", error);
      return;
    }

    const [aff, stk] = await Promise.all([
      o.affiliate_id
        ? admin.from("affiliates").select("name").eq("profile_id", o.affiliate_id).maybeSingle()
        : null,
      o.stockist_id
        ? admin.from("stockists").select("name").eq("profile_id", o.stockist_id).maybeSingle()
        : null,
    ]);

    const affiliateName =
      aff?.data?.name ?? (o.affiliate_id ? "Affiliate" : "None (direct)");
    const associateName = stk?.data?.name ?? "None";
    const code =
      (Array.isArray(o.order_codes) ? o.order_codes[0] : o.order_codes)?.code ??
      "None";

    const total = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: o.order_currency,
    }).format(Number(o.total_amount));

    const shipping = o.shipping_is_free
      ? "Free"
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: o.order_currency,
        }).format(Number(o.shipping_amount));

   

    const createdAt = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date(o.created_at)) + " UTC";

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE).replace(/\/$/, "");
    const adminUrl = `${siteUrl}/admin/orders/${orderId}`;

    const items = (o.order_items ?? []).map((i) => ({
      name: i.product_name,
      variant: i.variant_name ?? "",
      quantity: i.quantity,
    }));

    const html = buildOrderEmail({
      orderNumber: o.order_number,
      total,
      shipping,
      paymentStatus: o.payment_status,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone ?? "-",
      country: o.country ?? "-",
      affiliateName,
      associateName,
      code,
      createdAt,
      items,
      adminUrl,
    });

    const subject = `New order ${o.order_number} (payment pending) | Affiliate: ${affiliateName}`;

    const text = [
      `FINASTO™ - New order ${o.order_number} (payment pending)`,
      `Total: ${total} (shipping: ${shipping})`,
      `Customer: ${o.customer_name} (${o.customer_email})`,
      `Affiliate: ${affiliateName}`,
      `Associate: ${associateName}`,
      `Order code: ${code}`,
      `Items: ${items.map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ""} x${i.quantity}`).join(", ")}`,
      `View order: ${adminUrl}`,
    ].join("\n");

    const resend = new Resend(apiKey);
    const { data: sent, error: sendError } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });

    if (sendError) console.error("[order-notify] Resend rejected", sendError);
    else console.log("[order-notify] sent", sent?.id);
  } catch (e) {
    console.error("[order-notify] unexpected failure", e);
  }
}