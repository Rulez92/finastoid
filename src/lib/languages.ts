/**
 * src/lib/languages.ts
 *
 * Single source of truth for every language offered in the site's language
 * switcher. Used by:
 *   - google-translate-loader.tsx  (builds `includedLanguages` for Google)
 *   - language-switcher.tsx        (renders the dropdown + flags)
 *
 * To add or remove a language later, edit LANGUAGES only.
 * `code` MUST be a code that Google Translate supports
 * (https://cloud.google.com/translate/docs/languages). Note Google's legacy
 * codes: Hebrew = "iw", Javanese = "jw", Filipino = "tl".
 */

export type LanguageDirection = "ltr" | "rtl";

export interface Language {
  /** Google Translate language code (also stored in the `googtrans` cookie). */
  code: string;
  /** English name, used for aria-labels and search. */
  label: string;
  /** Name written in the language itself, shown in the dropdown. */
  nativeLabel: string;
  /** ISO 3166-1 alpha-2 country code for the `flag-icons` package (lowercase). */
  flag: string;
  /** Text direction. RTL languages get `dir="rtl"` applied to <html>. */
  dir: LanguageDirection;
}

/** The language the site is authored in. Selecting it removes translation. */
export const DEFAULT_LANGUAGE_CODE = "en";

/**
 * Display order matters: the first three are pinned to the top of the list
 * (English, Bahasa Indonesia, French), the rest follow alphabetically.
 */
export const LANGUAGES: readonly Language[] = [
  // ---- Pinned (priority markets) ------------------------------------------
  { code: "en", label: "English", nativeLabel: "English", flag: "gb", dir: "ltr" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia", flag: "id", dir: "ltr" },
  { code: "fr", label: "French", nativeLabel: "Français", flag: "fr", dir: "ltr" },

  // ---- Others (alphabetical by English label) -----------------------------
//   { code: "ar", label: "Arabic", nativeLabel: "العربية", flag: "sa", dir: "rtl" },
//   { code: "bn", label: "Bengali", nativeLabel: "বাংলা", flag: "bd", dir: "ltr" },
//   { code: "zh-CN", label: "Chinese (Simplified)", nativeLabel: "中文 (简体)", flag: "cn", dir: "ltr" },
//   { code: "nl", label: "Dutch", nativeLabel: "Nederlands", flag: "nl", dir: "ltr" },
//   { code: "de", label: "German", nativeLabel: "Deutsch", flag: "de", dir: "ltr" },
//   { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", flag: "in", dir: "ltr" },
//   { code: "it", label: "Italian", nativeLabel: "Italiano", flag: "it", dir: "ltr" },
//   { code: "ja", label: "Japanese", nativeLabel: "日本語", flag: "jp", dir: "ltr" },
//   { code: "ko", label: "Korean", nativeLabel: "한국어", flag: "kr", dir: "ltr" },
//   { code: "ms", label: "Malay", nativeLabel: "Bahasa Melayu", flag: "my", dir: "ltr" },
//   { code: "pt", label: "Portuguese", nativeLabel: "Português", flag: "pt", dir: "ltr" },
//   { code: "ru", label: "Russian", nativeLabel: "Русский", flag: "ru", dir: "ltr" },
//   { code: "es", label: "Spanish", nativeLabel: "Español", flag: "es", dir: "ltr" },
//   { code: "th", label: "Thai", nativeLabel: "ไทย", flag: "th", dir: "ltr" },
//   { code: "tr", label: "Turkish", nativeLabel: "Türkçe", flag: "tr", dir: "ltr" },
//   { code: "ur", label: "Urdu", nativeLabel: "اردو", flag: "pk", dir: "rtl" },
//   { code: "vi", label: "Vietnamese", nativeLabel: "Tiếng Việt", flag: "vn", dir: "ltr" },
] as const;

/** Name of the cookie Google Translate reads to decide the active language. */
export const GOOGTRANS_COOKIE = "googtrans";

/** Comma-separated codes passed to Google's `includedLanguages` option. */
export const INCLUDED_LANGUAGES: string = LANGUAGES.map((l) => l.code).join(",");

const LANGUAGE_BY_CODE: ReadonlyMap<string, Language> = new Map(
  LANGUAGES.map((l) => [l.code, l]),
);

/** Returns the language for `code`, or the default (English) if unknown. */
export function getLanguage(code: string | null | undefined): Language {
  return (
    (code ? LANGUAGE_BY_CODE.get(code) : undefined) ??
    (LANGUAGE_BY_CODE.get(DEFAULT_LANGUAGE_CODE) as Language)
  );
}

/** True when `code` is one of the languages this site offers. */
export function isSupportedLanguage(code: string | null | undefined): code is string {
  return !!code && LANGUAGE_BY_CODE.has(code);
}

/**
 * Reads the currently active language from the `googtrans` cookie.
 * Cookie format set by Google: "/en/fr" (source/target). Client-side only.
 * Falls back to the default language when absent or unsupported.
 */
export function readActiveLanguageCode(cookieString: string): string {
  const match = cookieString.match(new RegExp(`(?:^|;\\s*)${GOOGTRANS_COOKIE}=([^;]*)`));
  if (!match) return DEFAULT_LANGUAGE_CODE;

  const target = decodeURIComponent(match[1]).split("/").filter(Boolean)[1];
  return isSupportedLanguage(target) ? target : DEFAULT_LANGUAGE_CODE;
}