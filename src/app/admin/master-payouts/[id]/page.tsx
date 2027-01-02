import { notFound } from "next/navigation";
import { getAdminMasterPayoutDetail } from "@/lib/admin/master-payout-queries";
import MasterPayoutDetail from "@/components/admin/master-payouts/payout-detail";

export const metadata = { title: "Master Payout Request" };

export default async function AdminMasterPayoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getAdminMasterPayoutDetail(id);
  if (!detail) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 sm:px-6">
        <h2 className="font-display text-[24px] font-semibold text-aff-gold-300">
          Master Payout Request
        </h2>
        <p className="mt-1 font-sans text-[14px] text-aff-cream-50/75">
          Review the request and approve, reject or mark it as paid.
        </p>
      </header>
      <MasterPayoutDetail detail={detail} />
    </div>
  );
}