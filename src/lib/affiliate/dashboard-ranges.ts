// The chart periods an affiliate can pick on the Dashboard.
//
// Kept in its own small file with NO server imports, so both the server
// code (dashboard-queries.ts, page.tsx) and the client chart can import
// it. The same list is checked again inside the database function, so a
// tampered value in the URL is rejected there.

export const DASHBOARD_RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "last_month", label: "Last month" },
  { value: "12m", label: "Last 12 months" },
] as const;

export type DashboardRange = (typeof DASHBOARD_RANGES)[number]["value"];

export const DEFAULT_RANGE: DashboardRange = "30d";

// Turns whatever is in the URL into a safe value. Anything unknown
// falls back to the default instead of reaching a query.
export function parseRange(value: unknown): DashboardRange {
  return DASHBOARD_RANGES.some((r) => r.value === value)
    ? (value as DashboardRange)
    : DEFAULT_RANGE;
}
export type CustomRange = { from: string; to: string }; // "YYYY-MM-DD"

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_CUSTOM_DAYS = 366;

// Safe parse of ?from=&to= from the URL. Returns null if anything is wrong.
export function parseCustomRange(from: unknown, to: unknown): CustomRange | null {
  if (typeof from !== "string" || typeof to !== "string") return null;
  if (!ISO_DAY.test(from) || !ISO_DAY.test(to)) return null;
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b) || a > b) return null;
  if ((b - a) / 86_400_000 > MAX_CUSTOM_DAYS) return null;
  return { from, to };
}