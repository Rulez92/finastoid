import "server-only";
import { createClient } from "@/lib/supabase/server";

export type ShippingSettings = {
  senderName: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  phone: string;
  email: string;
  customsDescription: string;
  hsCode: string;
  defaultItemWeightGrams: number;
};

export async function getShippingSettings(): Promise<ShippingSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shipping_settings")
    .select("*")
    .eq("id", true)
    .maybeSingle();

  return {
    senderName: data?.sender_name ?? "Finasto",
    line1: data?.line1 ?? "",
    city: data?.city ?? "",
    state: data?.state ?? "",
    postalCode: data?.postal_code ?? "",
    countryCode: data?.country_code ?? "ID",
    phone: data?.phone ?? "",
    email: data?.email ?? "",
    customsDescription: data?.customs_description ?? "Herbal tea (packaged food)",
    hsCode: data?.hs_code ?? "",
    defaultItemWeightGrams: data?.default_item_weight_grams ?? 250,
  };
}