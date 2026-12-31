import type { Metadata } from "next";
import { MasterForm } from "@/components/admin/masters/master-form";
import {
  getMasterFieldSuggestions,
  listMasterTierOptions,
} from "@/lib/admin/master-queries";

export const metadata: Metadata = {
  title: "Add Master — Finasto™",
  robots: { index: false, follow: false },
};

export default async function NewMasterPage() {
  const [suggestions, tiers] = await Promise.all([
    getMasterFieldSuggestions(),
    listMasterTierOptions(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Add Master
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          They&apos;ll receive an invite email to set their password and access their dashboard.
        </p>
      </header>
      <MasterForm mode="create" master={null} suggestions={suggestions} tiers={tiers} />
    </div>
  );
}