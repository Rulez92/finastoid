import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const LOGIN_ROLE = {
      masters: "master",
  stockists: "stockist",
   affiliates: "affiliate",

} as const;

type AccountTable = keyof typeof LOGIN_ROLE;

// The sign-in action checks profiles.status, so it must follow the account's
// status. "deleted" blocks the login the same way as "inactive". A shared
// login (an associate who is also an affiliate) follows only the table that
// owns its role, so deactivating one persona never locks the other by mistake.
export async function syncLoginStatus(
  table: AccountTable,
  rowId: string,
  status: "active" | "inactive" | "deleted",
): Promise<string | null> {
  const admin = createAdminClient();

  const { data: row, error: readError } = await admin
    .from(table)
    .select("profile_id")
    .eq("id", rowId)
    .maybeSingle();
  if (readError) return readError.message;
  if (!row?.profile_id) return null; // no login yet, nothing to block

  const { error } = await admin
    .from("profiles")
    .update({ status: status === "active" ? "active" : "inactive" })
    .eq("id", row.profile_id)
    .eq("role", LOGIN_ROLE[table]);

  return error ? error.message : null;
}