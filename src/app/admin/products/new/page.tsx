import type { Metadata } from "next";
import { getCountries } from "@/lib/admin/product-queries";
import { ProductForm } from "../../../../components/admin/products/product-form";
import { getFieldSuggestions } from "@/lib/admin/product-queries";

export const metadata: Metadata = {
  title: "Add Product — Finasto Admin",
  robots: { index: false, follow: false },
};

export default async function NewProductPage() {
  const [suggestions, countries] = await Promise.all([
    getFieldSuggestions(),
    getCountries(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
           <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Add Product
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          New products start as Draft until you set them Active.
        </p>
      </header>

      <ProductForm
        mode="create"
        product={null}
        countries={countries}
        suggestions={suggestions}
      />
    </div>
  );
}
