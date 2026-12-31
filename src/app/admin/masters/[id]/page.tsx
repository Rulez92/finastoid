import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getMasterById,
  getMasterFieldSuggestions,
  listMasterTierOptions,
} from "@/lib/admin/master-queries";
import { MasterForm } from "@/components/admin/masters/master-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const master = await getMasterById(id);
  return {
    title: master ? `Edit ${master.name} — Finasto™` : "Edit Master — Finasto™",
    robots: { index: false, follow: false },
  };
}

export default async function EditMasterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const master = await getMasterById(id);
  if (!master) notFound();

  const [suggestions, tiers] = await Promise.all([
    getMasterFieldSuggestions(),
    listMasterTierOptions(master.tierId),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <header className="rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
          Edit Master
        </h2>
        <p className="mt-1 font-sans text-[14px] text-cream">
          {master.name} · Last updated{" "}
          {new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Jakarta",
          }).format(new Date(master.updatedAt))}
        </p>
      </header>

      <section className="aff-card rounded-2xl border border-aff-border bg-white p-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)] sm:p-6">
        <h3 className="font-display text-[18px] font-semibold text-aff-green-900">
          Assigned associates ({master.associates.length})
        </h3>
        {master.associates.length === 0 ? (
          <p className="mt-2 font-sans text-[13px] text-aff-muted">
            No associates yet. Choose this master on the Associate form to assign one.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-aff-border">
            {master.associates.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2">
                <a
                  href={`/admin/associates/${a.id}`}
                  className="truncate font-sans text-[14px] text-aff-green-900 hover:text-aff-gold-600"
                >
                  {a.name}
                </a>
                <span className="font-sans text-[12px] capitalize text-aff-muted">
                  {a.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MasterForm mode="edit" master={master} suggestions={suggestions} tiers={tiers} />
    </div>
  );
}