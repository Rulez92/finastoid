// Save as: app/master/support/page.tsx

import type { Metadata } from "next";
import { Clock, Lightbulb, Mail, User } from "lucide-react";
import { getMyMasterProfile } from "@/lib/master/settings-queries";
import { SupportEmailForm } from "@/components/master/support/support-email-form";
import { Reveal } from "@/components/affiliate/dashboard/reveal";
import { SUPPORT_TEXT } from "@/lib/master/support-copy";

// Server component. Same design as the associate Support page. The master is
// found from the signed-in user through getMyMasterProfile(), which checks
// the master role itself.

export const metadata: Metadata = {
  title: "Support",
  robots: { index: false, follow: false },
};

// Gold chip for the light email card.
function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aff-gold-400/25 text-[#7A5526]">
      {children}
    </span>
  );
}

// Chip for the dark sidebar cards.
function DarkIconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-aff-gold-400/40 bg-aff-green-950/60 text-aff-gold-300">
      {children}
    </span>
  );
}

// Dark green card used for the three sidebar blocks.
function DarkCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-aff-gold-400/30 bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800 p-5 shadow-[0_18px_44px_-24px_rgba(3,24,7,0.7)] sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-aff-gold-400/15 blur-3xl"
      />
      {children}
    </section>
  );
}

export default async function MasterSupportPage() {
  const profile = await getMyMasterProfile();

  const T = SUPPORT_TEXT;
  const email = profile?.email ?? "";

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-6">
      {/* Body: form on the main column, context on the side. */}
      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Email card */}
        <Reveal>
          <section className="aff-card flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <IconBadge>
                <Mail
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </IconBadge>
              <div className="min-w-0">
                <h2 className="font-display text-[20px] leading-tight text-aff-green-900">
                  {T.composer.title}
                </h2>
                <p className="mt-0.5 font-sans text-[13px] leading-relaxed text-aff-muted">
                  {T.composer.subtitle}
                </p>
              </div>
            </div>

            <SupportEmailForm replyTo={email} />
          </section>
        </Reveal>

        {/* Sidebar */}
        <aside className="flex flex-col gap-4 sm:gap-6">
          {/* Your details */}
          <Reveal>
            <DarkCard>
              <div className="flex items-center gap-3">
                <DarkIconBadge>
                  <User
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </DarkIconBadge>
                <h2 className="font-display text-[18px] leading-tight text-aff-cream-50">
                  {T.details.title}
                </h2>
              </div>

              <dl className="mt-4 flex flex-col divide-y divide-aff-gold-400/20 font-sans text-[13px]">
                <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <dt className="shrink-0 text-aff-cream-50/65">
                    {T.details.name}
                  </dt>
                  <dd className="min-w-0 break-words text-end font-medium text-aff-cream-50">
                    <bdi>{profile?.name || T.details.none}</bdi>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 text-aff-cream-50/65">
                    {T.details.country}
                  </dt>
                  <dd className="min-w-0 break-words text-end font-medium text-aff-cream-50">
                    <bdi>{profile?.country ?? T.details.none}</bdi>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                  <dt className="shrink-0 text-aff-cream-50/65">
                    {T.details.email}
                  </dt>
                  <dd className="min-w-0 break-all text-end font-medium text-aff-cream-50">
                    <bdi>{email || T.details.none}</bdi>
                  </dd>
                </div>
              </dl>
            </DarkCard>
          </Reveal>

          {/* Response time */}
          <Reveal>
            <DarkCard>
              <div className="flex items-center gap-3">
                <DarkIconBadge>
                  <Clock
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </DarkIconBadge>
                <h2 className="font-display text-[16px] leading-tight text-aff-cream-50">
                  {T.response.title}
                </h2>
              </div>
              <p className="mt-3 flex items-start gap-2.5 font-sans text-[13px] leading-relaxed text-aff-cream-50/75">
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-aff-gold-300"
                />
                <span className="min-w-0">{T.response.body}</span>
              </p>
            </DarkCard>
          </Reveal>

          {/* Tips */}
          <Reveal>
            <DarkCard>
              <div className="flex items-center gap-3">
                <DarkIconBadge>
                  <Lightbulb
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </DarkIconBadge>
                <h2 className="font-display text-[16px] leading-tight text-aff-cream-50">
                  {T.tips.title}
                </h2>
              </div>
              <ul className="mt-3 flex flex-col gap-2 font-sans text-[13px] leading-relaxed text-aff-cream-50/75">
                {T.tips.items.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-aff-gold-300"
                    />
                    <span className="min-w-0">{tip}</span>
                  </li>
                ))}
              </ul>
            </DarkCard>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}