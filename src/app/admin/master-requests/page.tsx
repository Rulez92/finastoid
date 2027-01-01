import {
  getMasterRequestCounts,
  listMasterRequests,
} from "@/lib/admin/master-request-queries";
import type { RequestStatus } from "@/lib/admin/request-queries";
import { RequestFilters } from "@/components/admin/requests/request-filters";
import { MasterRequestTable } from "@/components/admin/master-requests/master-request-table";

export default async function MasterRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status: RequestStatus =
    params.status === "approved" || params.status === "rejected" ? params.status : "pending";
  const page = Math.max(1, Number(params.page) || 1);

  const [list, counts] = await Promise.all([
    listMasterRequests(status, page),
    getMasterRequestCounts(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <RequestFilters status={status} counts={counts} />
      <MasterRequestTable items={list.items} total={list.total} page={page} pageSize={list.pageSize} />
    </div>
  );
}