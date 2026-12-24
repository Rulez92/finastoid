"use server";

import { getStorefrontCurrencyContext } from "@/lib/rates";
import {
  getShippingQuote,
  toShippingCurrency,
  type ShippingQuote,
} from "@/lib/checkout/shipping-quote";

// Display only: createOrder looks the price up again on the server.
export async function getShippingQuoteAction(
  country: string,
  isCodeOrder = false,
): Promise<ShippingQuote> {
  const { currency } = await getStorefrontCurrencyContext();
  return getShippingQuote(
    String(country ?? "").slice(0, 2),
    isCodeOrder ? "USD" : toShippingCurrency(currency),
  );
}