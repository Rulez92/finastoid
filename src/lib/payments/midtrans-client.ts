import "server-only";

// The only file that talks to Midtrans. Two calls:
//   createSnapTransaction()  asks Midtrans for a payment token (Snap)
//   getTransactionStatus()   asks Midtrans what really happened to a payment
//
// No package is needed: Midtrans is a plain HTTPS API, so we use fetch.
// The server key lives only in the environment (never in code, never sent
// to the browser, never logged), and every call has a time limit so a slow
// gateway cannot hang checkout.
//
// Environment variables
//   MIDTRANS_SERVER_KEY      secret key (sandbox or production)
//   MIDTRANS_IS_PRODUCTION   "true" for live, anything else means sandbox

const SNAP_URL = {
  sandbox: "https://app.sandbox.midtrans.com/snap/v1/transactions",
  production: "https://app.midtrans.com/snap/v1/transactions",
} as const;

const API_URL = {
  sandbox: "https://api.sandbox.midtrans.com/v2",
  production: "https://api.midtrans.com/v2",
} as const;

const TIMEOUT_MS = 15_000;

// Midtrans allows letters, numbers and - _ ~ . in an order id, up to 50.
const PROVIDER_ORDER_ID_RE = /^[A-Za-z0-9._~-]{1,50}$/;

function getConfig(): { serverKey: string; mode: "sandbox" | "production" } | null {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) return null;
  return {
    serverKey,
    mode: process.env.MIDTRANS_IS_PRODUCTION === "true" ? "production" : "sandbox",
  };
}

function authHeader(serverKey: string): string {
  // Midtrans uses HTTP Basic auth: the server key is the username and the
  // password is empty.
  return "Basic " + Buffer.from(`${serverKey}:`).toString("base64");
}

async function midtransFetch(
  url: string,
  serverKey: string,
  init: { method: "GET" | "POST"; body?: unknown },
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: init.method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: authHeader(serverKey),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: controller.signal,
    });

    let json: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = await res.json();
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        json = parsed as Record<string, unknown>;
      }
    } catch {
      // Not JSON (for example a gateway error page): leave json as null.
    }
    return { status: res.status, json };
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* 1) Create a Snap payment token                                       */
/* ------------------------------------------------------------------ */

export type CreateSnapInput = {
  providerOrderId: string; // unique per attempt, e.g. FIN-20261203-AB12CD34-1
  grossAmount: number; // whole rupiah, from getIdrChargeAmount()
  itemName: string; // shown on the Midtrans payment page
  customer: { name: string; email: string; phone?: string | null };
  finishUrl?: string; // where Midtrans sends the customer afterwards
};

export type CreateSnapResult =
  | { ok: true; token: string; redirectUrl: string }
  | { ok: false; error: string };

export async function createSnapTransaction(
  input: CreateSnapInput,
): Promise<CreateSnapResult> {
  const config = getConfig();
  if (!config) {
    console.error("[midtrans] MIDTRANS_SERVER_KEY is not set");
    return { ok: false, error: "Online payment is not available right now." };
  }

  if (!PROVIDER_ORDER_ID_RE.test(input.providerOrderId)) {
    return { ok: false, error: "This order cannot be paid online." };
  }
  if (!Number.isSafeInteger(input.grossAmount) || input.grossAmount < 1) {
    return { ok: false, error: "This order cannot be paid online." };
  }

  // ONE line item whose price equals the charged amount. Midtrans rejects
  // a request when the item lines do not add up exactly to gross_amount,
  // and a referral discount would make separate product lines miss by
  // exactly that discount. The full product list stays on our order.
  const body = {
    transaction_details: {
      order_id: input.providerOrderId,
      gross_amount: input.grossAmount,
    },
    item_details: [
      {
        id: input.providerOrderId.slice(0, 50),
        name: input.itemName.slice(0, 50), // Midtrans limit
        price: input.grossAmount,
        quantity: 1,
      },
    ],
    customer_details: {
      first_name: input.customer.name.slice(0, 255),
      email: input.customer.email,
      ...(input.customer.phone ? { phone: input.customer.phone.slice(0, 255) } : {}),
    },
    // The payment link stops working after 24 hours.
    expiry: { unit: "hours", duration: 24 },
    ...(input.finishUrl ? { callbacks: { finish: input.finishUrl } } : {}),
  };

  try {
    const { status, json } = await midtransFetch(SNAP_URL[config.mode], config.serverKey, {
      method: "POST",
      body,
    });

    const token = typeof json?.token === "string" ? json.token : null;
    const redirectUrl = typeof json?.redirect_url === "string" ? json.redirect_url : null;

    if (status >= 200 && status < 300 && token && redirectUrl) {
      return { ok: true, token, redirectUrl };
    }

    // The reason goes to the server log only. The customer sees a general
    // message, so gateway details never reach the browser.
    console.error("[midtrans] create token failed", {
      status,
      messages: json?.error_messages ?? json?.status_message ?? null,
    });
    return { ok: false, error: "We could not start the payment. Please try again." };
  } catch (err) {
    console.error("[midtrans] create token error", err instanceof Error ? err.name : err);
    return { ok: false, error: "We could not reach the payment service. Please try again." };
  }
}

/* ------------------------------------------------------------------ */
/* 2) Ask Midtrans what really happened                                 */
/* ------------------------------------------------------------------ */

// The fields we read. Midtrans sends more; unknown ones are kept as is.
export type MidtransStatusResponse = {
  status_code?: string;
  transaction_status?: string;
  fraud_status?: string;
  order_id?: string;
  gross_amount?: string; // text such as "129000.00"
  payment_type?: string;
  transaction_id?: string;
  signature_key?: string;
  [key: string]: unknown;
};

export type StatusResult =
  | { ok: true; data: MidtransStatusResponse }
  | { ok: false; error: string };

export async function getTransactionStatus(
  providerOrderId: string,
): Promise<StatusResult> {
  const config = getConfig();
  if (!config) {
    console.error("[midtrans] MIDTRANS_SERVER_KEY is not set");
    return { ok: false, error: "Payment service is not configured." };
  }
  if (!PROVIDER_ORDER_ID_RE.test(providerOrderId)) {
    return { ok: false, error: "Invalid payment reference." };
  }

  try {
    const url = `${API_URL[config.mode]}/${encodeURIComponent(providerOrderId)}/status`;
    const { json } = await midtransFetch(url, config.serverKey, { method: "GET" });

    if (!json) {
      return { ok: false, error: "Payment service returned an unreadable answer." };
    }

    // Midtrans answers HTTP 200 even for an unknown order and puts the real
    // result in the body's status_code ("404" = no such transaction). The
    // caller must read data.status_code and never assume success from the
    // HTTP status alone.
    return { ok: true, data: json as MidtransStatusResponse };
  } catch (err) {
    console.error("[midtrans] status check error", err instanceof Error ? err.name : err);
    return { ok: false, error: "Could not reach the payment service." };
  }
}