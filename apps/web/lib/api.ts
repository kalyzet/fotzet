import { getCurrentLocale } from "./i18n/locale";
import { translate } from "./i18n/translate";
import { id as idDict } from "./i18n/dictionaries/id";
import { en as enDict } from "./i18n/dictionaries/en";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

function defaultErrorMessage(status: number): string {
  const dict = getCurrentLocale() === "id" ? idDict : enDict;
  return status === 0
    ? translate(dict, "errors.network")
    : translate(dict, "errors.requestFailed", { status });
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? defaultErrorMessage(status));
  }

  fieldError(field: string): string | undefined {
    return this.body?.errors?.[field]?.[0];
  }
}

function readXsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Memastikan cookie XSRF-TOKEN tersedia (di-set oleh respons API). */
export async function warmCsrf(): Promise<void> {
  if (readXsrfToken()) return;
  try {
    await fetch(`${API_URL}/api/v1/auth/me`, {
      headers: { Accept: "application/json" },
      credentials: "include",
    });
  } catch {
    // biarkan; panggilan berikutnya akan menangani error-nya
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Accept-Language", getCurrentLocale());
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (method !== "GET" && method !== "HEAD") {
    const token = readXsrfToken();
    if (token) headers.set("X-XSRF-TOKEN", token);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers, credentials: "include" });
  } catch {
    throw new ApiError(0, null);
  }

  if (res.status === 204) return undefined as T;
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (body as ApiErrorBody) ?? null);
  return body as T;
}
