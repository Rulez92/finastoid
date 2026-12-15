import {
  LayoutDashboard,
  Link2,
  ShoppingBag,
  Wallet,
  Receipt,
  Settings,
  type LucideIcon,
  MessageCircle,
  Megaphone,
  Palette,
  BadgePercent,
  ShoppingBasket,
  Ticket,
} from "lucide-react";

// Single source of truth for the affiliate sidebar AND the top-bar title
// (affiliate-shell.tsx looks the current page up here), same pattern as
// admin-nav.ts. Order = build priority.

export type AffiliateNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
    badge?: string;
    disabled?: boolean
};

export const affiliateNav: AffiliateNavItem[] = [
  { label: "Dashboard", href: "/affiliate", icon: LayoutDashboard },
  // { label: "Referral Links", href: "/affiliate/links", icon: Link2 },
  { label: "Orders", href: "/affiliate/orders", icon: ShoppingBag },
  //  { label: "Personal Orders", href: "/shop", icon: ShoppingBasket },
   { label: "Discount  Codes", href: "/affiliate/order-codes", icon: Ticket },
  { label: "Payout Requests", href: "/affiliate/payouts", icon: Wallet },
 { label: "Announcements", href: "/affiliate/announcements", icon: Megaphone },


// {
//   label: "Marketing Tools",
//   href: "/affiliate/marketingtools",
//   icon: Palette,
//   badge: "Soon",
//   disabled: true,
// },
  { label: "Support", href: "/affiliate/support", icon: MessageCircle },
  { label: "Settings", href: "/affiliate/settings", icon: Settings },

];

export function isNavActive(pathname: string, href: string) {
  if (href === "/affiliate") return pathname === "/affiliate";
  return pathname === href || pathname.startsWith(href + "/");
}
