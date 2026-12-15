// Turns Midtrans's status words into the words our database accepts.
// Used by the webhook and by the admin "Re-check payment" button, so both
// read a payment the same way.
//
// Our words (the same list apply_midtrans_notification() accepts):
//   pending | paid | failed | expired | cancelled | refunded
//
// Pure function with no imports.

export type OurPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "cancelled"
  | "refunded";

export type MidtransStatusFields = {
  transaction_status?: unknown;
  fraud_status?: unknown;
};

const text = (v: unknown): string =>
  typeof v === "string" ? v.trim().toLowerCase() : "";

// Returns null when the notification should NOT change anything. The
// webhook still answers 200 (so Midtrans stops retrying), logs the case,
// and leaves it for an admin to look at in the Midtrans dashboard.
export function mapMidtransStatus(
  fields: MidtransStatusFields,
): OurPaymentStatus | null {
  const status = text(fields.transaction_status);
  const fraud = text(fields.fraud_status);

  switch (status) {
    // Money received.
    case "settlement":
      return "paid";

    // Card payments arrive as "capture". It only counts as paid when the
    // fraud check accepted it. "challenge" means Midtrans is holding it
    // for a manual decision, so it stays pending until a later
    // notification settles it.
    case "capture":
      if (fraud === "accept" || fraud === "") return "paid";
      if (fraud === "challenge") return "pending";
      return "failed"; // deny or anything unexpected

    // Waiting for the customer (bank transfer, e-wallet, card 3-D Secure).
    case "pending":
    case "authorize":
      return "pending";

    // The payment did not go through.
    case "deny":
    case "failure":
      return "failed";
    case "cancel":
      return "cancelled";
    case "expire":
      return "expired";

    // Full refund only. A partial refund must not mark the whole payment
    // as refunded, so it falls through to null (admin decides).
    case "refund":
      return "refunded";

    // partial_refund, chargeback, partial_chargeback, and any word we do
    // not know yet: do nothing automatically.
    default:
      return null;
  }
}

// Whether this payment is finished for good (no more changes expected from
// the customer). Used to decide if a new attempt is allowed.
export function isFinalFailure(status: OurPaymentStatus): boolean {
  return status === "failed" || status === "expired" || status === "cancelled";
}