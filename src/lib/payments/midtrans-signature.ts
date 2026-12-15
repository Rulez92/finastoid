import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

// Checks that a payment notification really came from Midtrans.
//
// Midtrans signs every notification with:
//   SHA512( order_id + status_code + gross_amount + SERVER_KEY )
// and sends the result in the "signature_key" field. Only someone who
// knows our server key can produce a matching value.
//
// Important: gross_amount must be used EXACTLY as Midtrans sent it, as
// text (for example "129000.00"). Turning it into a number first would
// change the text and break the match.
//
// This is the first check, not the only one. The webhook also asks
// Midtrans for the real status and compares the amount with our order.

export type MidtransSignatureFields = {
  order_id?: unknown;
  status_code?: unknown;
  gross_amount?: unknown;
  signature_key?: unknown;
};

function asText(value: unknown): string | null {
  if (typeof value === "string") return value;
  // Some payloads send numbers. Accept them, but never objects or null.
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

export function isValidMidtransSignature(
  fields: MidtransSignatureFields,
  serverKey: string | undefined,
): boolean {
  if (!serverKey) return false; // no key configured: refuse everything

  const orderId = asText(fields.order_id);
  const statusCode = asText(fields.status_code);
  const grossAmount = asText(fields.gross_amount);
  const received = asText(fields.signature_key);

  if (!orderId || !statusCode || !grossAmount || !received) return false;

  const expected = createHash("sha512")
    .update(orderId + statusCode + grossAmount + serverKey)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received.trim().toLowerCase(), "utf8");

  // timingSafeEqual throws if the lengths differ, so check first.
  if (a.length !== b.length) return false;

  // Constant-time comparison: the time taken never reveals how many
  // leading characters of a guessed signature were correct.
  return timingSafeEqual(a, b);
}