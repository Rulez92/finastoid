import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/server";
import { AdminShell } from "./admin-shell";
import { MarketProvider } from "@/components/providers/market-provider";

export const metadata: Metadata = {
  title: "Dashboard — Finasto™",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authoritative server-side gate for everything under /admin.
  const { user, name } = await requireRole("admin");
  return (
    //     <MarketProvider canChooseCurrency>
    //   <AdminShell name={name} email={user.email ?? ""}>
    //     {children}
    //   </AdminShell>
    // </MarketProvider>
        <div className="notranslate contents" translate="no">
      <MarketProvider canChooseCurrency>
        <AdminShell name={name} email={user.email ?? ""}>
          {children}
        </AdminShell>
      </MarketProvider>
    </div>
  );
}
