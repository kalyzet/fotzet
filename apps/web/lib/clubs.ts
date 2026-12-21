import { API_URL, apiFetch } from "./api";
import { dateTag } from "./i18n/dates";

export interface Club {
  id: number;
  user_id: number;
  name: string;
  slug: string;
  logo_path: string | null;
  category: string;
  country: string | null;
  description: string | null;
  founded_year: number | null;
  created_at: string;
  updated_at: string;
}

export interface ClubInput {
  name: string;
  category: string;
  country: string | null;
  description: string | null;
  founded_year: number | null;
  logo?: File | null;
}

export function logoUrl(logoPath: string | null): string | null {
  return logoPath ? `${API_URL}/storage/${logoPath}` : null;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(dateTag(), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function jsonPayload(input: ClubInput): string {
  return JSON.stringify({
    name: input.name,
    category: input.category,
    country: input.country || null,
    description: input.description || null,
    founded_year: input.founded_year,
  });
}

function formPayload(input: ClubInput): FormData {
  const form = new FormData();
  form.append("name", input.name);
  form.append("category", input.category);
  if (input.country) form.append("country", input.country);
  if (input.description) form.append("description", input.description);
  if (input.founded_year !== null) {
    form.append("founded_year", String(input.founded_year));
  }
  if (input.logo) form.append("logo", input.logo);
  return form;
}

export async function fetchClubs(): Promise<Club[]> {
  return apiFetch<Club[]>("/api/v1/clubs");
}

export async function fetchClub(id: string | number): Promise<Club> {
  return apiFetch<Club>(`/api/v1/clubs/${id}`);
}

export async function createClub(input: ClubInput): Promise<Club> {
  const hasLogo = Boolean(input.logo);
  return apiFetch<Club>("/api/v1/clubs", {
    method: "POST",
    body: hasLogo ? formPayload(input) : jsonPayload(input),
  });
}

export async function updateClub(id: string | number, input: ClubInput): Promise<Club> {
  const hasLogo = Boolean(input.logo);
  return apiFetch<Club>(`/api/v1/clubs/${id}`, {
    method: "PUT",
    body: hasLogo ? formPayload(input) : jsonPayload(input),
  });
}

export async function deleteClub(id: string | number): Promise<void> {
  await apiFetch<void>(`/api/v1/clubs/${id}`, { method: "DELETE" });
}
