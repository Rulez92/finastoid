import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCountries, getProductById } from "@/lib/admin/product-queries";
import { ProductForm } from "../../../../components/admin/products/product-form";
import { getFieldSuggestions } from "@/lib/admin/product-queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return {
    title: product
      ? `Edit ${product.name} — Finasto Admin`
      : "Edit Product — Finasto Admin",
    robots: { index: false, follow: false },
  };
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, countries, suggestions] = await Promise.all([
    getProductById(id),
    getCountries(),
    getFieldSuggestions(),
  ]);

  if (!product) notFound();
  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Edit Product
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          {product.name} · Last updated{" "}
          {new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(new Date(product.updatedAt))}
        </p>
      </header>

      <ProductForm
        mode="edit"
        product={product}
        countries={countries}
        suggestions={suggestions}
      />
    </div>
  );
}
