import type { AssignedAffiliate } from "@/lib/stockist/assigned-affiliates-queries";

export function AssignedAffiliatesList({
  affiliates,
}: {
  affiliates: AssignedAffiliate[];
}) {
  if (affiliates.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-aff-gold-500/50 bg-aff-ivory px-6 py-10 text-center font-sans text-[14px] text-aff-muted">
        No affiliates are assigned to you yet.
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {affiliates.map((a) => (
        <li
          key={a.id}
          className="relative overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white p-4 shadow-[0_10px_30px_-22px_rgba(172,131,78,0.45)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-sans text-[15px] font-semibold text-aff-green-900">
                {a.name}
              </p>
              <p className="truncate font-sans text-[12px] text-aff-muted">
                {a.email}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-sans text-[12px] font-medium ${
                a.status === "active"
                  ? "border-[rgba(47,158,107,0.3)] bg-[rgba(47,158,107,0.1)] text-[#1F7A52]"
                  : "border-aff-border bg-aff-ivory text-aff-muted"
              }`}
            >
              {a.status === "active" ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="mt-2 font-sans text-[12px] tabular-nums text-aff-muted">
            {[a.phone, a.country].filter(Boolean).join(" · ") || "-"}
          </p>
        </li>
      ))}
    </ul>
  );
}