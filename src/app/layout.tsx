import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AntdTheme } from "@/app/providers"; // adjust to where you created it
import { ThemeProvider } from "@/components/ThemeProvider";
import IntroGate from "@/components/layout/intro-gate";
import { MarketProvider } from "@/components/providers/market-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
// import { getStorefrontProducts } from "@/lib/storefront-queries";
import { getStorefrontProducts } from "@/lib/storefront-queries";
// import { canChooseCurrency } from "@/lib/geo-server";
import { ReferralDiscountBar } from "@/components/referral/referral-discount-bar";
import { AuthLoadingProvider } from "@/components/AuthLoadingProvider";
import { ProductsProvider } from "@/components/providers/products-provider";
import NextTopLoader from "nextjs-toploader";
import { GoogleTranslateLoader } from "@/components/layout/google-translate-loader";
import { ReferralDiscountProvider } from "@/components/providers/referral-discount-provider";
import { readReferralCode } from "@/lib/referral/referral-cookie";
import { resolveReferral } from "@/lib/referral/referral-queries";
import { canChooseCurrency } from "@/lib/geo-server";
const cormorant = localFont({
  variable: "--font-cormorant",
  display: "swap",
  src: [
    { path: "../fonts/CormorantGaramond-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/CormorantGaramond-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/CormorantGaramond-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/CormorantGaramond-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/CormorantGaramond-Italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/CormorantGaramond-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../fonts/CormorantGaramond-SemiBoldItalic.woff2", weight: "600", style: "italic" },
    { path: "../fonts/CormorantGaramond-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
});

const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: "../fonts/Inter-Variable.woff2",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.finasto.id/"),
  title: "FINASTO™ — Premium Bali Botanical Tea",
  description:
    "Finasto™ — Elevating Global Standards in Premium Tea and Coffee with Excellence.",
};
// metadataBase: new URL("https://your-domain.com"),

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // const products = await getStorefrontProducts();
     const [products, canChoose, referralCode] = await Promise.all([
    //  const [products, referralCode] = await Promise.all([

    getStorefrontProducts(),
    canChooseCurrency(),
    readReferralCode(),
  ]);
  const referral = referralCode ? await resolveReferral(referralCode) : null;
  const discountPercent = referral?.discountPercent ?? 0;
  return ( 
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
     
      <body className="min-h-full flex flex-col bg-cream text-espresso font-sans">
        <ThemeProvider>
          <AntdRegistry>
            <AntdTheme>
                            <NextTopLoader
                color="#b87333"
                height={3}
                showSpinner={false}
                shadow="0 0 10px #b87333"
              />
              <IntroGate />
              <AuthLoadingProvider>
                {/* <MarketProvider> */}
                                <MarketProvider canChooseCurrency={canChoose}>
                                
                                 {/* <MarketProvider > */}
                                    <ReferralDiscountProvider percent={discountPercent}>
                    <ProductsProvider products={products}>
                      <CartProvider>
                        {children}
                        <div className="notranslate" translate="no">
  <CartDrawer products={products} />
</div>
                        <ReferralDiscountBar />
                      </CartProvider>
                    </ProductsProvider>
                  </ReferralDiscountProvider>
                </MarketProvider>
              </AuthLoadingProvider>
              <ScrollToTop />
               <GoogleTranslateLoader />
            </AntdTheme>
          </AntdRegistry>
        </ThemeProvider>
      </body>
    </html>
  );
}
