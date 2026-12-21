import { z } from "zod";
import type { Locale } from "../i18n/locale";
import { msg } from "./shared";

export function clubSchema(locale: Locale) {
  const t = msg(locale);
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { field: t("validation.field.clubName") }))
      .max(255, t("validation.maxLength", { field: t("validation.field.clubName"), max: 255 })),
    category: z
      .string()
      .trim()
      .min(1, t("validation.required", { field: t("validation.field.category") }))
      .max(100, t("validation.maxLength", { field: t("validation.field.category"), max: 100 })),
    country: z
      .string()
      .trim()
      .max(100, t("validation.maxLength", { field: t("validation.field.country"), max: 100 })),
    description: z
      .string()
      .trim()
      .max(1000, t("validation.maxLength", { field: t("validation.field.description"), max: 1000 })),
    founded_year: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (/^\d{4}$/.test(value) && Number(value) >= 1800 && Number(value) <= 2100),
        t("validation.foundedYear"),
      ),
  });
}

export type ClubForm = z.infer<ReturnType<typeof clubSchema>>;
