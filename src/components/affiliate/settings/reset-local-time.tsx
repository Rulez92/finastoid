"use client";

// Shows the monthly reset in the VIEWER's own time, for example
// "Resets 31 Dec, 10:00 PM". It is the same instant as the company cutoff
// (1 Jan, 12:00 AM WIB), just printed in the viewer's timezone. Display
// only: changing a device clock changes this text, never the real reset.
//
// The server cannot know the visitor's timezone, so the local text appears
// after mount. Until then, server and browser both print the same neutral
// text (no hydration mismatch). Hovering shows the company cutoff.

import { useEffect, useState } from "react";
import { formatResetWib } from "@/lib/commission-period";

export function ResetLocalTime({
  endMs,
  className,
}: {
  endMs: number; // the reset moment, from getCommissionPeriod().endMs
  className?: string;
}) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    try {
      const date = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
      }).format(endMs);
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(endMs);
      setLabel(`${date}, ${time}`);
    } catch {
      setLabel(formatResetWib(endMs)); // unsupported browser: show company time
    }
  }, [endMs]);

  return (
    <span className={className} title={`Company cutoff: ${formatResetWib(endMs)}`}>
      {label ? `Resets ${label}` : "Resets at month end"}
    </span>
  );
}