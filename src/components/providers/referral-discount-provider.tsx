"use client";

import { createContext, useContext } from "react";

// Shares the referral discount percent with client components.
// Display only: createOrder works out the real discount on the server.
const ReferralDiscountContext = createContext(0);

export function ReferralDiscountProvider({
  percent,
  children,
}: {
  percent: number;
  children: React.ReactNode;
}) {
  return (
    <ReferralDiscountContext.Provider value={percent}>
      {children}
    </ReferralDiscountContext.Provider>
  );
}

export function useReferralDiscount() {
  return useContext(ReferralDiscountContext);
}