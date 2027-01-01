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
    Medal,
    Crown,
    UserPlus,
    HandCoins,
    User,
} from "lucide-react";

export type AdminNavItem = { label: string; href: string; icon: LucideIcon };

export const adminNav: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Master Tiers", href: "/admin/master-tiers", icon: Medal },
  { label: "Masters", href: "/admin/masters", icon: Crown },
  { label: "Associate Tiers", href: "/admin/associate-tiers", icon: Layers },
  { label: "Associates", href: "/admin/associates", icon: Store },
  
  // { label: "Bulk Orders", href: "/admin/bulk-orders", icon: PackageOpen },
  { label: "Affiliates", href: "/admin/affiliates", icon: Users },
  
  
  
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
   { label: "Associates Requests", href: "/admin/master-requests", icon:UserPlus },
    { label: "Affiliate Requests", href: "/admin/requests", icon:Users },
   { label: "Announcements", href: "/admin/announcement", icon: Megaphone },
    { label: "Shipping Rates", href: "/admin/shipping-rates", icon: Truck },
   { label: "Order Codes", href: "/admin/order-codes", icon: Ticket },
   { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Masters Payouts", href: "/admin/masters-payouts", icon: HandCoins },
  { label: "Associates Payouts", href: "/admin/associates-payouts", icon: Banknote },
  { label: "Affiliates Payouts", href: "/admin/payouts", icon: Wallet },
  
];

export function isNavActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}
