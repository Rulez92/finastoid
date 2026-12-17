// The ONE place that decides how many rupiah Midtrans is asked to charge.
// Everything that talks to Midtrans (the Snap token request, the webhook
// amount check) must use this file, so the amount can never be worked out
// two different ways.
//
// Rules
//   - The amount comes from the order saved in the database, never from
//     the browser.
//   - Midtrans only accepts IDR, in whole rupiah (no decimals).
//   - Indonesian orders already hold a fixed IDR price (set by the admin),
//     so no exchange rate is used and the charge equals the price shown.
//   - Any other currency is refused for now. When the live exchange-rate
//     step is built, THIS file is the only place that changes: it will
//     convert a USD order to rupiah, and refuse when the rate is missing
//     or too old.
//
// Pure functions with no imports, so it can be used from server actions,
// the webhook and tests alike.

// Midtrans rejects non-integer amounts. This also guards against a bad
// value reaching the gateway through arithmetic mistakes.
const MAX_IDR_AMOUNT = 999_999_999_999; // far above any real order

export type IdrChargeResult =
  | { ok: true; amount: number } // whole rupiah, greater than 0
  | { ok: false; error: string };

export function getIdrChargeAmount(order: {
  order_currency: string;
  total_amount: number | string;
}): IdrChargeResult {
  const currency = String(order.order_currency ?? "").toUpperCase();

  if (currency !== "IDR") {
    return {
      ok: false,
      error:
        "Online payment is currently available for Indonesian rupiah orders only.",
    };
  }

  const total = Number(order.total_amount);
  if (!Number.isFinite(total) || total <= 0) {
    return { ok: false, error: "This order has no payable amount." };
  }

  // Round once, to the nearest whole rupiah. The database compares the
  // webhook amount with round(total_amount), so both sides agree.
  const amount = Math.round(total);

  if (amount < 1 || amount > MAX_IDR_AMOUNT || !Number.isSafeInteger(amount)) {
    return { ok: false, error: "This order amount cannot be paid online." };
  }

  return { ok: true, amount };
}   