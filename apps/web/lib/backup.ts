import { apiFetch, warmCsrf } from "./api";

export interface BackupEntry {
  name: string;
  size: number;
  created_at: number;
}

export interface RestoreResult {
  status: string;
  restored_from: string;
  pre_restore_backup: string;
}

export async function listBackups(): Promise<BackupEntry[]> {
  return apiFetch<BackupEntry[]>("/api/v1/backup");
}

export async function createBackup(): Promise<BackupEntry> {
  await warmCsrf();
  return apiFetch<BackupEntry>("/api/v1/backup", { method: "POST" });
}

export async function deleteBackup(name: string): Promise<void> {
  await warmCsrf();
  await apiFetch<void>(`/api/v1/backup/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
}

export async function restoreBackup(name: string, confirm: string): Promise<RestoreResult> {
  await warmCsrf();
  return apiFetch<RestoreResult>(
    `/api/v1/backup/${encodeURIComponent(name)}/restore`,
    {
      method: "POST",
      body: JSON.stringify({ confirm }),
    },
  );
}

export function backupDownloadUrl(name: string): string {
  return `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/v1/backup/${encodeURIComponent(name)}/download`;
}
