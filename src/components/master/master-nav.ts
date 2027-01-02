import {
  Gift,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Settings,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type MasterNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Single source for the sidebar AND the top-bar title (same pattern as
// stockist-nav.ts). Payout Requests is added when master payouts exist.
export const masterNav: MasterNavItem[] = [
  { label: "Dashboard", href: "/master", icon: LayoutDashboard },
  { label: "My Associates", href: "/master/my-associates", icon: Store },
  { label: "Payout Requests", href: "/master/payouts", icon: Wallet },
  { label: "Announcements", href: "/master/announcements", icon: Megaphone },
  //  { label: "Payouts Requests", href: "//payouts", icon: Wallet },
  { label: "Promotions", href: "/master/promotions", icon: Gift },
  { label: "Support", href: "/master/support", icon: MessageCircle },
  { label: "Settings", href: "/master/settings", icon: Settings },
];

export function isNavActive(pathname: string, href: string) {
  if (href === "/master") return pathname === "/master";
  return pathname === href || pathname.startsWith(href + "/");
}