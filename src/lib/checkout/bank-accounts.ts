// src/lib/checkout/bank-accounts.ts
//
// Step 1 of the offline flow: the bank details shown to customers after they
// place an order. DUMMY VALUES. Replace them with Finasto's real accounts
// before launch. Safe for the browser: customers are meant to see all of this.
//
// WhatsApp number: set NEXT_PUBLIC_WHATSAPP_NUMBER (digits, with country
// code, no "+") in .env.local, or edit the fallback below.

export type BankAccount = {
  id: string;
  country: string;
  currency: "USD" | "IDR";
  bankName: string;
  accountName: string;
  accountNumber: string;
  // Extra lines such as IBAN, SWIFT or branch.
  extras: { label: string; value: string }[];
};

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "pk",
    country: "Pakistan",
    currency: "USD",
    bankName: "Bank Demo Pakistan",
    accountName: "Finasto Pvt Ltd (demo)",
    accountNumber: "0000 0000 0000 00",
    extras: [
      { label: "IBAN", value: "PK00DEMO0000000000000000" },
      { label: "SWIFT", value: "DEMOPKKA" },
      { label: "Branch", value: "Main Branch, Karachi" },
    ],
  },
  {
    id: "id",
    country: "Indonesia",
    currency: "IDR",
    bankName: "Bank Demo Indonesia",
    accountName: "PT Finasto Demo",
    accountNumber: "000 000 0000",
    extras: [
      { label: "SWIFT", value: "DEMOIDJA" },
      { label: "Branch", value: "KCP Jakarta" },
    ],
  },
];

// The account that matches the order currency comes first.
export function accountsFor(currency: "USD" | "IDR"): BankAccount[] {
  return [...BANK_ACCOUNTS].sort(
    (a, b) => Number(b.currency === currency) - Number(a.currency === currency),
  );
}

const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "620000000000"
).replace(/\D/g, "");

// Opens WhatsApp with the order number and amount already typed in. The
// customer attaches the payment slip themselves, WhatsApp cannot do that.
export function buildWhatsappLink(trackingCode: string, amountText: string) {
  const text =
    `Hello Finasto, I have paid for order ${trackingCode} ` +
    `(${amountText}). Please find my payment slip attached.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}