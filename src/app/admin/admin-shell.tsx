// "use client";

// import { useEffect, useState } from "react";
// import { usePathname } from "next/navigation";
// import { App } from "antd";
// import { Menu } from "lucide-react";
// import { cn } from "@/lib/utils";
// import { AdminSidebar } from "./admin-sidebar";
// import { CurrencyMenu } from "./currency-menu";
// import { adminNav, isNavActive } from "./admin-nav";
// import { NotificationBell } from "@/components/admin/layout/notification-bell";
// import { ThemeToggle } from "@/components/ThemeToggle";

// export function AdminShell({
//   name,
//   email,
//   children,
// }: {
//   name: string | null;
//   email: string;
//   children: React.ReactNode;
// }) {
//   const [open, setOpen] = useState(false);
//   const pathname = usePathname();
//   const title =
//     adminNav.find((i) => isNavActive(pathname, i.href))?.label ?? "Admin";
//   const initials = (name || email || "A").trim().slice(0, 2).toUpperCase();

//   useEffect(() => {
//     if (!open) return;
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setOpen(false);
//     };
//     document.addEventListener("keydown", onKeyDown);
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.removeEventListener("keydown", onKeyDown);
//       document.body.style.overflow = "";
//     };
//   }, [open]);

//   return (
//     <App component={false}>
//     <div className="relative min-h-screen bg-cream dark:bg-cream-soft">
//       <div
//         aria-hidden
//         className="dark-glow pointer-events-none fixed -bottom-40 -right-40 z-0 h-[520px] w-[520px] rounded-full"
//       />
//       {open && (
//         <div
//           aria-hidden="true"
//           onClick={() => setOpen(false)}
//           className="fixed inset-0 z-40 bg-espresso-deep/45 lg:hidden"
//         />
//       )}

//       <aside
//         id="admin-sidebar"
//         aria-label="Admin navigation"
//         className={cn(
//           "fixed inset-y-0 left-0 z-50 w-[280px] border-r border-border bg-cream transition-transform duration-300 ease-out lg:w-[260px] lg:translate-x-0",
//           open ? "translate-x-0" : "-translate-x-full",
//         )}
//       >
//         <AdminSidebar onNavigate={() => setOpen(false)} />
//       </aside>

//       <div className="relative z-10 lg:pl-[260px]">
//         <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-border bg-cream/80 px-4 backdrop-blur-xl backdrop-saturate-150 sm:px-6">
//           <div className="flex min-w-0 items-center gap-2">
//             <button
//               type="button"
//               onClick={() => setOpen(true)}
//               aria-label="Open menu"
//               aria-controls="admin-sidebar"
//               aria-expanded={open}
//               className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-espresso lg:hidden"
//             >
//               <Menu className="h-6 w-6" strokeWidth={1.6} />
//             </button>
//             <div className="min-w-0">
//               <p className="hidden font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-copper sm:block">
//                 Admin
//               </p>
//               <h1 className="truncate font-display text-[22px] leading-tight tracking-tight text-espresso">
//                 {title}
//               </h1>
//             </div>
//           </div>

//           <div className="flex shrink-0 items-center gap-3">
//             <ThemeToggle />
//             <CurrencyMenu />
//             <NotificationBell />
//             <span
//               aria-hidden
//               className="mx-1 hidden h-6 w-px bg-border sm:block"
//             />

//             <div className="flex items-center gap-2.5">
//               <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-copper-light to-copper font-sans text-[12px] font-semibold text-espresso-deep ring-2 ring-copper/30">
//                 {initials}
//               </div>
//               <div className="hidden min-w-0 md:block">
//                 <p className="max-w-[160px] truncate font-sans text-[13px] leading-tight text-espresso">
//                   {name || "Admin"}
//                 </p>
//                 <p className="max-w-[160px] truncate font-sans text-[11px] leading-tight text-warm-gray">
//                   {email}
//                 </p>
//               </div>
//             </div>
//           </div>
//         </header>

//         <main className="p-4 sm:p-6 lg:p-8">{children}</main>
//       </div>
//     </div>
//     </App>
//   );
// }

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { App, ConfigProvider } from "antd";
import { adminAntdTheme } from "./admin-antd-theme";
import { LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/auth/actions";
import { AdminSidebar } from "./admin-sidebar";
// import { CurrencyMenu } from "./currency-menu";
import { adminNav, isNavActive } from "./admin-nav";
import { NotificationBell } from "@/components/admin/layout/notification-bell";

// Same design as stockist-shell.tsx / affiliate-shell.tsx: fixed 260px sidebar
// on desktop (76px collapsed), a slide-in drawer with overlay on mobile, and a
// sticky ivory top bar with the page title, currency, notifications and user.
// Colors come from the aff-* tokens in globals.css.

export function AdminShell({
  name,
  email,
  children,
}: {
  name: string | null;
  email: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const title =
    adminNav.find((i) => isNavActive(pathname, i.href))?.label ?? "Admin";
  const initials = (name || email || "A").trim().slice(0, 2).toUpperCase();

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

        <ConfigProvider theme={adminAntdTheme}>

    <App component={false}>
      <div className="relative min-h-screen bg-aff-ivory">
        {open && (
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 animate-[fadeIn_0.2s_ease-out] bg-aff-green-950/50 backdrop-blur-[2px] lg:hidden"
          />
        )}

        <aside
          id="admin-sidebar"
          aria-label="Admin navigation"
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-[280px] border-r border-aff-gold-600/25 bg-[radial-gradient(ellipse_at_top,var(--color-aff-green-800)_0%,var(--color-aff-green-900)_45%,var(--color-aff-green-950)_100%)] transition-[transform,width] duration-300 ease-out lg:translate-x-0 lg:shadow-none",
            open && "shadow-[0_0_60px_-10px_rgba(16,38,15,0.45)]",
            collapsed ? "lg:w-[76px]" : "lg:w-[260px]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <AdminSidebar
            onNavigate={() => setOpen(false)}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((c) => !c)}
          />
        </aside>

        <div
          className={cn(
            "relative z-10 transition-[padding] duration-300 ease-out",
            collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]",
          )}
        >
          <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-aff-border bg-aff-ivory/85 px-4 shadow-[0_1px_0_0_rgba(172,131,78,0.25)] backdrop-blur-xl backdrop-saturate-150 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-controls="admin-sidebar"
                aria-expanded={open}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-aff-green-900 transition-colors active:bg-aff-green-900/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600 lg:hidden"
              >
                <Menu className="h-6 w-6" strokeWidth={1.6} />
              </button>

              <div className="min-w-0">
                <p className="hidden font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-aff-gold-600 sm:block">
                  Admin
                </p>
                <h1 className="line-clamp-2 font-display text-[16px] font-semibold leading-tight tracking-tight text-aff-green-900 sm:line-clamp-1 sm:text-[22px]">
                  {title}
                </h1>
              </div>
            </div>

           <div className="flex shrink-0 items-center gap-1 sm:gap-3">
  {/* <CurrencyMenu /> */}
              <NotificationBell />

              <span
                aria-hidden
                className="mx-1 hidden h-6 w-px bg-aff-border sm:block"
              />

              <div className="flex items-center gap-2.5">
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label="Open profile menu"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className="flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-green-deep to-green font-sans text-[12px] font-semibold text-aff-cream-50 ring-2 ring-aff-gold-500/60 ring-offset-2 ring-offset-aff-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600 md:cursor-default"
                  >
                    {initials}
                  </button>

                  {/* Small-screen menu: name + sign out (hidden from md up) */}
                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full z-50 mt-3 w-52 overflow-hidden rounded-xl border border-aff-gold-400/40 bg-aff-green-950 p-1.5 shadow-[0_16px_40px_-12px_rgba(3,24,7,0.7)] md:hidden"
                    >
                      <p className="truncate px-3 py-2 font-sans text-[13px] font-medium text-aff-cream-50">
                        {name || "Admin"}
                      </p>
                      <span
                        aria-hidden="true"
                        className="mx-2 block h-px bg-aff-gold-400/25"
                      />
                      <form action={signOutAction}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 font-sans text-[14px] text-aff-cream-50/85 transition-colors hover:bg-aff-cream-50/5 hover:text-aff-gold-300 active:bg-aff-cream-50/10"
                        >
                          <LogOut
                            className="h-[18px] w-[18px]"
                            strokeWidth={1.6}
                          />
                          Sign out
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                <div className="hidden min-w-0 md:block">
                  <p className="max-w-[160px] truncate font-sans text-[13px] font-medium leading-tight text-aff-green-900">
                    {name || "Admin"}
                  </p>
                  <p className="max-w-[160px] truncate font-sans text-[11px] leading-tight text-aff-muted">
                    {email}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="relative z-10 p-3 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </App>
     </ConfigProvider>
  );
}