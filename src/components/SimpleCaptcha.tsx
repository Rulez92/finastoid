"use client";

import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";

// No 0/O or 1/I, so users don't confuse them
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () =>
  Array.from({ length: 4 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join("");

export function SimpleCaptcha({ onValid }: { onValid: (ok: boolean) => void }) {
  const [code, setCode] = useState("");
  const [value, setValue] = useState("");

  // Generate in the browser only, to avoid a hydration mismatch
  useEffect(() => setCode(makeCode()), []);

  const refresh = () => {
    setCode(makeCode());
    setValue("");
    onValid(false);
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex h-[54px] items-center justify-between rounded-2xl border border-border-strong bg-white/60 pl-4 pr-2">
        <span className="select-none font-mono text-[18px] font-bold italic tracking-[0.3em] text-espresso">
          {code}
        </span>
        <button type="button" onClick={refresh} aria-label="New captcha" className="cursor-pointer p-2 text-green">
          <RotateCw className="h-4 w-4" />
        </button>
      </div>
      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onValid(e.target.value.trim().toUpperCase() === code);
        }}
        maxLength={4}
        autoComplete="off"
        placeholder="Enter Captcha"
        aria-label="Enter captcha"
        className="h-[54px] w-full min-w-0 rounded-2xl border border-border-strong bg-white/60 px-4 text-[16px] uppercase text-espresso outline-none placeholder:normal-case focus:border-[#b8862b]"
      />
    </div>
  );
}