// Payout request window (set in the database, see payout_request_window.sql).
export type PayoutWindow = {
  day: number; // day of the month
  timezone: string; // the business timezone that decides the day
  isOpen: boolean;
  nextOpenDate: string; // YYYY-MM-DD
};

// Reads the result of the payout_window_info() database function.
// Returns null if it is missing, so the page never breaks.
export function parsePayoutWindow(data: unknown): PayoutWindow | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (typeof d.is_open !== "boolean") return null;
  return {
    day: Number(d.day) || 5,
    timezone: String(d.timezone ?? "Asia/Jakarta"),
    isOpen: d.is_open,
    nextOpenDate: String(d.next_open_date ?? ""),
  };
}

// "5 January 2027"
export function formatWindowDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      });
}
export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Text for the notice above the payout table.
export function windowLabel(w: PayoutWindow): { title: string; text: string } {
  const city = w.timezone.split("/").pop()?.replace(/_/g, " ") ?? w.timezone;
  const day = ordinal(w.day);
  const rule = `Payout requests are accepted exclusively ${day} of each month `;

  if (w.isOpen) {
    return { title: "Payout requests are open today", text: rule };
  }
  return {
    title: `Payout requests open on the ${day} of each month`,
    text: `${rule} Next Payout Window: ${formatWindowDate(w.nextOpenDate)}.`,
  };
}