"use client";

/**
 * src/components/layout/google-translate-loader.tsx
 *
 * Loads Google's website translator ONCE per page and keeps it hidden.
 * Our own <LanguageSwitcher /> drives it through `changeLanguage()` below,
 * so users never see Google's default dropdown or top banner.
 *
 * Mount it once, near the end of <body> in src/app/layout.tsx:
 *
 *   <GoogleTranslateLoader />
 *
 * How it works:
 *   1. Injects https://translate.google.com/translate_a/element.js
 *   2. Google builds a hidden <select class="goog-te-combo"> inside our div
 *   3. changeLanguage(code) sets that <select> and fires a change event
 *   4. Google stores the choice in the `googtrans` cookie, so the language
 *      persists across navigation and page reloads.
 */

import { useEffect } from "react";
import {
  DEFAULT_LANGUAGE_CODE,
  GOOGTRANS_COOKIE,
  INCLUDED_LANGUAGES,
  getLanguage,
  isSupportedLanguage,
  readActiveLanguageCode,
} from "@/lib/languages";

const SCRIPT_ID = "google-translate-script";
const CONTAINER_ID = "google_translate_element";
const INIT_CALLBACK = "googleTranslateElementInit";
const COMBO_SELECTOR = "select.goog-te-combo";

/** Fired on `window` after the language changes (the switcher can listen). */
export const LANGUAGE_CHANGE_EVENT = "finasto:languagechange";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
          },
          elementId: string,
        ) => unknown;
      };
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Applies dir="rtl|ltr" and lang to <html> so Arabic/Urdu layouts flip. */
function applyDocumentLanguage(code: string): void {
  const language = getLanguage(code);
  document.documentElement.setAttribute("dir", language.dir);
  document.documentElement.setAttribute("lang", language.code);
}

/** Removes the googtrans cookie for every host/domain variant Google may use. */
function clearGoogTransCookie(): void {
  const expired = "expires=Thu, 01 Jan 1970 00:00:00 GMT";
  const host = window.location.hostname;
  const bareHost = host.replace(/^www\./, "");

  document.cookie = `${GOOGTRANS_COOKIE}=; ${expired}; path=/`;
  document.cookie = `${GOOGTRANS_COOKIE}=; ${expired}; path=/; domain=${host}`;
  document.cookie = `${GOOGTRANS_COOKIE}=; ${expired}; path=/; domain=.${bareHost}`;
}

/** Sets the googtrans cookie directly (fallback when the widget isn't ready). */
function setGoogTransCookie(code: string): void {
  const value = `/${DEFAULT_LANGUAGE_CODE}/${code}`;
  document.cookie = `${GOOGTRANS_COOKIE}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

/* -------------------------------------------------------------------------- */
/*  Public API: used by <LanguageSwitcher />                                   */
/* -------------------------------------------------------------------------- */

/**
 * Switches the whole page to `code`.
 *
 * - Default language (English): clears the cookie and reloads so the page
 *   returns to the original, untranslated markup (the only fully reliable way).
 * - Any other language: drives Google's hidden <select>. If the widget has not
 *   finished loading yet, falls back to setting the cookie and reloading.
 */
export function changeLanguage(code: string): void {
  if (typeof window === "undefined" || !isSupportedLanguage(code)) return;

  applyDocumentLanguage(code);

  if (code === DEFAULT_LANGUAGE_CODE) {
    clearGoogTransCookie();
    window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: code }));
    window.location.reload();
    return;
  }

  const combo = document.querySelector<HTMLSelectElement>(COMBO_SELECTOR);

  if (combo) {
    combo.value = code;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
    window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: code }));
    return;
  }

  // Widget not ready (slow network / blocked script): cookie + reload still works.
  setGoogTransCookie(code);
  window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: code }));
  window.location.reload();
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

export function GoogleTranslateLoader() {
  useEffect(() => {
    // Restore text direction for returning visitors (cookie already set).
    applyDocumentLanguage(readActiveLanguageCode(document.cookie));

    // Guard: React Strict Mode runs effects twice in development.
    if (document.getElementById(SCRIPT_ID)) return;

    window[INIT_CALLBACK] = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      if (!TranslateElement) return;

      new TranslateElement(
        {
          pageLanguage: DEFAULT_LANGUAGE_CODE,
          includedLanguages: INCLUDED_LANGUAGES,
          autoDisplay: false,
        },
        CONTAINER_ID,
      );
    };

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = `https://translate.google.com/translate_a/element.js?cb=${INIT_CALLBACK}`;
    script.async = true;
    script.onerror = () => {
      // Script blocked (ad-blocker, offline). The switcher falls back to the
      // cookie method; nothing else on the site is affected.
      script.remove();
    };
    document.body.appendChild(script);
  }, []);

  /*
   * Google injects its hidden <select> in here. It is moved off-screen rather
   * than display:none so the widget keeps working in every browser, and it is
   * marked notranslate so Google never tries to translate its own widget.
   */
  return (
    <div
      id={CONTAINER_ID}
      className="notranslate"
      translate="no"
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        top: 0,
        width: 1,
        height: 1,
        overflow: "hidden",
      }}
    />
  );
}