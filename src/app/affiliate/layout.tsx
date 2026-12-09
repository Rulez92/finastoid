import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/lib/auth/actions";
import { AffiliateShell } from "@/components/affiliate/layout/affiliate-shell";
import { getMyUnreadPartnerAnnouncementCount } from "@/lib/partner/announcement-queries";

export const metadata: Metadata = {
  title: "Brand Promoter — Finasto",
  robots: { index: false, follow: false },
};

export default async function AffiliateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authoritative server-side gate for everything under /affiliate.
  const { user, name } = await requireRole("affiliate");

  // Having the affiliate role is not enough: the admin can pause or
  // soft-delete an affiliate, and their login still exists. Check the
  // affiliates row on every request (RLS lets an affiliate read only
  // their own row).
  const supabase = await createClient();
  const { data: affiliate } = await supabase
    .from("affiliates")
  .select("status, name, profile_locked_at, avatar_path")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!affiliate || affiliate.status !== "active") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-aff-ivory p-6">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white p-8 text-center shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600 opacity-70"
          />
          <h1 className="font-display text-[24px] leading-tight text-aff-green-900">
            Account unavailable
          </h1> 
          <p className="mt-3 font-sans text-[14px] leading-relaxed text-aff-muted">
            Your affiliate account is currently inactive or unavailable. If you believe this is an error, please contact the Finasto™ Support Team for assistance.
          </p>
          <form action={signOutAction} className="mt-6">
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-aff-green-900 px-6 font-sans text-[14px] font-medium text-aff-gold-300 transition-colors hover:bg-aff-green-950"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    );
  }

   const unreadAnnouncements =
    await getMyUnreadPartnerAnnouncementCount("affiliate");

  // Private bucket: 1-hour signed link. A failure just means "no photo".
  let avatarUrl: string | null = null;
  if (affiliate.avatar_path) {
    const { data: signed } = await supabase.storage
      .from("affiliate-avatars")
      .createSignedUrl(affiliate.avatar_path as string, 60 * 60);
    avatarUrl = signed?.signedUrl ?? null;
  }

  return (
    <AffiliateShell
      name={(affiliate.name as string | null) ?? name}
      email={user.email ?? ""}
      profileLocked={!!affiliate.profile_locked_at}
      unreadAnnouncements={unreadAnnouncements}
      avatarUrl={avatarUrl}
    >
      {children}
    </AffiliateShell>
  );
}
