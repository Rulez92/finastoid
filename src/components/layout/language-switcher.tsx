"use client";

/**
 * src/components/layout/language-switcher.tsx
 *
 * Two variants of the same switcher, both driven by `changeLanguage()`:
 *
 *   <LanguageSwitcher />        desktop header dropdown (matches the market picker)
 *   <MobileLanguageSwitcher />  card for the dark mobile sidebar
 *
 * Both roots are marked `translate="no"` / `notranslate`. This matters twice:
 * Google must not translate the language names themselves ("Français" must stay
 * "Français"), and React must not re-render text nodes that Google has rewritten
 * (a known source of removeChild errors with the Google widget).
 */

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_LANGUAGE_CODE,
  LANGUAGES,
  getLanguage,
  readActiveLanguageCode,
  type Language,
} from "@/lib/languages";
import {
  LANGUAGE_CHANGE_EVENT,
  changeLanguage,
} from "@/components/layout/google-translate-loader";

/** English, Bahasa Indonesia and French are pinned at the top of the list. */
const PINNED_COUNT = 3;

/* -------------------------------------------------------------------------- */
/*  Shared pieces                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Active language code. Starts as the default on both server and first client
 * render (no hydration mismatch), then syncs from the `googtrans` cookie.
 */
function useActiveLanguageCode(): string {
  const [code, setCode] = useState<string>(DEFAULT_LANGUAGE_CODE);

  useEffect(() => {
    setCode(readActiveLanguageCode(document.cookie));

    const onChange = (event: Event) => {
      const next = (event as CustomEvent<string>).detail;
      if (next) setCode(next);
    };
    window.addEventListener(LANGUAGE_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(LANGUAGE_CHANGE_EVENT, onChange);
  }, []);

  return code;
}

function FlagIcon({ flag, className }: { flag: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(`fi fi-${flag} shrink-0 rounded-[2px]`, className)}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Desktop dropdown                                                           */
/* -------------------------------------------------------------------------- */

export function LanguageSwitcher({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeCode = useActiveLanguageCode();
  const active = getLanguage(activeCode);

  // Close on outside click or Escape (same behaviour as the market picker).
  useEffect(() => {
    if (!isOpen) return;

    const onMouseDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  function handleSelect(language: Language) {
    setIsOpen(false);
    if (language.code !== activeCode) changeLanguage(language.code);
  }

  return (
    <div
      ref={rootRef}
      translate="no"
      className={cn("notranslate relative", className)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Language: ${active.label}`}
        className="flex cursor-pointer items-center gap-1.5 rounded-full border border-copper/30 bg-white/50 px-3 py-1.5 font-sans text-[13px] text-espresso/80 backdrop-blur transition-colors hover:border-copper hover:bg-white/80 hover:text-espresso"
      >
        {/* <Globe className="h-4 w-4 text-copper" strokeWidth={1.7} aria-hidden="true" /> */}
        <FlagIcon flag={active.flag} className="text-[13px]" />
        <span className="font-medium uppercase">{active.code.split("-")[0]}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 top-full z-50 mt-2 max-h-80 w-60 overflow-y-auto overscroll-contain rounded-xl border border-copper/25 bg-cream/95 py-1 shadow-[0_20px_40px_-15px_rgba(35,77,42,0.35)] backdrop-blur-xl"
        >
          {LANGUAGES.map((language, index) => {
            const isSelected = language.code === activeCode;
            return (
              <li
                key={language.code}
                role="presentation"
                className={cn(
                  index === PINNED_COUNT && "mt-1 border-t border-copper/20 pt-1",
                )}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(language)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left font-sans text-[14px] transition-colors hover:bg-espresso/5 hover:text-espresso",
                    isSelected ? "font-semibold text-espresso" : "text-espresso/85",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <FlagIcon flag={language.flag} />
                    {language.nativeLabel}
                  </span>
                  {isSelected && <Check className="h-4 w-4 text-copper" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mobile sidebar card                                                        */
/* -------------------------------------------------------------------------- */

export function MobileLanguageSwitcher({
  onSelected,
  className,
}: {
  /** Called after a language is chosen (e.g. to close the sidebar). */
  onSelected?: () => void;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const activeCode = useActiveLanguageCode();
  const active = getLanguage(activeCode);

  function handleSelect(language: Language) {
    setIsOpen(false);
    onSelected?.();
    if (language.code !== activeCode) changeLanguage(language.code);
  }

  return (
    <div
      translate="no"
      className={cn(
        "notranslate overflow-hidden rounded-2xl border border-copper/20 bg-white/5",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-[60px] w-full items-center gap-4 px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-copper-light"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cream/90 to-copper-light/60">
          {/* <Globe className="h-5 w-5 text-green-deep" strokeWidth={1.7} aria-hidden="true" /> */}
        </span>
        <span className="flex flex-1 items-center gap-2.5 font-display text-[20px] font-semibold leading-tight text-white/90">
          <FlagIcon flag={active.flag} className="text-[16px]" />
          {active.nativeLabel}
        </span>
        <ChevronDown
          className={cn(
            "h-5 w-5 text-copper-light transition-transform duration-300",
            isOpen && "rotate-180",
          )}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label="Select language"
          className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto overscroll-contain px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {LANGUAGES.map((language) => {
            const isSelected = language.code === activeCode;
            return (
              <li key={language.code} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(language)}
                  className={cn(
                    "flex min-h-[44px] w-full items-center gap-2 rounded-xl border px-3 text-left font-sans text-[14px] transition-colors active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-light",
                    isSelected
                      ? "border-copper/60 bg-copper/25 font-semibold text-white"
                      : "border-copper/20 bg-white/5 text-white/80",
                  )}
                >
                  <FlagIcon flag={language.flag} className="text-[14px]" />
                  <span className="truncate">{language.nativeLabel}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}