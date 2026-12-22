import Link from "next/link";
// Change this to the path of your nav file
import { adminQuickNav } from "../admin-nav";

export function QuickLinks() {
  return (
    <nav aria-label="Quick access">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        {adminQuickNav.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full min-h-[56px] items-center gap-2.5 rounded-xl border border-aff-border bg-white px-3 py-2 font-sans text-[13px] font-medium text-aff-green-900 transition-colors hover:border-aff-gold-600 hover:bg-aff-ivory"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aff-green-900 text-aff-gold-300">
                  <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}