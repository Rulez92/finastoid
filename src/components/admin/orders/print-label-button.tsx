"use client";

import { Printer } from "lucide-react";

export function PrintLabelButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-aff-green-900 px-4 font-sans text-[14px] font-medium text-aff-gold-300 transition-colors hover:bg-aff-green-800 print:hidden"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      Print / Save as PDF
    </button>
  );
}