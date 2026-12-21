import { z } from "zod";
import type { Locale } from "../i18n/locale";
import { msg } from "./shared";

export function loginSchema(locale: Locale) {
  const t = msg(locale);
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t("validation.required", { field: t("validation.field.email") }))
      .email(t("validation.email")),
    password: z
      .string()
      .min(1, t("validation.required", { field: t("validation.field.password") })),
  });
}

export type LoginForm = z.infer<ReturnType<typeof loginSchema>>;
