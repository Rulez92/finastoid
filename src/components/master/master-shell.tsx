"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/auth/actions";
import { MasterSidebar } from "./master-sidebar";
import { masterNav, isNavActive } from "./master-nav";

export function MasterShell({
  name,
   email,
  avatarUrl,
  tierName,
  tierIcon,
  joiningBonusUsd,
  overridePercent,
  unreadAnnouncements = 0,
  children,
}: {
  name: string | null;
   email: string;
  avatarUrl?: string | null;
  tierName: string;
  tierIcon?: string | null;
  joiningBonusUsd: number;
  overridePercent: number;
  unreadAnnouncements?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const title =
    masterNav.find((i) => isNavActive(pathname, i.href))?.label ?? "Master";
  const initials = (name || email || "M").trim().slice(0, 2).toUpperCase();

  // Escape closes the drawer; the page behind it can't scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Profile menu: close on outside tap or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="relative min-h-screen bg-cream dark:bg-cream-soft">
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 animate-[fadeIn_0.2s_ease-out] bg-espresso-deep/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        id="master-sidebar"
        aria-label="Master navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[280px] border-r border-aff-gold-600/25 bg-[radial-gradient(ellipse_at_top,var(--color-aff-green-800)_0%,var(--color-aff-green-900)_45%,var(--color-aff-green-950)_100%)] transition-[transform,width] duration-300 ease-out lg:translate-x-0 lg:shadow-none",
          open && "shadow-[0_0_60px_-10px_rgba(16,38,15,0.45)]",
          collapsed ? "lg:w-[76px]" : "lg:w-[260px]",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <MasterSidebar
          onNavigate={() => setOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          tierName={tierName}
          tierIcon={tierIcon}
          joiningBonusUsd={joiningBonusUsd}
          overridePercent={overridePercent}
          unreadAnnouncements={unreadAnnouncements}
        />
      </aside>

      <div
        className={cn(
          "transition-[padding] duration-300 ease-out",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]",
        )}
      >
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-aff-border bg-aff-ivory/85 px-4 shadow-[0_1px_0_0_rgba(172,131,78,0.25)] backdrop-blur-xl backdrop-saturate-150 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-controls="master-sidebar"
              aria-expanded={open}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-aff-green-900 transition-colors active:bg-aff-green-900/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600 lg:hidden"
            >
              <Menu className="h-6 w-6" strokeWidth={1.6} />
            </button>

            <div className="min-w-0">
              <p className="hidden font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-aff-gold-600 sm:block">
                Brand Master
              </p>
              <h1 className="line-clamp-2 font-display text-[17px] font-semibold leading-tight tracking-tight text-aff-green-900 sm:line-clamp-1 sm:text-[22px]">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* The notification bell is added with master announcements. */}

            <div className="flex items-center gap-2.5">
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Open profile menu"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-green-deep to-green font-sans text-[12px] font-semibold text-aff-cream-50 ring-2 ring-aff-gold-500/60 ring-offset-2 ring-offset-aff-ivory md:cursor-default"
                >
                                    {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-3 w-52 overflow-hidden rounded-xl border border-aff-gold-400/40 bg-aff-green-950 p-1.5 shadow-[0_16px_40px_-12px_rgba(3,24,7,0.7)] md:hidden"
                  >
                    <p className="truncate px-3 py-2 font-sans text-[13px] font-medium text-aff-cream-50">
                      {name || "Master"}
                    </p>
                    <span aria-hidden="true" className="mx-2 block h-px bg-aff-gold-400/25" />
                    <form action={signOutAction}>
                      <button
                        type="submit"
                        role="menuitem"
                        className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 font-sans text-[14px] text-aff-cream-50/85 transition-colors active:bg-aff-cream-50/10 hover:bg-aff-cream-50/5 hover:text-aff-gold-300"
                      >
                        <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} />
                        Sign out
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="hidden max-w-[160px] truncate font-sans text-[13px] font-bold leading-tight text-aff-green-900 sm:block">
                  {name || "Master"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 p-3 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}