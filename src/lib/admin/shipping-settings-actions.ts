"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  senderName: z.string().trim().min(1).max(100),
  line1: z.string().trim().min(1, "Street address is required").max(200),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
  countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Choose a country"),
  phone: z.string().trim().min(5, "Phone is required").max(30),
  email: z.string().trim().email("Enter a valid email").max(200),
  customsDescription: z.string().trim().min(1).max(200),
  hsCode: z.string().trim().max(20),
  defaultItemWeightGrams: z.coerce.number().int().min(1).max(100000),
});

export type ShippingSettingsInput = z.input<typeof schema>;

export async function saveShippingSettings(
  input: ShippingSettingsInput,
): Promise<{ success: true } | { success: false; error: string }> {
  const supabase = await createClient();

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return { success: false, error: "Not allowed." };

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }
  const v = parsed.data;

  const { error } = await supabase
    .from("shipping_settings")
    .update({
      sender_name: v.senderName,
      line1: v.line1,
      city: v.city,
      state: v.state || null,
      postal_code: v.postalCode,
      country_code: v.countryCode,
      phone: v.phone,
      email: v.email,
      customs_description: v.customsDescription,
      hs_code: v.hsCode || null,
      default_item_weight_grams: v.defaultItemWeightGrams,
    })
    .eq("id", true);

  if (error) return { success: false, error: "Could not save. Please try again." };

  revalidatePath("/admin/settings/shipping");
  return { success: true };
}