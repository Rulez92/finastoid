import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/server";
import { signOutAction } from "@/lib/auth/actions";
import { getMyMasterProfile } from "@/lib/master/settings-queries";
import { MasterShell } from "@/components/master/master-shell";

export const metadata: Metadata = {
  title: { default: "Master", template: "%s — Finasto™ Master" },
  robots: { index: false, follow: false },
};

export default async function MasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("master");
  const profile = await getMyMasterProfile();

  // No master record, or the admin paused the account.
  if (!profile || profile.status !== "active") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-aff-border bg-white p-8 text-center shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)]">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600"
          />
          <h1 className="font-display text-[22px] font-semibold text-aff-green-900">
            Account unavailable
          </h1>
          <p className="mt-3 font-sans text-[14px] leading-relaxed text-aff-muted">
            Your master account is not active right now. Please contact the
            Finasto™ team.
          </p>
          <form action={signOutAction} className="mt-6">
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-aff-green-900 px-6 font-sans text-[14px] font-medium text-aff-gold-300 transition-colors hover:bg-aff-green-800"
            >
              Sign out
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <MasterShell
      name={profile.name || ctx.name}
            email={profile.email || ctx.user.email || ""}
      avatarUrl={profile.avatarUrl}
      tierName={profile.tierName}
      tierIcon={profile.tierIcon}
      joiningBonusUsd={profile.joiningBonusUsd}
      overridePercent={profile.overridePercent}
    >
      {children}
    </MasterShell>
  );
}