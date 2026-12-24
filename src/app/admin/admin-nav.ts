import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Store,
  Wallet,
  Inbox,
  Boxes,
  PackageOpen,
  BarChart3,
  type LucideIcon,
  Megaphone,
  Banknote,
  Layers,
  Ticket,
    Truck,
} from "lucide-react";

export type AdminNavItem = { label: string; href: string; icon: LucideIcon };

export const adminNav: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Associate Tiers", href: "/admin/associate-tiers", icon: Layers },
  { label: "Associates", href: "/admin/associates", icon: Store },
  
  // { label: "Bulk Orders", href: "/admin/bulk-orders", icon: PackageOpen },
  { label: "Affiliates", href: "/admin/affiliates", icon: Users },
  { label: "Order Codes", href: "/admin/order-codes", icon: Ticket },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  
  
  // {
  //   label: "Associates Payouts",
  //   href: "/admin/associates-payouts",
  //   icon: Banknote,
  // },
  //  { label: "Affiliates  Payouts", href: "/admin/payouts", icon: Wallet },
  // { label: "New Affiliate Requests", href: "/admin/requests", icon: Inbox },
  // { label: "Announcements", href: "/admin/announcement", icon: Megaphone },
];
export const adminQuickNav: AdminNavItem[] = [
  { label: "Associates Payouts", href: "/admin/associates-payouts", icon: Banknote },
  { label: "Affiliates Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "New Affiliate Requests", href: "/admin/requests", icon: Inbox },
  { label: "Announcements", href: "/admin/announcement", icon: Megaphone },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Shipping Rates", href: "/admin/shipping-rates", icon: Truck },
];

export function isNavActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}
