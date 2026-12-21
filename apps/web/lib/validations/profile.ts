import { z } from "zod";
import type { Locale } from "../i18n/locale";
import { msg } from "./shared";

export function updateProfileSchema(locale: Locale) {
  const t = msg(locale);
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { field: t("validation.field.name") }))
      .max(255, t("validation.maxLength", { field: t("validation.field.name"), max: 255 })),
    email: z
      .string()
      .trim()
      .min(1, t("validation.required", { field: t("validation.field.email") }))
      .email(t("validation.email"))
      .max(255, t("validation.maxLength", { field: t("validation.field.email"), max: 255 })),
  });
}

export type UpdateProfileForm = z.infer<ReturnType<typeof updateProfileSchema>>;

export function updatePasswordSchema(locale: Locale) {
  const t = msg(locale);
  return z
    .object({
      current_password: z
        .string()
        .min(1, t("validation.required", { field: t("validation.field.currentPassword") })),
      password: z
        .string()
        .min(8, t("validation.passwordMin"))
        .regex(/[a-zA-Z]/, t("validation.passwordLetter"))
        .regex(/[0-9]/, t("validation.passwordNumber")),
      password_confirmation: z
        .string()
        .min(1, t("validation.required", { field: t("validation.field.passwordConfirmation") })),
    })
    .refine((data) => data.password === data.password_confirmation, {
      message: t("validation.passwordMismatch"),
      path: ["password_confirmation"],
    });
}

export type UpdatePasswordForm = z.infer<ReturnType<typeof updatePasswordSchema>>;
