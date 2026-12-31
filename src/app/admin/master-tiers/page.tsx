import { listMasterTiers } from "@/lib/admin/master-queries";
import { MasterTierManager } from "@/components/admin/master-tiers/master-tier-manager";

export const metadata = { title: "Master Tiers — Finasto™" };

export default async function MasterTiersPage() {
  const tiers = await listMasterTiers();
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <MasterTierManager tiers={tiers} />
    </div>
  );
}