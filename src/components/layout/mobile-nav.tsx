


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  ChevronDown,
  Coffee,
  Home,
  Info,
  Leaf,
  Mail,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { primaryNav } from "@/data/site";
import { cn } from "@/lib/utils";
import { MobileLanguageSwitcher } from "@/components/layout/language-switcher";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Icon lookup: matches keywords in the nav label/href, so `primaryNav`
 * doesn't need to change. First match wins; Leaf is the fallback.
 */
const ICON_RULES: [RegExp, LucideIcon][] = [
  [/^\s*home|^\s*\/\s*$/, Home],
  [/about|story|our-?brand/, Info],
  [/tea|coffee|brew|blend|flovera|blue-?moon/, Coffee],
  [/product|collection|range|catalog/, Package],
  [/shop|store|buy|order/, ShoppingBag],
  [/market|distribut|partner|wholesale|b2b|export/, Store],
  [/affiliate|team|community|people/, Users],
  [/blog|journal|news|article|learn/, BookOpen],
  [/contact|support|reach|mail/, Mail],
  [/offer|new|special|launch/, Sparkles],
];

function getNavIcon(label: string, href: string): LucideIcon {
  const key = `${label} ${href}`.toLowerCase();
  for (const [pattern, Icon] of ICON_RULES) {
    if (pattern.test(key)) return Icon;
  }
  return Leaf;
}

function isActive(pathname: string, href: string) {
  const path = href.split("?")[0].split("#")[0];
  return path === "/"
    ? pathname === "/"
    : pathname === path || pathname.startsWith(path + "/");
}

export function MobileNav({
  open,
  onClose,
  onOpenAuth,
}: {
  open: boolean;
  onClose: () => void;
  /** Opens the admin/affiliate sign-in modal; omit to hide the entry. */
  onOpenAuth?: () => void;
}) {
  const [expandedHref, setExpandedHref] = useState<string | null>(null);
  // true only AFTER the slide-in has finished, so the infinite shine
  // animations never compete with the opening transition.
  const [settled, setSettled] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();

  // Reset state when the sidebar closes
  useEffect(() => {
    if (!open) {
      setExpandedHref(null);
      setSettled(false);
    }
  }, [open]);

  // Lock page scroll + close on Escape while the sidebar is open
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop (plain opacity fade, no blur = cheap) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#0a1a0b]/80 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EASE }}
            onAnimationComplete={() => {
              if (open) setSettled(true);
            }}
            className="fixed inset-y-0 right-0 z-50 flex h-[100dvh] w-[88%] max-w-[380px] transform-gpu flex-col overflow-hidden border-l border-copper/30 bg-gradient-to-br from-[#10260f] via-green to-[#1b4a24] text-white shadow-[-12px_0_32px_-12px_rgba(0,0,0,0.6)] will-change-transform lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            {/* Glow blobs: radial-gradients instead of blur filters (same look, ~zero GPU cost) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(184,115,51,0.38),transparent)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(110,231,183,0.16),transparent)]"
            />
            {/* dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]"
            />
            {/* slow shine sweep: starts only after the panel finished opening */}
            {!reduce && settled && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent will-change-transform"
                initial={{ x: "-150%" }}
                animate={{ x: "450%" }}
                transition={{
                  duration: 2.2,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatDelay: 5,
                }}
              />
            )}
            {/* decorative leaf */}
            <Leaf
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -right-6 h-48 w-48 rotate-[-20deg] text-white/[0.06]"
              strokeWidth={1}
            />

            {/* Header */}
            <div className="relative flex items-center justify-between px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
              <Link
                href="/"
                onClick={onClose}
                className="flex shrink-0 items-center"
                aria-label="Finasto home"
              >
                {/* Sidebar is always dark, so use the dark-mode logo only */}
                <Image
                  src="/brand/finasto-logo-dark.png"
                  alt="Finasto"
                  width={120}
                  height={90}
                  priority
                  className="h-11 w-auto"
                />
              </Link>
              <motion.button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                whileTap={reduce ? undefined : { scale: 0.88, rotate: 90 }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-copper/50 bg-white/5 text-copper-light transition-colors active:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-light"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </motion.button>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-copper-light/70 via-copper/30 to-transparent"
              />
            </div>

            {/* Navigation */}
            <nav
              aria-label="Mobile primary"
              className="relative flex-1 overflow-y-auto overscroll-contain px-4 py-5 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <ul className="flex flex-col gap-2.5">
                {primaryNav.map((item, index) => {
                  const children = item.children;
                  const hasChildren = !!children && children.length > 0;
                  const isExpanded = expandedHref === item.href;
                  const Icon = getNavIcon(item.label, item.href);
                  const active =
                    isActive(pathname, item.href) ||
                    (hasChildren &&
                      children!.some((c) => isActive(pathname, c.href)));

                  const cardClass = cn(
                    "relative overflow-hidden rounded-2xl border transition-colors duration-300",
                    active
                      ? "border-copper/60 bg-gradient-to-r from-copper/25 via-white/10 to-transparent"
                      : "border-copper/20 bg-white/5 active:bg-white/10 md:hover:border-copper/50 md:hover:bg-white/10",
                  );

                  const rowClass =
                    "flex min-h-[60px] w-full items-center gap-4 px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-copper-light";

                  const iconBadge = (
                    <span
                      className={cn(
                        "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                        active
                          ? "bg-gradient-to-br from-cream to-copper-light"
                          : "bg-gradient-to-br from-cream/90 to-copper-light/60",
                      )}
                    >
                      <Icon
                        className="h-5 w-5 text-green-deep"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </span>
                  );

                  const label = (
                    <span
                      className={cn(
                        "flex-1 font-display text-[20px] font-semibold leading-tight transition-colors duration-300",
                        active ? "text-white" : "text-white/80",
                      )}
                    >
                      {item.label}
                    </span>
                  );

                  return (
                    <motion.li
                      key={item.href}
                      initial={reduce ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: reduce ? 0 : 0.12 + index * 0.05,
                        ease: EASE,
                      }}
                    >
                      <motion.div
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 300, damping: 22 }}
                        className={cardClass}
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedHref(isExpanded ? null : item.href)
                            }
                            aria-expanded={isExpanded}
                            className={rowClass}
                          >
                            {iconBadge}
                            {label}
                            <ChevronDown
                              className={cn(
                                "h-5 w-5 text-copper-light transition-transform duration-300",
                                isExpanded && "rotate-180",
                              )}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={onClose}
                            aria-current={
                              isActive(pathname, item.href) ? "page" : undefined
                            }
                            className={rowClass}
                          >
                            {iconBadge}
                            {label}
                            {active && (
                              <span
                                aria-hidden="true"
                                className="relative flex h-2.5 w-2.5"
                              >
                                {/* ping only after open finishes */}
                                {settled && (
                                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-copper-light opacity-75" />
                                )}
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-copper-light" />
                              </span>
                            )}
                          </Link>
                        )}
                      </motion.div>

                      {/* Submenu */}
                      {hasChildren && (
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: "easeOut" }}
                              className="ml-7 overflow-hidden border-l border-copper/30 pl-4"
                            >
                              <li className="h-1.5" aria-hidden="true" />
                              {children!.map((child) => {
                                const childActive = isActive(pathname, child.href);
                                return (
                                  <li key={child.href}>
                                    <Link
                                      href={child.href}
                                      onClick={onClose}
                                      aria-current={childActive ? "page" : undefined}
                                      className={cn(
                                        "flex min-h-[46px] items-center gap-3 rounded-xl px-3 font-sans text-[15px] transition-colors active:bg-white/10",
                                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-light",
                                        childActive
                                          ? "font-semibold text-copper-light"
                                          : "font-medium text-white/80",
                                      )}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={cn(
                                          "h-[6px] w-[6px] shrink-0 rotate-45",
                                          childActive
                                            ? "bg-copper-light"
                                            : "bg-copper/60",
                                        )}
                                      />
                                      {child.label}
                                    </Link>
                                  </li>
                                );
                              })}
                              <li className="h-1.5" aria-hidden="true" />
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
                         <MobileLanguageSwitcher className="mt-2.5" onSelected={onClose} />
            </nav>

            {/* Footer */}
            <div className="relative px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
              <span
                aria-hidden="true"
                className="absolute left-5 right-5 top-0 h-px bg-gradient-to-r from-transparent via-copper-light/50 to-transparent"
              />
              {onOpenAuth && (
                <motion.button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  className="relative flex min-h-[52px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-[#ecc397] via-[#d79a5b] to-[#b87333] font-sans text-[15px] font-semibold tracking-wide text-[#24150e] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_18px_-10px_rgba(184,115,51,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-light focus-visible:ring-offset-2 focus-visible:ring-offset-[#10260f]"
                >
                  {!reduce && settled && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent will-change-transform"
                      initial={{ x: "-150%" }}
                      animate={{ x: "450%" }}
                      transition={{
                        duration: 1.6,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 3.5,
                      }}
                    />
                  )}
                  <User className="relative h-[18px] w-[18px]" strokeWidth={1.8} />
                  <span className="relative">Sign in</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}