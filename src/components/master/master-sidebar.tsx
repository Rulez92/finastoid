"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Gift, LogOut, Percent, X } from "lucide-react";
import { getTierIcon } from "@/lib/tier-icons";
import { motion } from "motion/react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/auth/actions";
import { masterNav, isNavActive } from "./master-nav";

const usd = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(v);

function SignOutButton({ collapsed }: { collapsed: boolean }) {
  const { pending } = useFormStatus();
  return (
    <>
      <button
        type="submit"
        disabled={pending}
        title={collapsed ? "Sign out" : undefined}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-2.5 font-sans text-[14px] text-aff-cream-50/75 transition-colors hover:bg-aff-cream-50/5 hover:text-aff-gold-300 disabled:opacity-60",
          collapsed && "lg:justify-center lg:gap-0 lg:px-0",
        )}
      >
        <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} />
        <span className={cn(collapsed && "lg:hidden")}>Sign out</span>
      </button>

      {pending && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-aff-green-950/90 backdrop-blur-sm">
          <p className="font-sans text-[14px] text-aff-gold-300">Signing out...</p>
        </div>
      )}
    </>
  );
}

export function MasterSidebar({
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  tierName,
  tierIcon,
  joiningBonusUsd,
  overridePercent,
  unreadAnnouncements = 0,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  tierName: string;
  tierIcon?: string | null;
  joiningBonusUsd: number;
  overridePercent: number;
  unreadAnnouncements?: number;
}) {
  const pathname = usePathname();
  const TierIcon = getTierIcon(tierIcon);

  return (
    <div className="relative h-full">
      {onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="master-sidebar"
          className="group/handle absolute -right-3.5 top-[104px] z-20 hidden h-7 w-7 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-aff-gold-400/60 bg-aff-green-950 text-aff-gold-300 shadow-[0_6px_16px_-6px_rgba(3,24,7,0.6)] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-300 active:scale-90 motion-reduce:transition-none lg:inline-flex [@media(hover:hover)]:hover:border-aff-gold-300 [@media(hover:hover)]:hover:bg-aff-gold-300 [@media(hover:hover)]:hover:text-aff-green-950 [@media(hover:hover)]:hover:shadow-[0_0_18px_rgba(241,204,156,0.55)]"
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform duration-300 motion-reduce:transition-none",
              collapsed && "rotate-180",
            )}
            strokeWidth={2.2}
            aria-hidden="true"
          />
        </button>
      )}

      <div className="relative flex h-full flex-col overflow-hidden bg-[radial-gradient(ellipse_at_25%_18%,var(--color-aff-green-800)_0%,var(--color-aff-green-900)_48%,var(--color-aff-green-950)_100%)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[1.5px] bg-gradient-to-b from-aff-gold-600/30 via-aff-gold-300/75 to-aff-gold-600/30"
        />

        {/* Logo and close-drawer button */}
        <div className="relative z-10 flex h-32 shrink-0 items-center justify-center px-5 pt-2">
          <Link
            href="/master"
            onClick={onNavigate}
            aria-label="Finasto master home"
            className={cn(collapsed && "lg:hidden")}
          >
            <Image
              src="/brand/finasto-logo-dark.png"
              alt="Finasto"
              width={130}
              height={98}
              priority
              className="h-24 w-auto drop-shadow-[0_4px_20px_rgba(241,204,156,0.35)]"
            />
          </Link>

          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close menu"
            className="absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center text-aff-cream-50/70 hover:text-aff-cream-50 lg:hidden"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Master tier badge (read-only, set by the admin) */}
        <div className="relative z-10 shrink-0 px-3.5 pb-1">
          <div
            title={
              collapsed
                ? `${tierName} · ${usd(joiningBonusUsd)} bonus · ${overridePercent}override`
                : undefined
            }
            aria-label={`Your tier: ${tierName}, ${usd(joiningBonusUsd)} Joining Bonus, ${overridePercent} Override Commission`}
            className={cn(
              "cursor-default rounded-xl border border-aff-gold-400/40 bg-aff-cream-50/5 px-3.5 py-2.5",
              collapsed && "lg:flex lg:justify-center lg:px-0",
            )}
          >
            <div className="flex items-center gap-3">
                            <TierIcon
                className="h-[18px] w-[18px] shrink-0 text-aff-gold-300"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "block min-w-0 truncate font-sans text-[13px] font-semibold leading-tight text-aff-gold-300",
                  collapsed && "lg:hidden",
                )}
              >
                {tierName}
              </span>
            </div>

            <dl className={cn("mt-2.5 grid grid-cols-2 gap-2", collapsed && "lg:hidden")}>
              <div className="rounded-lg bg-aff-green-950/50 px-2.5 py-1.5">
                <dt className="flex items-center gap-1 font-sans text-[10px] uppercase tracking-[0.1em] text-aff-cream-50/60">
                  <Gift className="h-3 w-3 shrink-0 text-aff-gold-300" strokeWidth={1.8} aria-hidden="true" />
                  Bonus
                </dt>
                <dd className="mt-0.5 font-display text-[16px] leading-none tabular-nums text-aff-gold-300">
                  {usd(joiningBonusUsd)}
                </dd>
              </div>
              <div className="rounded-lg bg-aff-green-950/50 px-2.5 py-1.5">
                <dt className="flex items-center gap-1 font-sans text-[10px] uppercase tracking-[0.1em] text-aff-cream-50/60">
                  <Percent className="h-3 w-3 shrink-0 text-aff-gold-300" strokeWidth={1.8} aria-hidden="true" />
                  Override
                </dt>
                <dd className="mt-0.5 font-display text-[16px] leading-none tabular-nums text-aff-gold-300">
                  {overridePercent}%
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Master"
          className="relative z-10 flex-1 overflow-y-auto px-3.5 py-3"
        >
          <ul className="flex flex-col gap-2">
            {masterNav.map(({ label, href, icon: Icon }) => {
              const active = isNavActive(pathname, href);
              const badge =
                href === "/master/announcements" && unreadAnnouncements > 0
                  ? unreadAnnouncements > 9
                    ? "9+"
                    : String(unreadAnnouncements)
                  : undefined;
              return (
                <li key={href}>
                  <motion.div
                    whileHover={{ x: 4, scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 font-sans text-[14px] transition-all duration-200",
                        collapsed && "lg:justify-center lg:gap-0 lg:px-0",
                        active
                          ? "bg-gradient-to-r from-aff-cream-50 via-aff-gold-300 to-aff-gold-600 font-semibold text-aff-green-950 shadow-[0_0_24px_rgba(241,204,156,0.4),inset_0_1px_1px_rgba(255,255,255,0.7)] ring-1 ring-aff-gold-300/80"
                          : "text-aff-cream-50/85 hover:bg-aff-cream-50/5 hover:text-aff-cream-50",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors",
                          active
                            ? "text-aff-green-950"
                            : "text-aff-cream-50/80 group-hover:text-aff-gold-300",
                        )}
                        strokeWidth={active ? 2 : 1.6}
                      />
                      <span className={cn("truncate", collapsed && "lg:hidden")}>
                        {label}
                      </span>
                      {badge && (
                        <span
                          className={cn(
                            "ml-auto shrink-0 rounded-full border px-2 py-0.5 font-sans text-[10px] font-medium",
                            collapsed && "lg:hidden",
                            active
                              ? "border-aff-green-950/30 bg-aff-green-950/10 text-aff-green-950"
                              : "border-aff-gold-400/40 bg-aff-gold-400/10 text-aff-gold-300",
                          )}
                        >
                          {badge}
                        </span>
                      )}
                    </Link>
                  </motion.div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sign out */}
        <div className="relative z-10 shrink-0 p-3.5 pb-5">
          <form action={signOutAction}>
            <motion.div
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <SignOutButton collapsed={collapsed} />
            </motion.div>
          </form>
        </div>
      </div>
    </div>
  );
}