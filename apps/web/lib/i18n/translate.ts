import type { Locale } from "./locale";

export type MessageVars = Record<string, string | number>;

/** Interpolasi placeholder `{nama}` pada template pesan. */
export function interpolate(template: string, vars?: MessageVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function translate(
  dictionary: Record<string, string>,
  key: string,
  vars?: MessageVars,
): string {
  const template = dictionary[key];
  if (template === undefined) return key;
  return interpolate(template, vars);
}

/** Waktu tunggu singkat yang konsisten antar bahasa. */
export function formatDuration(ms: number, locale: Locale): string {
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  if (locale === "en") {
    return `${seconds} second${seconds === 1 ? "" : "s"}`;
  }
  return `${seconds} detik`;
}
