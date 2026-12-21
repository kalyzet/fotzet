export type Locale = "id" | "en";

export const LOCALES: readonly Locale[] = ["id", "en"] as const;

export const DEFAULT_LOCALE: Locale = "id";

const STORAGE_KEY = "fotzet.locale";

let current: Locale = DEFAULT_LOCALE;

export function getCurrentLocale(): Locale {
  return current;
}

export function isLocale(value: unknown): value is Locale {
  return value === "id" || value === "en";
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

/** Terapkan locale ke semua tempat: module, localStorage, dan atribut `<html lang>`. */
export function commitLocale(next: Locale): void {
  current = next;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // localStorage tidak tersedia; abaikan
  }
  document.documentElement.lang = next;
}
