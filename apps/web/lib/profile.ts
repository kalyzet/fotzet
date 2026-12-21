import { apiFetch, warmCsrf } from "./api";
import type { User } from "./auth";
import type { Locale } from "./i18n/locale";

export async function updateProfile(data: {
  name: string;
  email: string;
}): Promise<User> {
  await warmCsrf();
  return apiFetch<User>("/api/v1/auth/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updatePassword(data: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<void> {
  await warmCsrf();
  await apiFetch<void>("/api/v1/auth/password", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updateLocale(locale: Locale): Promise<User> {
  await warmCsrf();
  return apiFetch<User>("/api/v1/auth/locale", {
    method: "PUT",
    body: JSON.stringify({ locale }),
  });
}
