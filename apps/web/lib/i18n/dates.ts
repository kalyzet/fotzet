import { getCurrentLocale, type Locale } from "./locale";

const DATE_TAGS: Record<Locale, string> = { id: "id-ID", en: "en-GB" };

/** Tag BCP-47 untuk `toLocaleString` sesuai locale aktif (default: locale berjalan). */
export function dateTag(locale: Locale = getCurrentLocale()): string {
  return DATE_TAGS[locale];
}
