import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/server";
import { SecurityForm } from "./security-form";

export const metadata: Metadata = {
  title: "Two-step verification — Finasto",
  robots: { index: false, follow: false },
};

export default async function SecurityPage() {
  // Password-only (aal1) admins are allowed here, so they can verify or enroll.
  await requireRole("admin", { allowAal1: true });
  return <SecurityForm />;
}