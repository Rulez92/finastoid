import type { Metadata } from "next";
import { getMyMasterProfile } from "@/lib/master/settings-queries";
import { MasterTierCard } from "@/components/master/settings/master-tier-card";
import { MasterProfileForm } from "@/components/master/settings/profile-form";
import { MasterBankDetailsForm } from "@/components/master/settings/bank-details-form";

// Server component: reads the master's own profile, then hands it to the
// client forms. getMyMasterProfile() calls requireRole("master") itself,
// so the page is protected even if the layout check were ever removed.

export const metadata: Metadata = {
  title: "Settings",
};

export default async function MasterSettingsPage() {
  const profile = await getMyMasterProfile();

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      {profile ? (
        <>
          <MasterTierCard
            tierName={profile.tierName}
            joiningBonusUsd={profile.joiningBonusUsd}
            overridePercent={profile.overridePercent}
          />
          <MasterProfileForm profile={profile} />
          <MasterBankDetailsForm profile={profile} />
        </>
      ) : (
        <div className="rounded-2xl border border-border px-6 py-10 text-center font-sans text-[14px] text-warm-gray">
          Your profile isn&apos;t ready yet. Please contact support.
        </div>
      )}
    </div>
  );
}