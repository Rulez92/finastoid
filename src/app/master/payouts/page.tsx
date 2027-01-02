// Master payouts page. Server component: loads data, passes it to client
// components.

import { redirect } from "next/navigation";
import { getMasterPayoutPageData } from "@/lib/master/master-payout-queries";
import EligibleCommissionsTable from "@/components/master/payouts/eligible-commissions-table";
import PayoutRequestsList from "@/components/master/payouts/payout-requests-list";

export const metadata = { title: "Payouts" };

export default async function MasterPayoutsPage() {
  const data = await getMasterPayoutPageData();
  if (!data) redirect("/login");

  const { summary, eligible, bank, minPayoutUsd, requests } = data;

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-5 py-5 sm:px-8">
        <h1 className="font-display text-[24px] font-semibold text-aff-gold-300 sm:text-[30px]">
          Payout Requests
        </h1>
        <p className="mt-1 font-sans text-[14px] text-aff-cream-50/75">
          View earnings from your associates, request payouts and track their
          status.
        </p>
      </header>

      <EligibleCommissionsTable
        summary={summary}
        eligible={eligible}
        bank={bank}
        minPayoutUsd={minPayoutUsd}
      />
      <PayoutRequestsList requests={requests} />
    </div>
  );
}