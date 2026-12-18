// import {
//   Boxes,
//   LayoutDashboard,
//   type LucideIcon,
//   MessageCircle,
//   Package,
//   Settings,
//   ShoppingBag,
//   UserPlus,
//   Warehouse,
// } from "lucide-react";

import {
  BadgePercent,
  Gift,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  MessageCircle,
  Settings,
  Ticket,
  UserPlus,
  Wallet,
} from "lucide-react";

// Single source of truth for the stockist sidebar AND the top-bar title
// (stockist-shell.tsx looks the current page up here), same pattern as
// admin-nav.ts. Order = what the stockist uses most, top to bottom.

export type StockistNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const stockistNav: StockistNavItem[] = [
  { label: "Dashboard", href: "/associate", icon: LayoutDashboard },
  // { label: "Products", href: "/stockist/products", icon: Package },
  // { label: "Bulk Orders", href: "/stockist/bulk-orders", icon: Boxes },
  // { label: "Inventory", href: "/stockist/inventory", icon: Warehouse },
  // { label: "Orders", href: "/stockist/orders", icon: ShoppingBag },
  {
    label: "My Affiliates",
    href: "/associate/my-affiliates",
       icon: UserPlus,
  },
   { label: "Payouts Requests", href: "/associate/payouts", icon: Wallet },
{ label: "Promotions", href: "/associate/promotions", icon: Gift },
  // { label: "Discount Codes", href: "/associate/order-codes", icon: Ticket },
//  { label: "Personal Orders", href: "/shop", icon: BadgePercent },
 
    { label: "Announcements", href: "/associate/announcements", icon: Megaphone },
       { label: "Support", href: "/associate/support", icon: MessageCircle },
  { label: "Settings", href: "/associate/settings", icon: Settings },

];

export function isNavActive(pathname: string, href: string) {
  if (href === "/associate") return pathname === "/associate";
  return pathname === href || pathname.startsWith(href + "/");
}
