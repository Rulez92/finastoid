"use server";

// Master payout request action. The browser sends ONLY the ticked
// commission ids. request_master_payout() re-checks everything and
// calculates the total.

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type RequestMasterPayoutResult =
  | { ok: true; requestNumber: string }
  | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PER_REQUEST = 200; // same limit as request_master_payout()

export async function requestMasterPayout(
  commissionIds: string[],
): Promise<RequestMasterPayoutResult> {
  await requireRole("master");

  if (!Array.isArray(commissionIds)) {
    return { ok: false, error: "Select at least one commission." };
  }
  const ids = [...new Set(commissionIds)].filter(
    (id) => typeof id === "string" && UUID_RE.test(id),
  );
  if (ids.length === 0) {
    return { ok: false, error: "Select at least one commission." };
  }
  if (ids.length > MAX_PER_REQUEST) {
    return {
      ok: false,
      error: `You can request up to ${MAX_PER_REQUEST} commissions at a time.`,
    };
  }

  const supabase = await createClient();
  const { data: requestId, error } = await supabase.rpc(
    "request_master_payout",
    { p_commission_ids: ids },
  );

  if (error) {
    // P0001 = a message the SQL function raised on purpose.
    return {
      ok: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Could not send your payout request. Please try again.",
    };
  }

  let requestNumber = "";
  if (typeof requestId === "string") {
    const { data: row } = await supabase
      .from("master_payout_requests")
      .select("request_number")
      .eq("id", requestId)
      .maybeSingle();
    requestNumber = (row?.request_number as string | undefined) ?? "";
  }

  revalidatePath("/master/payouts");
  revalidatePath("/master");
  revalidatePath("/admin/master-payouts");

  return { ok: true, requestNumber };
}