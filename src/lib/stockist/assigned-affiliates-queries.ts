import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type AssignedAffiliate = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  status: string;
  assignedAt: string;
};

export async function getMyAssignedAffiliates(): Promise<AssignedAffiliate[]> {
  await requireRole("stockist");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_assigned_affiliates");
  if (error) {
    throw new Error(`Failed to load your affiliates: ${error.message}`);
  }
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: r.id as string,
    name: (r.name as string) ?? "",
    email: (r.email as string) ?? "",
    phone: (r.phone as string | null) ?? null,
    country: (r.country as string | null) ?? null,
    status: (r.status as string) ?? "",
    assignedAt: r.assigned_at as string,
  }));
}