import { apiFetch, warmCsrf } from "./api";

export interface User {
  id: number;
  name: string;
  email: string;
  locale: string;
  created_at?: string;
  updated_at?: string;
}

export async function fetchMe(): Promise<User | null> {
  try {
    return await apiFetch<User>("/api/v1/auth/me");
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<User> {
  await warmCsrf();
  return apiFetch<User>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await apiFetch<void>("/api/v1/auth/logout", { method: "POST" });
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
