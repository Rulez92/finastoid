// The one rule for "which month is this?" in commissions and tiers.
//
// Every affiliate, wherever they live, is measured on the SAME calendar
// month in Indonesia time (WIB, Asia/Jakarta, UTC+7). That keeps tiers
// identical and auditable. The SQL commission functions and the sales
// query must use this same cutoff (see commission-period.sql later).
//
// Jakarta has no daylight saving, so a fixed +7 hour offset is exact all
// year. Pure functions: no database, no cookies, no browser APIs. Safe to
// import from server and client files. Pass `now` only in tests.

export const COMMISSION_TIMEZONE = "Asia/Jakarta";
export const COMMISSION_TZ_LABEL = "WIB";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const OFFSET_MS = 7 * HOUR;

export type CommissionPeriod = {
  startMs: number; // first moment of this WIB month (UTC milliseconds)
  endMs: number; // first moment of the NEXT WIB month = the reset moment
  startIso: string;
  endIso: string;
  key: string; // "2026-12", the WIB calendar month
  progress: number; // 0 to 1, how much of the month has passed
  daysLeft: number; // whole days until reset, never below 1
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function getCommissionPeriod(now: number = Date.now()): CommissionPeriod {
  // Shift the clock to Jakarta time, then read the calendar parts as UTC.
  const jakarta = new Date(now + OFFSET_MS);
  const y = jakarta.getUTCFullYear();
  const m = jakarta.getUTCMonth();

  // Midnight on the 1st in Jakarta is that same instant minus 7 hours in UTC.
  const startMs = Date.UTC(y, m, 1) - OFFSET_MS;
  const endMs = Date.UTC(y, m + 1, 1) - OFFSET_MS;

  return {
    startMs,
    endMs,
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
    key: `${y}-${String(m + 1).padStart(2, "0")}`,
    progress: clamp01((now - startMs) / (endMs - startMs)),
    daysLeft: Math.max(1, Math.ceil((endMs - now) / DAY)),
  };
}

// "1 Dec, 12:00 AM WIB": the reset moment, always shown in Jakarta time so
// the server and every browser print the same text.
export function formatResetWib(endMs: number): string {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: COMMISSION_TIMEZONE,
  }).format(endMs);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: COMMISSION_TIMEZONE,
  }).format(endMs);
  return `${date}, ${time} ${COMMISSION_TZ_LABEL}`;
}