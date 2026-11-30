// // Admin Announcement page. A server component: it loads both lists on the
// // server and hands them to the client tables.

// import { listAnnouncements } from "@/lib/admin/announcement-queries";
// import { listPartnerAnnouncements } from "@/lib/admin/partner-announcement-queries";
// import { AnnouncementTable } from "@/components/admin/announcement/announcement-table";
// import { PartnerAnnouncementTable } from "@/components/admin/announcement/partner-announcement-table";
// import { PromotionTable } from "@/components/admin/announcement/promotion-table";
// import { listPromotions } from "@/lib/admin/promotion-queries";

// export const metadata = { title: "Announcements — Finasto Admin" };

// export default async function AdminAnnouncementPage() {
//   // Both queries re-check requireRole("admin") themselves.
//   const [items, partnerItems,promotionItems] = await Promise.all([
//     listAnnouncements(),
//     listPartnerAnnouncements(),
//     listPromotions()
//   ]);

//   return (
//     <div className="flex flex-col gap-12">
//       <AnnouncementTable items={items} />
//       <PartnerAnnouncementTable items={partnerItems} />
//       <PromotionTable items={promotionItems}/>
//     </div>
//   );
// }
// Admin Announcement page. A server component: it loads all lists on the
// server and hands them to the client tables.

import { Megaphone } from "lucide-react";
import { listAnnouncements } from "@/lib/admin/announcement-queries";
import { listPartnerAnnouncements } from "@/lib/admin/partner-announcement-queries";
import { AnnouncementTable } from "@/components/admin/announcement/announcement-table";
import { PartnerAnnouncementTable } from "@/components/admin/announcement/partner-announcement-table";
import { PromotionTable } from "@/components/admin/announcement/promotion-table";
import { listPromotions } from "@/lib/admin/promotion-queries";

export const metadata = { title: "Announcements — Finasto Admin" };

export default async function AdminAnnouncementPage() {
  // Both queries re-check requireRole("admin") themselves.
  const [items, partnerItems, promotionItems] = await Promise.all([
    listAnnouncements(),
    listPartnerAnnouncements(),
    listPromotions(),
  ]);

  const total = items.length + partnerItems.length + promotionItems.length;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-2 border-aff-gold-600 bg-aff-green-900 px-6 py-5 shadow-[0_8px_24px_-12px_rgba(10,33,12,0.45)]">
        <div className="min-w-0">
          <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-aff-gold-300 sm:text-[28px]">
            Announcements
          </h2>
          <p className="mt-1 font-sans text-[14px] text-cream">
            Manage announcements, partner announcements and promotions.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-aff-gold-600/40 bg-aff-gold-300/10 py-2 pl-4 pr-2">
          <div className="text-right">
            <p className="font-sans text-[11px] uppercase tracking-wide text-aff-gold-400/80">
              Total announcements
            </p>
            <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-cream">
              {total}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aff-gold-300 text-aff-green-900">
            <Megaphone
              className="h-5 w-5"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </span>
        </div>
      </header>

      <div className="flex flex-col gap-12">
        <AnnouncementTable items={items} />
        <PartnerAnnouncementTable items={partnerItems} />
        <PromotionTable items={promotionItems} />
      </div>
    </div>
  );
}