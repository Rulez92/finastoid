import { getMyPartnerAnnouncements } from "@/lib/partner/announcement-queries";
import { StockistAnnouncementsList } from "@/components/associate/announcements/announcements-list";

export const metadata = { title: "Announcements" };

export default async function MasterAnnouncementsPage() {
  // requireRole("master") inside the query redirects non-masters.
  const result = await getMyPartnerAnnouncements("master");

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      <StockistAnnouncementsList items={result.items} role="master" />
    </div>
  );
}