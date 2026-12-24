"use client";

// src/components/checkout/checkout-client.tsx  (NEW)
//
// Holds the one piece of state the form and the order summary share: the
// order code a partner has applied. page.tsx stays a server component.

import { useEffect, useState } from "react";
import { getShippingQuoteAction } from "@/lib/checkout/shipping-actions";
import type { ShippingQuote } from "@/lib/checkout/shipping-quote";
import { Row, Col } from "antd";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderSummary } from "@/components/checkout/order-summary";
import type { CodePreview } from "@/lib/checkout/offline-order-actions";

export function CheckoutClient({
  canUseCodes,
  initialCode,
}: {
  canUseCodes: boolean;
  initialCode?: string;
}) {
    const [codePreview, setCodePreview] = useState<CodePreview | null>(null);
  const [country, setCountry] = useState<string | undefined>(undefined);
  const [shipping, setShipping] = useState<ShippingQuote | null>(null);

  // Ask the server for the price whenever the delivery country changes.
  useEffect(() => {
    setShipping(null);
    if (!country) return;
    let cancelled = false; // ignore a late answer for an old country
   getShippingQuoteAction(country, !!codePreview)
      .then((quote) => {
        if (!cancelled) setShipping(quote);
      })
      .catch(() => {
        if (!cancelled) {
          setShipping({ available: false, country, currency: "USD", reason: "unavailable" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [country, codePreview]);

  const shippingLoading = !!country && !shipping;

  return (
        <Row gutter={[32, 32]} className="mt-6">
      <Col xs={24} lg={16}>
        <CheckoutForm
          canUseCodes={canUseCodes}
          initialCode={initialCode}
          onCodePreviewChange={setCodePreview}
          onCountryChange={setCountry}
          shipping={shipping}
          shippingLoading={shippingLoading}
        />
      </Col>
      <Col xs={24} lg={8}>
        {/* Stays in view while the form scrolls on desktop */}
        <div className="lg:sticky lg:top-6 lg:mt-[58px]">
          <OrderSummary
            codePreview={codePreview}
            shipping={shipping}
            shippingLoading={shippingLoading}
          />
        </div>
      </Col>
    </Row>
  );
}