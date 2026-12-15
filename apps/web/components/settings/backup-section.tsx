"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  HardDriveDownload,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import {
  backupDownloadUrl,
  createBackup,
  deleteBackup,
  listBackups,
  restoreBackup,
  type BackupEntry,
} from "@/lib/backup";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(unixSeconds: number): string {
  if (!unixSeconds) return "-";
  return new Date(unixSeconds * 1000).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 403) {
    return "Keamanan sesi tidak cocok. Muat ulang halaman lalu coba lagi.";
  }
  if (error instanceof ApiError) return error.message;
  return "Terjadi kesalahan tak terduga. Coba lagi.";
}

export function BackupSection() {
  const [entries, setEntries] = useState<BackupEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [pendingName] = useState<string | null>(null);

  const [restoreTarget, setRestoreTarget] = useState<BackupEntry | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState("");
  const [restorePending, setRestorePending] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<BackupEntry | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  // Promise-chain (bukan async/await) agar setState hanya tercapai di dalam
  // callback — memenuhi react-hooks/set-state-in-effect untuk pemanggilan
  // `void refresh()` di effect.
  const refresh = useCallback(() => {
    return listBackups()
      .then((list) => setEntries(list))
      .catch((error) => {
        toast.error(errorMessage(error));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleCreate() {
    if (creating) return;
    setCreating(true);
    try {
      await createBackup();
      toast.success("Backup berhasil dibuat");
      await refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setCreating(false);
    }
  }

  async function handleRestore() {
    if (!restoreTarget || restorePending) return;
    setRestorePending(true);
    setRestoreError(null);
    try {
      const result = await restoreBackup(restoreTarget.name, restoreConfirm);
      setRestoreTarget(null);
      setRestoreConfirm("");
      toast.success(
        `Data dipulihkan dari ${result.restored_from}. Backup pra-restore tersimpan sebagai ${result.pre_restore_backup}. Muat ulang halaman.`,
      );
      await refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setRestoreError(error.fieldError("confirm") ?? "Nama file tidak cocok.");
      } else {
        setRestoreError(errorMessage(error));
      }
    } finally {
      setRestorePending(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deletePending) return;
    setDeletePending(true);
    try {
      await deleteBackup(deleteTarget.name);
      setDeleteTarget(null);
      toast.success("File backup dihapus");
      await refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-section font-semibold">Backup Data</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Simpan salinan seluruh data sebagai file SQL, unduh, atau pulihkan kembali.
          </p>
        </div>
        <Button onClick={handleCreate} disabled={creating}>
          <HardDriveDownload data-icon="inline-start" />
          {creating ? "Membuat…" : "Buat Backup Sekarang"}
        </Button>
      </div>

      <div className="mt-5">
        {loading ? (
          <p className="text-sm text-muted-foreground">Memuat daftar backup…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada backup. Buat backup pertama Anda sebelum mengubah data besar.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama File</TableHead>
                <TableHead className="w-28">Ukuran</TableHead>
                <TableHead className="w-44">Dibuat</TableHead>
                <TableHead className="w-56 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.name}>
                  <TableCell className="font-mono text-xs break-all">
                    {entry.name}
                  </TableCell>
                  <TableCell>{formatSize(entry.size)}</TableCell>
                  <TableCell>{formatDate(entry.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="xs"
                        render={
                          <a href={backupDownloadUrl(entry.name)} download />
                        }
                        disabled={pendingName === entry.name}
                      >
                        <Download data-icon="inline-start" />
                        Unduh
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => {
                          setRestoreTarget(entry);
                          setRestoreConfirm("");
                          setRestoreError(null);
                        }}
                        disabled={pendingName === entry.name}
                      >
                        <RotateCcw data-icon="inline-start" />
                        Restore
                      </Button>
                      <Button
                        variant="destructive"
                        size="xs"
                        onClick={() => setDeleteTarget(entry)}
                        disabled={pendingName === entry.name}
                      >
                        <Trash2 data-icon="inline-start" />
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <AlertDialog
        open={restoreTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRestoreTarget(null);
            setRestoreConfirm("");
            setRestoreError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pulihkan data dari backup?</AlertDialogTitle>
            <AlertDialogDescription>
              Seluruh data akan ditimpa dengan isi file{" "}
              <span className="font-mono">{restoreTarget?.name}</span>. Sebelum restore,
              backup otomatis baru dibuat sebagai jaring pengaman. Ketik nama file untuk
              mengaktifkan tombol restore.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-1.5 text-left">
            <Input
              value={restoreConfirm}
              onChange={(event) => setRestoreConfirm(event.target.value)}
              placeholder={restoreTarget?.name}
              aria-label="Konfirmasi nama file backup"
              autoComplete="off"
            />
            {restoreError && (
              <p role="alert" className="text-sm text-destructive">
                {restoreError}
              </p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={restorePending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(event) => {
                event.preventDefault();
                void handleRestore();
              }}
              disabled={restorePending || restoreConfirm !== restoreTarget?.name}
            >
              {restorePending ? "Memulihkan…" : "Restore Sekarang"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus file backup?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-mono">{deleteTarget?.name}</span> akan dihapus permanen
              dari penyimpanan server.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletePending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={deletePending}
            >
              {deletePending ? "Menghapus…" : "Hapus Backup"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
