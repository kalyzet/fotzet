import type { Locale } from "../i18n/locale";
import { id } from "../i18n/dictionaries/id";
import { en } from "../i18n/dictionaries/en";
import { translate, type MessageVars } from "../i18n/translate";

/** Terjemah pesan validasi sesuai locale pada saat parse. */
export function msg(locale: Locale) {
  const dict = locale === "id" ? id : en;
  return (key: string, vars?: MessageVars) => translate(dict, key, vars);
}
