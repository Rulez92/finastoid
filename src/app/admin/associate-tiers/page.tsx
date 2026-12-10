import { listTiers } from "@/lib/admin/stockist-queries";
import { TierManager } from "@/components/admin/tiers/tier-manager";

export const metadata = { title: "Associate Tiers — Finasto™" };

export default async function AssociateTiersPage() {
  const tiers = await listTiers();

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <TierManager tiers={tiers} />
    </div>
  );
}