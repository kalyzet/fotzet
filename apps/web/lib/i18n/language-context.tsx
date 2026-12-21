"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { id } from "./dictionaries/id";
import { en } from "./dictionaries/en";
import {
  commitLocale,
  getCurrentLocale,
  readStoredLocale,
  type Locale,
} from "./locale";
import { translate, type MessageVars } from "./translate";

export type MessageKey = keyof typeof id;

const DICTIONARIES: Record<Locale, Record<string, string>> = { id, en };

interface LanguageValue {
  locale: Locale;
  /** Terapkan locale (state + localStorage + `<html lang>`). Dipanggil dari alur Simpan & adopsi akun. */
  setLocale: (next: Locale) => void;
  t: (key: MessageKey, vars?: MessageVars) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getCurrentLocale());

  const setLocale = useCallback((next: Locale) => {
    commitLocale(next);
    setLocaleState(next);
  }, []);

  // Hydrasi dari localStorage setelah mount. setState hanya di dalam callback
  // promise (pola repo ini; setState sinkron di badan effect di-lint error).
  useEffect(() => {
    Promise.resolve().then(() => {
      const stored = readStoredLocale();
      if (stored && stored !== getCurrentLocale()) {
        commitLocale(stored);
        setLocaleState(stored);
      }
    });
  }, []);

  const value = useMemo<LanguageValue>(
    () => ({
      locale,
      setLocale,
      t: (key, vars) => translate(DICTIONARIES[locale], key, vars),
    }),
    [locale, setLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage harus dipakai di dalam LanguageProvider.");
  return ctx;
}

/** Hook singkat: `const t = useT();` */
export function useT(): LanguageValue["t"] {
  return useLanguage().t;
}
