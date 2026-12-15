"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Copy, Goal, Plus, Shield, Trash2, Edit3 } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchClub, type Club } from "@/lib/clubs";
import { fetchTactics, createTactic, deleteTactic, duplicateTactic, type Tactic } from "@/lib/tactics";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";

type Status =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; club: Club; tactics: Tactic[] };

export function TacticsContent({ id }: { id: string }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTacticName, setNewTacticName] = useState("");
  const [newTacticCategory, setNewTacticCategory] = useState("Attacking");
  const [newTacticDesc, setNewTacticDesc] = useState("");

  const { confirm, dialog: confirmDialog } = useConfirm();

  const load = useCallback(() => {
    Promise.all([fetchClub(id), fetchTactics(id)])
      .then(([club, tactics]) => setStatus({ kind: "ready", club, tactics }))
      .catch(() => setStatus({ kind: "error" }));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTacticName.trim()) return;
    try {
      await createTactic(id, {
        name: newTacticName,
        category: newTacticCategory,
        description: newTacticDesc || null,
      });
      toast.success("Tactic berhasil dibuat");
      setShowCreateModal(false);
      setNewTacticName("");
      setNewTacticDesc("");
      load();
    } catch {
      toast.error("Gagal membuat tactic");
    }
  };

  const handleDelete = async (tacticId: number, name: string) => {
    const proceed = await confirm("Tindakan ini tidak dapat dibatalkan.", {
      title: `Hapus taktik "${name}"?`,
      confirmLabel: "Hapus",
      destructive: true,
    });
    if (!proceed) return;
    try {
      await deleteTactic(tacticId);
      toast.success("Tactic berhasil dihapus");
      load();
    } catch {
      toast.error("Gagal menghapus tactic");
    }
  };

  const handleDuplicate = async (tacticId: number) => {
    try {
      await duplicateTactic(tacticId);
      toast.success("Tactic berhasil digandakan");
      load();
    } catch {
      toast.error("Gagal menggandakan tactic");
    }
  };

  if (status.kind === "loading") {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status.kind === "error") {
    return (
      <EmptyState
        icon={Shield}
        title="Gagal memuat tactics"
        description="Terjadi kesalahan saat memuat data tactical workspace."
        action={
          <Button variant="outline" render={<Link href={`/clubs/${id}`} />}>
            Kembali ke Detail Club
          </Button>
        }
      />
    );
  }

  const { club, tactics } = status;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={`/clubs/${club.id}`} />}
        className="mb-5 -ml-2.5"
      >
        <ArrowLeft aria-hidden />
        Kembali ke {club.name}
      </Button>

      <PageHeader
        title="Tactical Workspace"
        description={`Rancang skenario pergerakan dan strategi taktik untuk ${club.name}`}
        actions={
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus aria-hidden />
            Buat Taktik Baru
          </Button>
        }
      />

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-card p-6 ring-1 ring-foreground/10 space-y-4">
            <h3 className="font-semibold text-lg">Buat Taktik Baru</h3>
            <div className="space-y-2">
              <Label htmlFor="tactic-name">Nama Taktik</Label>
              <Input
                id="tactic-name"
                value={newTacticName}
                onChange={(e) => setNewTacticName(e.target.value)}
                placeholder="mis. High Pressing & Counter"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tactic-category">Kategori</Label>
              <Input
                id="tactic-category"
                value={newTacticCategory}
                onChange={(e) => setNewTacticCategory(e.target.value)}
                placeholder="mis. Attacking, Defending, Set Piece"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tactic-desc">Deskripsi</Label>
              <Input
                id="tactic-desc"
                value={newTacticDesc}
                onChange={(e) => setNewTacticDesc(e.target.value)}
                placeholder="Catatan strategi..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </div>
      )}

      {tactics.length === 0 ? (
        <EmptyState
          icon={Goal}
          title="Belum ada rencana taktik"
          description="Buat rencana taktik pertama Anda untuk mulai menyusun skenario di Tactical Workspace."
          action={
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus aria-hidden />
              Buat Taktik Baru
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {tactics.map((t) => (
            <div
              key={t.id}
              className="group flex flex-col justify-between rounded-2xl bg-card p-6 ring-1 ring-foreground/10 transition-all hover:ring-foreground/20 space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-foreground text-lg">{t.name}</h3>
                  <Badge variant="outline">{t.category}</Badge>
                </div>
                {t.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                )}
                <p className="text-xs text-muted-foreground pt-1">
                  {t.scenarios.length} Skenario tersimpan
                </p>
              </div>

              <div className="pt-4 border-t border-foreground/5 flex items-center justify-between gap-2">
                <Button
                  variant="default"
                  size="sm"
                  render={<Link href={`/clubs/${club.id}/tactics/${t.id}/workspace`} />}
                >
                  <Edit3 className="h-4 w-4 mr-1.5" />
                  Buka Workspace
                </Button>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDuplicate(t.id)}
                    title="Gandakan"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(t.id, t.name)}
                    className="text-destructive hover:text-destructive"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
          </div>
        ))}
        </div>
      )}

      {confirmDialog}
    </>
  );
}
