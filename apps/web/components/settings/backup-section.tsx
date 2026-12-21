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
import { useT } from "@/lib/i18n/language-context";
import { dateTag } from "@/lib/i18n/dates";
import { getCurrentLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/translate";
import { id as idDict } from "@/lib/i18n/dictionaries/id";
import { en as enDict } from "@/lib/i18n/dictionaries/en";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(unixSeconds: number): string {
  if (!unixSeconds) return "-";
  return new Date(unixSeconds * 1000).toLocaleString(dateTag(), {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function errorMessage(error: unknown): string {
  const dict = getCurrentLocale() === "id" ? idDict : enDict;
  if (error instanceof ApiError && error.status === 403) {
    return translate(dict, "errors.csrf");
  }
  if (error instanceof ApiError) return error.message;
  return translate(dict, "errors.unexpected");
}

export function BackupSection() {
  const t = useT();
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
      toast.success(t("backup.createSuccess"));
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
        t("backup.restored", { from: result.restored_from, pre: result.pre_restore_backup }),
      );
      await refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setRestoreError(error.fieldError("confirm") ?? t("backup.confirmMismatch"));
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
      toast.success(t("backup.deleteSuccess"));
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
          <h2 className="text-section font-semibold">{t("backup.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("backup.description")}
          </p>
        </div>
        <Button onClick={handleCreate} disabled={creating}>
          <HardDriveDownload data-icon="inline-start" />
          {creating ? t("backup.creating") : t("backup.create")}
        </Button>
      </div>

      <div className="mt-5">
        {loading ? (
          <p className="text-sm text-muted-foreground">{t("backup.loading")}</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("backup.empty")}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("backup.fileName")}</TableHead>
                <TableHead className="w-28">{t("backup.size")}</TableHead>
                <TableHead className="w-44">{t("backup.date")}</TableHead>
                <TableHead className="w-56 text-right">{t("backup.actions")}</TableHead>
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
                        {t("backup.download")}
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
                        {t("backup.restore")}
                      </Button>
                      <Button
                        variant="destructive"
                        size="xs"
                        onClick={() => setDeleteTarget(entry)}
                        disabled={pendingName === entry.name}
                      >
                        <Trash2 data-icon="inline-start" />
                        {t("backup.delete")}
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
            <AlertDialogTitle>{t("backup.restoreTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("backup.restoreDescBefore")}{" "}
              <span className="font-mono">{restoreTarget?.name}</span>
              {t("backup.restoreDescAfter")}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-1.5 text-left">
            <Input
              value={restoreConfirm}
              onChange={(event) => setRestoreConfirm(event.target.value)}
              placeholder={restoreTarget?.name}
              aria-label={t("backup.confirmAria")}
              autoComplete="off"
            />
            {restoreError && (
              <p role="alert" className="text-sm text-destructive">
                {restoreError}
              </p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={restorePending}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(event) => {
                event.preventDefault();
                void handleRestore();
              }}
              disabled={restorePending || restoreConfirm !== restoreTarget?.name}
            >
              {restorePending ? t("backup.restoring") : t("backup.restoreNow")}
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
            <AlertDialogTitle>{t("backup.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-mono">{deleteTarget?.name}</span>{" "}
              {t("backup.deleteDescAfter")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletePending}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={deletePending}
            >
              {deletePending ? t("backup.deleting") : t("backup.deleteNow")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
