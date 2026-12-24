// "use client";

// import Image from "next/image";
// import Link from "next/link";
// import { useCart } from "@/components/providers/cart-provider";
// import { useMarket } from "@/components/providers/market-provider";
// import { getPriceInfo } from "@/data/products";
// import { useProducts } from "@/components/providers/products-provider";
// import { formatPrice } from "@/lib/utils";

// // Read-only order summary for the checkout page. Deliberately reuses the
// // exact same data/calculation pattern as CartDrawer (products prop +
// // getPrice(product, currency)) rather than inventing a second way to
// // compute a cart total — so the subtotal shown here can never disagree
// // with what the customer saw in the cart drawer a moment earlier.
// //
// // No quantity controls here on purpose — editing the cart happens in the
// // drawer; this page is for reviewing and confirming, not adjusting.

// export function OrderSummary() {
//   const products = useProducts();
//   const { lines } = useCart();
//   const { market } = useMarket();
//   const currency = market.currencyCode;

//   const items = lines.flatMap((line) => {
//     const product = products.find((p) => p.id === line.productId);
//     return product ? [{ product, quantity: line.quantity }] : [];
//   });

//   const subtotal = items.reduce(
//     (sum, { product, quantity }) =>
//       sum + getPrice(product, currency) * quantity,
//     0,
//   );

//   if (items.length === 0) {
//     return (
//       <div className="rounded-2xl border border-dashed border-border-strong bg-white p-8 text-center">
//         <p className="font-sans text-[14px] text-espresso">Your bag is empty</p>
//         <Link
//           href="/shop"
//           className="mt-3 inline-flex h-10 items-center justify-center rounded-full bg-espresso px-5 font-sans text-[13px] font-medium text-cream transition-colors hover:bg-espresso-deep"
//         >
//           Browse the collection
//         </Link>
//       </div>
//     );
//   }

//   return (
//     <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
//       <h2 className="font-display text-[22px] leading-tight text-espresso">
//         Order Summary
//       </h2>

//       <ul className="mt-5 flex flex-col gap-4">
//         {items.map(({ product, quantity }) => {
//           const unitPrice = getPrice(product, currency);
//           return (
//             <li key={product.id} className="flex gap-3">
//               <div
//                 style={{
//                   background: `linear-gradient(to bottom, ${product.accentColor}26, #ffffff)`,
//                 }}
//                 className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-border"
//               >
//                 <Image
//                   src={product.image}
//                   alt={`${product.name} — ${product.category} pouch`}
//                   fill
//                   sizes="64px"
//                   className="object-contain p-1.5"
//                 />
//                 <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-espresso font-sans text-[11px] font-medium text-cream">
//                   {quantity}
//                 </span>
//               </div>

//               <div className="min-w-0 flex-1">
//                 <p className="truncate font-sans text-[14px] font-medium text-espresso">
//                   {product.name}
//                 </p>
//                 {product.weight && (
//                   <p className="font-sans text-[12px] text-warm-gray">
//                     {product.weight}
//                   </p>
//                 )}
//               </div>

//               <p className="shrink-0 font-sans text-[14px] font-medium text-espresso">
//                 {formatPrice(unitPrice * quantity, currency)}
//               </p>
//             </li>
//           );
//         })}
//       </ul>

//       <div className="mt-5 border-t border-border pt-4">
//         <div className="flex items-center justify-between">
//           <span className="font-sans text-[14px] text-espresso/80">
//             Subtotal
//           </span>
//           <span className="font-sans text-[18px] font-semibold text-espresso">
//             {formatPrice(subtotal, currency)}
//           </span>
//         </div>
//         <p className="mt-1 font-sans text-[12px] text-warm-gray">
//           Shipping and taxes are calculated after order confirmation.
//         </p>
//       </div>
//     </div>
//   );
// }

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useMarket } from "@/components/providers/market-provider";
import { useReferralDiscount } from "@/components/providers/referral-discount-provider";
import { applyDiscount } from "@/lib/checkout/discount";
import { getPriceInfo } from "@/data/products";
import { useProducts } from "@/components/providers/products-provider";
import { formatPrice } from "@/lib/utils";
import { CodePreview } from "@/lib/checkout/offline-order-actions";
import type { ShippingQuote } from "@/lib/checkout/shipping-quote";

// Read-only order summary for the checkout page. Deliberately reuses the
// exact same data/calculation pattern as CartDrawer (products prop +
// getPrice(product, currency)) rather than inventing a second way to
// compute a cart total — so the subtotal shown here can never disagree
// with what the customer saw in the cart drawer a moment earlier.
//
// No quantity controls here on purpose — editing the cart happens in the
// drawer; this page is for reviewing and confirming, not adjusting.

const CARD =
  "rounded-3xl border border-border bg-cream-soft shadow-[0_1px_2px_rgba(60,40,25,0.04),0_18px_40px_-18px_rgba(60,40,25,0.18)]";

export function OrderSummary({
  codePreview,
  shipping,
  shippingLoading,
}: {
  codePreview?: CodePreview | null;
  shipping: ShippingQuote | null;
  shippingLoading: boolean;
}) {
  const shippingText = () => {
    if (shippingLoading) return "Calculating...";
    if (!shipping) return "Select a country";
    if (!shipping.available) {
      return shipping.reason === "unavailable"
        ? "Not available right now"
        : "No delivery to this country";
    }
    return shipping.isFree ? "Free Delivery" : formatPrice(shipping.amount, shipping.currency);
  };
  // Added to a total only when known and in the same currency.
  const shippingIn = (cur: string) =>
    shipping?.available && shipping.currency === cur ? shipping.amount : null;
  const products = useProducts();
  const { lines } = useCart();
    const { market } = useMarket();
  const discountPercent = useReferralDiscount();
    const items = lines.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });

  // One currency for the whole order: the chosen one only if every item has
  // a verified price in it, otherwise USD for all items (never mixed).
  const currency = items.every(
    ({ product }) => product.prices[market.currencyCode] !== undefined,
  )
    ? market.currencyCode
    : "USD";

  const subtotal = items.reduce(
    (sum, { product, quantity }) =>
      sum + getPriceInfo(product, currency).amount * quantity,
    0,
  );

   const itemCount = items.reduce((n, { quantity }) => n + quantity, 0);
  const discount = applyDiscount(subtotal, discountPercent, currency);

    // Order code applied: show the code's pack and price, not the cart
  if (codePreview) {
    const { regularTotal, total } = codePreview;
    const money = (n: number) => formatPrice(n, codePreview.currency);
    const isCheaper = regularTotal !== null && regularTotal > total;

    return (
      <div className={`${CARD} p-5 sm:p-8`}>
        <h2 className="font-display text-[22px] leading-tight text-espresso">
          Order Summary
        </h2>

        <div className="mt-5 border-t border-border pt-5 font-sans">
          <p className="text-[14px] font-medium text-espresso">
            {codePreview.productName}
          </p>
          <p className="mt-0.5 text-[12px] text-warm-gray">
            {codePreview.variantName} · Qty {codePreview.quantity}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-border pt-5">
          {isCheaper && (
            <div className="flex items-center justify-between font-sans text-[14px] text-espresso/80">
              <span>Regular price</span>
              <span className="line-through">{money(regularTotal)}</span>
            </div>
          )}
                    <div className="flex items-center justify-between font-sans text-[14px] text-espresso/80">
            <span>Your code price</span>
            <span>{money(total)}</span>
          </div>
          <div className="flex items-center justify-between font-sans text-[14px] text-espresso/80">
            <span>Shipping</span>
            <span>{shippingText()}</span>
          </div>
          <div className="flex items-end justify-between border-t border-dashed border-border-strong pt-4">
            <span className="font-display text-[18px] text-espresso">
              {shippingIn(codePreview.currency) === null ? "Total before shipping" : "Total"}
            </span>
            <span className="font-display text-[26px] leading-none text-espresso">
              {money(total + (shippingIn(codePreview.currency) ?? 0))}
            </span>
          </div>
        </div>
      </div>
    );
  }

    if (items.length === 0) {
    return (
      <div className="relative isolate overflow-hidden rounded-3xl border border-green/15 bg-gradient-to-b from-[#f7f1e6] via-cream to-[#eef3ea] px-6 py-12 text-center shadow-[0_1px_2px_rgba(16,38,15,0.04),0_24px_48px_-24px_rgba(16,38,15,0.25)] sm:px-10 sm:py-14">
        {/* Top accent line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-deep via-copper to-green"
        />
        {/* Soft dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(#234d2a_1px,transparent_1px)] [background-size:20px_20px]"
        />

        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-deep to-green text-cream shadow-[0_16px_32px_-16px_rgba(16,38,15,0.6)] ring-8 ring-white/70">
          <ShoppingBag className="h-8 w-8" strokeWidth={1.4} aria-hidden="true" />
        </span>

        <h2 className="mt-7 font-display text-[24px] leading-tight text-green-deep sm:text-[28px]">
          Your cart is empty
        </h2>
        <p className="mx-auto mt-2 max-w-[280px] font-sans text-[14px] leading-relaxed text-warm-gray">
          Discover our teas and add your favorites.
        </p>

        <Link
  href="/shop"
  className="group mt-7 inline-flex h-12 touch-manipulation items-center justify-center gap-2 rounded-full bg-gradient-to-b from-green-deep to-green px-8 font-sans text-[14px] font-medium !text-white shadow-sm transition-all duration-200 hover:from-espresso hover:to-espresso hover:shadow-lg active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
>
  Browse the collection
  <ArrowRight
    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
    aria-hidden="true"
  />
</Link>
      </div>
    );
  }

  return (
    <div
      className={`${CARD} relative overflow-hidden bg-gradient-to-b from-cream-soft to-cream`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-espresso via-copper to-green"
      />
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-cream to-cream-soft px-5 py-4 pt-5 sm:px-8 sm:py-5 sm:pt-6">
        <h2 className="font-display text-[22px] leading-tight text-espresso">
          Order Summary
        </h2>
        <span className="rounded-full bg-white px-3 py-1 font-sans text-[12px] font-medium text-espresso/80 ring-1 ring-border">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="p-5 sm:p-8">
        <ul className="flex max-h-[340px] flex-col gap-4 overflow-y-auto px-2 pt-2">
          {items.map(({ product, quantity }) => {
            const unitPrice = getPriceInfo(product, currency).amount;
            return (
              <li key={product.id} className="flex items-center gap-3 sm:gap-4">
                <div
                  style={{
                    background: `linear-gradient(to bottom, ${product.accentColor}26, #ffffff)`,
                  }}
                  className="relative h-[68px] w-[68px] shrink-0 rounded-2xl border border-border"
                >
                  <div className="absolute inset-0 overflow-hidden rounded-2xl">
                    <Image
                      src={product.image}
                      alt={`${product.name} — ${product.category} pouch`}
                      fill
                      sizes="68px"
                      className="object-contain p-1.5"
                    />
                  </div>
                  <span className="absolute -right-2 -top-2 z-10 flex h-5 min-w-5 items-center justify-center whitespace-nowrap rounded-full bg-espresso px-1.5 font-sans text-[11px] font-medium leading-none text-cream ring-2 ring-white">
                    {quantity}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-[14px] font-medium text-espresso">
                    {product.name}
                  </p>
                  {product.weight && (
                    <p className="mt-0.5 font-sans text-[12px] text-warm-gray">
                      {product.weight}
                    </p>
                  )}
                  {quantity > 1 && (
                    <p className="mt-0.5 font-sans text-[12px] text-warm-gray">
                      {formatPrice(unitPrice, currency)} each
                    </p>
                  )}
                </div>

                <p className="shrink-0 font-sans text-[14px] font-semibold text-espresso">
                  {formatPrice(unitPrice * quantity, currency)}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 space-y-3 border-t border-border pt-5">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[14px] text-espresso/80">
              Subtotal
            </span>
            <span className="font-sans text-[14px] font-medium text-espresso">
              {formatPrice(subtotal, currency)}
            </span>
          </div>
                           {discount.discountAmount > 0 && (
            <div className="flex items-center justify-between font-sans text-[14px] text-green">
              <span>Discount ({discount.discountPercent}%)</span>
              <span className="font-medium">
                − {formatPrice(discount.discountAmount, currency)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between font-sans text-[14px] text-espresso/80">
            <span>Shipping</span>
            <span>{shippingText()}</span>
          </div>
          <div className="flex items-end justify-between border-t border-dashed border-border-strong pt-4">
            <span className="font-display text-[18px] text-espresso">
              {shippingIn(currency) === null ? "Total before shipping" : "Total"}
            </span>
            <span className="font-display text-[26px] leading-none text-espresso">
              {formatPrice(
                Math.round((discount.total + (shippingIn(currency) ?? 0)) * 100) / 100,
                currency,
              )}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl bg-cream/70 px-4 py-4 ring-1 ring-border sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-green ring-1 ring-border">
              <Mail className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="font-sans text-[12px] leading-snug text-espresso/80">
              Tracking code sent by email
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-copper ring-1 ring-border">
              <Truck className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="font-sans text-[12px] leading-snug text-espresso/80">
              Delivered by trusted couriers
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}