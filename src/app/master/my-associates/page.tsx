import type { Metadata } from "next";
import { getMyMasterProfile } from "@/lib/master/settings-queries";
import {
  getAssociateTierOptions,
  getMyAssociateRequests,
  getMyAssociates,
} from "@/lib/master/associate-requests-queries";
import { RequestForm } from "@/components/master/my-associates/request-form";
import { AssociatesList } from "@/components/master/my-associates/associates-list";

export const metadata: Metadata = { title: "My Associates" };

export default async function MyAssociatesPage() {
  // Independent reads run together.
  const [profile, tiers, requests, associates] = await Promise.all([
    getMyMasterProfile(),
    getAssociateTierOptions(),
    getMyAssociateRequests(),
    getMyAssociates(),
  ]);

  if (!profile) return null; // the layout already shows the message
 
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
       <header className="rounded-2xl bg-gradient-to-br from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 p-[1.5px] shadow-[0_18px_44px_-20px_rgba(172,131,78,0.55)]">
          <div className="relative isolate overflow-hidden rounded-[15px] bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 -z-10 h-48 w-48 rounded-full bg-aff-gold-400/15 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
            />
            <div className="relative z-10 flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
              <div className="min-w-0">
                <h1 className="break-words font-display text-[24px] font-semibold leading-tight text-aff-cream-50 sm:text-[30px]">
                 Associate Assignment{" "}
                  <span className="inline-block pb-1 bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text text-transparent">
                    Requests
                  </span>
                </h1>
                <p className="mt-1.5 max-w-xl font-sans text-[13px] leading-relaxed text-aff-cream-50/75 sm:text-[14px]">
                 Request an associate assignment from Finasto™ and track the status of each request.
                </p>
              </div>
<p className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 px-3.5 py-1.5 font-sans text-[12px] font-medium text-aff-gold-300">
  <span
    aria-hidden="true"
    className="h-1.5 w-1.5 shrink-0 rounded-full bg-aff-gold-300 shadow-[0_0_8px_2px_rgba(241,204,156,0.6)]"
  />
  <span className="truncate">
    {pendingCount} Pending {pendingCount === 1 ? "Request" : "Requests"}
  </span>
</p>
            </div>
          </div>
        </header>
      <RequestForm masterId={profile.id} tiers={tiers} />

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[20px] font-semibold leading-tight text-aff-green-900">
          Your associates and requests
        </h2>
        <AssociatesList requests={requests} associates={associates} />
      </section>
    </div>
  );
}