"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Plus, Pencil, Save, Trash2, AlertCircle, Play, Pause, RotateCcw, Maximize2, X, ChevronLeft, ChevronRight, Rewind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { fetchClub, type Club } from "@/lib/clubs";
import { fetchTactic, createScenario, updateScenario, deleteScenario, fetchDocument, updateDocument, type Tactic, type Scenario, type TacticalDocumentJson, type TacticalStep } from "@/lib/tactics";
import { getClubPlayers } from "@/lib/api/players";
import type { Player } from "@/lib/types/player";
import { SquadListPanel } from "@/components/formations/squad-list-panel";
import { TacticalBoard } from "@/components/tactics/tactical-board";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useT } from "@/lib/i18n/language-context";
import { toast } from "sonner";

const MAX_STEPS = 10;
const STEP_INTERVAL_MS = 1500;

/** Langkah dianggap "terisi" bila punya minimal 1 bidak pemain atau lawan (bola tidak dihitung). */
function isStepOccupied(step: TacticalStep | undefined): boolean {
  if (!step) return false;
  return (step.players?.length ?? 0) > 0 || (step.opponents?.length ?? 0) > 0;
}

/** Dokumen lama tanpa `steps` dinormalisasi menjadi 1 langkah dari snapshot top-level. */
function normalizeDoc(d: TacticalDocumentJson): TacticalDocumentJson {
  if (d.steps && d.steps.length > 0) return d;
  return {
    ...d,
    steps: [{ players: d.players ?? [], opponents: d.opponents ?? [], ball: d.ball }],
  };
}

/**
 * Mirror langkah aktif ke field top-level `players`/`opponents`/`ball`
 * sebelum simpan/ekspor — konsumen lama (yang belum mengenal `steps`)
 * tetap melihat posisi bidak terkini.
 */
function withMirroredLive(d: TacticalDocumentJson, stepIndex: number): TacticalDocumentJson {
  const step = d.steps?.[stepIndex];
  if (!step) return d;
  return { ...d, players: step.players ?? [], opponents: step.opponents ?? [], ball: step.ball };
}

export function TacticalWorkspaceContent({ id, tacticId }: { id: string; tacticId: string }) {
  const t = useT();
  const [club, setClub] = useState<Club | null>(null);
  const [tactic, setTactic] = useState<Tactic | null>(null);
  const [squad, setSquad] = useState<Player[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<number | null>(null);
  const [doc, setDoc] = useState<TacticalDocumentJson | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newScenarioName, setNewScenarioName] = useState("");

  // Rename skenario (inline input di dalam tab)
  const [editingScenarioId, setEditingScenarioId] = useState<number | null>(null);
  const [editingScenarioName, setEditingScenarioName] = useState("");
  const editingScenarioIdRef = useRef<number | null>(null);

  // Animation playback & Langkah (keyframe) states
  const [isPlaying, setIsPlaying] = useState(false);
  /** Arah playback: 1 = maju, -1 = mundur (dipakai mode presentasi). */
  const [playDirection, setPlayDirection] = useState<1 | -1>(1);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  // Saat true, perpindahan posisi bidak LOMPAT INSTAN (tanpa animasi CSS) —
  // dipakai Reset dan ganti skenario.
  const [instantJump, setInstantJump] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);

  // Drag state antara panel squad dan tactical board
  const [activeDragPlayerId, setActiveDragPlayerId] = useState<number | null>(null);

  const { confirm, dialog: confirmDialog } = useConfirm();

  // Lompatan instan: render pertama pakai `transition-none`, baru aktifkan
  // transisi lagi setelah posisi baru ter-commit (tanpa animasi).
  const jumpInstantly = (index: number) => {
    setInstantJump(true);
    setCurrentStepIndex(index);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setInstantJump(false));
    });
  };

  const loadData = useCallback(() => {
    Promise.all([fetchClub(id), getClubPlayers(Number(id)), fetchTactic(tacticId)])
      .then(async ([clubData, squadData, tacticData]) => {
        setClub(clubData);
        setSquad(squadData);
        setTactic(tacticData);

        if (tacticData.scenarios.length > 0) {
          const firstScenario = tacticData.scenarios[0]!;
          setActiveScenarioId(firstScenario.id);
          const documentData = await fetchDocument(firstScenario.id);
          setDoc(normalizeDoc(documentData));
          setCurrentStepIndex(0);
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error(t("workspace.loadFailed"));
        setLoading(false);
      });
  }, [id, tacticId, setCurrentStepIndex, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Playback Langkah nyata (maju/mundur): menuju langkah terisi berikutnya sesuai
  // arah — langkah kosong tidak dibaca (dilewati), dan playback berhenti di ujung
  // arah tersebut.
  useEffect(() => {
    if (!isPlaying) return;
    const steps = doc?.steps ?? [];
    const occupiedIdx = steps
      .map((s, i) => (isStepOccupied(s) ? i : -1))
      .filter((i) => i >= 0);
    const next =
      playDirection === 1
        ? occupiedIdx.find((i) => i > currentStepIndex)
        : [...occupiedIdx].reverse().find((i) => i < currentStepIndex);
    if (next === undefined) {
      // Berhenti di ujung arah playback (via callback — bukan setState sinkron di effect).
      const stopTimer = setTimeout(() => setIsPlaying(false), 0);
      return () => clearTimeout(stopTimer);
    }
    // Langkah sekarang kosong → langsung lompat (tidak dibaca play).
    const delay = isStepOccupied(steps[currentStepIndex]) ? STEP_INTERVAL_MS : 0;
    const timer = setTimeout(() => setCurrentStepIndex(next), delay);
    return () => clearTimeout(timer);
  }, [isPlaying, playDirection, currentStepIndex, doc]);

  const handleSelectScenario = async (scenario: Scenario) => {
    if (scenario.id === activeScenarioId) return;
    if (isDirty) {
      const proceed = await confirm(t("workspace.unsavedMessage"), {
        title: t("workspace.unsavedTitle"),
        confirmLabel: t("workspace.switchNoSave"),
      });
      if (!proceed) return;
    }
    setActiveScenarioId(scenario.id);
    setIsPlaying(false);
    try {
      const documentData = await fetchDocument(scenario.id);
      setDoc(normalizeDoc(documentData));
      setIsDirty(false);
      // Posisi bidak tidak meluncur antar skenario — lompat instan ke Langkah 1.
      jumpInstantly(0);
    } catch {
      toast.error(t("workspace.loadDocFailed"));
    }
  };

  const handleAddScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName.trim()) return;
    try {
      const scenario = await createScenario(tacticId, newScenarioName);
      toast.success(t("workspace.scenarioCreated"));
      setNewScenarioName("");
      const updatedTactic = await fetchTactic(tacticId);
      setTactic(updatedTactic);
      handleSelectScenario(scenario);
    } catch {
      toast.error(t("workspace.scenarioCreateFailed"));
    }
  };

  const handleDeleteScenario = async (scenarioId: number) => {
    if (!tactic || tactic.scenarios.length <= 1) {
      toast.error(t("workspace.minOneScenario"));
      return;
    }
    const proceed = await confirm(t("tactics.deleteDesc"), {
      title: t("workspace.deleteScenarioTitle"),
      confirmLabel: t("common.delete"),
      destructive: true,
    });
    if (!proceed) return;
    try {
      await deleteScenario(scenarioId);
      toast.success(t("workspace.scenarioDeleted"));
      const updatedTactic = await fetchTactic(tacticId);
      setTactic(updatedTactic);
      if (activeScenarioId === scenarioId) {
        handleSelectScenario(updatedTactic.scenarios[0]!);
      }
    } catch {
      toast.error(t("workspace.scenarioDeleteFailed"));
    }
  };

  const startRenameScenario = (e: React.MouseEvent, scenario: Scenario) => {
    e.stopPropagation();
    editingScenarioIdRef.current = scenario.id;
    setEditingScenarioId(scenario.id);
    setEditingScenarioName(scenario.name);
  };

  const commitRenameScenario = async () => {
    const id = editingScenarioIdRef.current;
    if (id === null) return;
    editingScenarioIdRef.current = null;
    setEditingScenarioId(null);

    const name = editingScenarioName.trim();
    const original = tactic?.scenarios.find((s) => s.id === id)?.name ?? "";
    if (!name || name === original) return;

    try {
      await updateScenario(id, { name });
      setTactic((prev) =>
        prev
          ? { ...prev, scenarios: prev.scenarios.map((s) => (s.id === id ? { ...s, name } : s)) }
          : prev
      );
      toast.success(t("workspace.scenarioRenamed"));
    } catch {
      toast.error(t("workspace.scenarioRenameFailed"));
    }
  };

  const cancelRenameScenario = () => {
    editingScenarioIdRef.current = null;
    setEditingScenarioId(null);
  };

  const handleSave = async () => {
    if (!activeScenarioId || !doc) return;
    const payload = withMirroredLive(doc, currentStepIndex);
    try {
      await updateDocument(activeScenarioId, payload);
      setDoc(payload);
      toast.success(t("workspace.docSaved"));
      setIsDirty(false);
    } catch {
      toast.error(t("workspace.docSaveFailed"));
    }
  };

  const handleExportJson = () => {
    if (!doc) return;
    const exportDoc = withMirroredLive(doc, currentStepIndex);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportDoc, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${tactic?.name || 'tactic'}-${activeScenario?.name || 'tactics'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success(t("workspace.docExported"));
  };

  // Semua edit bidak pemain/lawan/bola ditulis ke Langkah (frame) yang
  // sedang aktif — langkah lain tidak tersentuh.
  const updateActiveStep = (updater: (step: TacticalStep) => TacticalStep) => {
    setDoc((d) =>
      d
        ? {
            ...d,
            steps: (d.steps ?? []).map((s, i) => (i === currentStepIndex ? updater(s) : s)),
          }
        : d
    );
    setIsDirty(true);
  };

  const handleToggleBall = () => {
    updateActiveStep((s) => ({
      ...s,
      ball: { ...s.ball, visible: !s.ball.visible },
    }));
  };

  const handleMovePiece = (index: number, x: number, y: number) => {
    updateActiveStep((s) => ({
      ...s,
      players: (s.players ?? []).map((p, i) =>
        i === index ? { ...p, position: { x, y } } : p
      ),
    }));
  };

  const handleMoveBall = (x: number, y: number) => {
    updateActiveStep((s) => ({ ...s, ball: { ...s.ball, position: { x, y } } }));
  };

  const handleDropPlayerToBoard = (playerId: number, x: number, y: number) => {
    updateActiveStep((s) => ({
      ...s,
      players: [
        ...(s.players ?? []),
        { playerId, slot: `board-${playerId}`, position: { x, y } },
      ],
    }));
  };

  const handleReturnPieceToSquad = (index: number) => {
    updateActiveStep((s) => ({
      ...s,
      players: (s.players ?? []).filter((_, i) => i !== index),
    }));
  };

  const handleAddOpponent = () => {
    updateActiveStep((s) => {
      const current = s.opponents ?? [];
      if (current.length >= 11) return s;
      const n = current.length;
      // Grid bertahap agar bidak lawan baru tidak menumpuk
      const newOpponent = {
        id: `opp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        position: { x: 30 + (n % 4) * 15, y: 35 + Math.floor(n / 4) * 20 },
      };
      return { ...s, opponents: [...current, newOpponent] };
    });
  };

  const handleMoveOpponent = (oppId: string, x: number, y: number) => {
    updateActiveStep((s) => ({
      ...s,
      opponents: (s.opponents ?? []).map((o) =>
        o.id === oppId ? { ...o, position: { x, y } } : o
      ),
    }));
  };

  const handleRemoveOpponent = (oppId: string) => {
    updateActiveStep((s) => ({
      ...s,
      opponents: (s.opponents ?? []).filter((o) => o.id !== oppId),
    }));
  };

  // ——— Navigasi Langkah (frame) ———

  /** Maju 1 langkah. Di langkah terakhir: clone langkah sekarang jadi Langkah baru. */
  const goNext = () => {
    const list = doc?.steps ?? [];
    if (list.length === 0 || currentStepIndex >= list.length) return;
    // Langkah kosong tidak bisa dilewati ke depan — harus diisi minimal 1 bidak.
    if (!isStepOccupied(list[currentStepIndex])) return;
    if (currentStepIndex >= list.length - 1) {
      if (list.length >= MAX_STEPS) return;
      const clone = structuredClone(list[currentStepIndex]!);
      setDoc((d) => (d ? { ...d, steps: [...(d.steps ?? []), clone] } : d));
      setIsDirty(true);
      setCurrentStepIndex(list.length);
      return;
    }
    setCurrentStepIndex((i) => i + 1);
  };

  /** Mundur 1 langkah (boleh dari langkah kosong). */
  const goPrev = () => {
    setCurrentStepIndex((i) => Math.max(0, i - 1));
  };

  /** Stop playback + lompat instan ke Langkah 1 (tanpa animasi). */
  const handleReset = () => {
    setIsPlaying(false);
    if (currentStepIndex === 0) return;
    jumpInstantly(0);
  };

  /**
   * Toggle playback pada arah tertentu: 1 = maju (toolbar utama & presentasi),
   * -1 = mundur (presentasi). Klik arah yang sama saat sedang main = jeda;
   * klik arah lain = ganti arah dan lanjut main.
   */
  const togglePlay = (direction: 1 | -1) => {
    if (isPlaying && playDirection === direction) {
      setIsPlaying(false);
      return;
    }
    setPlayDirection(direction);
    setIsPlaying(true);
  };

  const handleAddInstruction = (text: string) => {
    if (!doc || !text.trim()) return;
    setDoc({
      ...doc,
      instructions: [
        ...doc.instructions,
        { id: Math.random().toString(36).substring(2, 9), target: "General", text },
      ],
    });
    setIsDirty(true);
  };

  const handleRemoveInstruction = (index: number) => {
    if (!doc) return;
    setDoc({
      ...doc,
      instructions: doc.instructions.filter((_, i) => i !== index),
    });
    setIsDirty(true);
  };

  if (loading || !club || !tactic || !doc || activeScenarioId === null) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] rounded-2xl" />
      </div>
    );
  }

  const activeScenario = tactic.scenarios.find((s) => s.id === activeScenarioId);

  // ——— Sumber data Langkah aktif ———
  const steps = doc.steps ?? [];
  const safeIndex = Math.min(currentStepIndex, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIndex];
  const pieces = activeStep?.players ?? [];
  const opponents = activeStep?.opponents ?? [];
  const ball = activeStep?.ball ?? doc.ball;
  const placedPlayerIds = new Set(pieces.map((p) => Number(p.playerId)));
  const availablePlayers = squad.filter((p) => !placedPlayerIds.has(p.id));

  // Status navigasi & durasi playback
  const currentOccupied = isStepOccupied(activeStep);
  const isAtLastStep = safeIndex >= steps.length - 1;
  const canGoNext = currentOccupied && (!isAtLastStep || steps.length < MAX_STEPS);
  const occupiedCount = steps.filter((s) => isStepOccupied(s)).length;
  const playDurationSec = Math.max(0, (occupiedCount - 1) * (STEP_INTERVAL_MS / 1000));
  const nextStepTitle = !currentOccupied
    ? t("workspace.fillStepFirst")
    : isAtLastStep && steps.length >= MAX_STEPS
      ? t("workspace.maxSteps")
      : t("workspace.nextStep");

  /**
   * Geser manual 1 langkah (presentasi, read-only): bebas maju/mundur tanpa
   * aturan "langkah kosong" dan tanpa membuat langkah baru — playback berhenti.
   */
  const presentStep = (delta: 1 | -1) => {
    setIsPlaying(false);
    setCurrentStepIndex((i) => Math.min(steps.length - 1, Math.max(0, i + delta)));
  };

  return (
    <div className="space-y-6">
      {/* Fullscreen Presentation Mode — di-portal ke document.body agar
          `fixed inset-0` selalu menutup penuh viewport (tanpa ancestor yang
          bisa mengubah containing block), latar solid hitam, dan z di atas
          sidebar (z-200) sehingga sidebar ikut tersembunyi; lapangan & bidak
          memakai TacticalBoard yang sama, read-only, data Langkah aktif sinkron. */}
      {isPresentationMode &&
        createPortal(
          <div className="fixed inset-0 z-[300] flex flex-col bg-black p-6 text-white">
          {/* Header + kontrol playback */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-bold">{tactic.name} — {t("workspace.presentationMode")}</h2>
              <p className="text-sm text-white/70">
                {t("workspace.scenarioLabel")} {activeScenario?.name} • {t("workspace.stepOf", { i: safeIndex + 1, n: steps.length })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Slide manual per langkah (tanpa aturan langkah kosong, tanpa clone) */}
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 border-white/20 bg-white/10 text-white hover:bg-white/20"
                disabled={safeIndex === 0}
                onClick={() => presentStep(-1)}
                title={t("workspace.prevStep")}
                aria-label={t("workspace.prevStep")}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 border-white/20 bg-white/10 text-white hover:bg-white/20"
                disabled={isAtLastStep}
                onClick={() => presentStep(1)}
                title={t("workspace.nextStep")}
                aria-label={t("workspace.nextStep")}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              <div className="mx-1 h-5 w-px bg-white/20" />

              {/* Putar maju / jeda */}
              <Button
                variant={isPlaying && playDirection === 1 ? "default" : "outline"}
                className={isPlaying && playDirection === 1 ? "" : "border-white/20 bg-white/10 text-white hover:bg-white/20"}
                onClick={() => togglePlay(1)}
              >
                {isPlaying && playDirection === 1 ? (
                  <Pause className="mr-1.5 h-4 w-4" />
                ) : (
                  <Play className="mr-1.5 h-4 w-4" />
                )}
                {isPlaying && playDirection === 1 ? t("workspace.pause") : t("workspace.play")}
              </Button>

              {/* Putar mundur / jeda */}
              <Button
                variant={isPlaying && playDirection === -1 ? "default" : "outline"}
                className={isPlaying && playDirection === -1 ? "" : "border-white/20 bg-white/10 text-white hover:bg-white/20"}
                onClick={() => togglePlay(-1)}
              >
                {isPlaying && playDirection === -1 ? (
                  <Pause className="mr-1.5 h-4 w-4" />
                ) : (
                  <Rewind className="mr-1.5 h-4 w-4" />
                )}
                {isPlaying && playDirection === -1 ? t("workspace.pause") : t("workspace.rewind")}
              </Button>

              {/* Reset ke Langkah 1 (lompat instan) */}
              <Button
                variant="outline"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                onClick={handleReset}
                title={t("workspace.backToStep1")}
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Reset
              </Button>

              <div className="mx-1 h-5 w-px bg-white/20" />

              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={() => setIsPresentationMode(false)}
                title={t("workspace.closePresentation")}
                aria-label={t("workspace.closePresentation")}
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* Lapangan presentasi — identik tactics, read-only, sinkron Langkah
              aktif; board di-fit tinggi area (h-full) sehingga selalu penuh
              dengan jarak ke header, tanpa perlu scroll. */}
          <div className="flex min-h-0 flex-1 justify-center overflow-hidden pt-5">
            <TacticalBoard
              pieces={pieces}
              opponents={opponents}
              ball={ball}
              squadPlayers={squad}
              instant={instantJump}
              readOnly
              className="h-full w-auto max-w-full"
            />
          </div>

          {/* Instruksi untuk langkah aktif */}
          {doc.instructions.length > 0 && (
            <div className="border-t border-white/10 pt-4">
              <div className="mx-auto w-full max-w-lg rounded-xl bg-black/60 p-4 text-sm text-white/90">
                <p className="mb-1 font-semibold text-emerald-400">{t("workspace.instructionsLabel")}</p>
                <p>{doc.instructions[safeIndex % doc.instructions.length]?.text || doc.instructions[0]?.text}</p>
              </div>
            </div>
          )}
          </div>,
          document.body
        )}

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            render={<Link href={`/clubs/${club.id}/tactics`} />}
          >
            <ArrowLeft aria-hidden />
            {t("common.back")}
          </Button>
          <div className="h-4 w-px bg-foreground/10" />
          <div>
            <h1 className="font-bold text-foreground text-base">{tactic.name}</h1>
            <p className="text-xs text-muted-foreground">{club.name} • {tactic.category}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportJson}
          >
            Export JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPresentationMode(true)}
          >
            <Maximize2 aria-hidden className="mr-1.5 h-4 w-4" />
            {t("workspace.presentationMode")}
          </Button>
          {isDirty && (
            <span className="flex items-center gap-1.5 text-xs text-amber-500 font-medium">
              <AlertCircle className="h-4 w-4" />
              {t("workspace.unsavedTitle")}
            </span>
          )}
          <Button onClick={handleSave} disabled={!isDirty}>
            <Save aria-hidden className="mr-1.5 h-4 w-4" />
            {t("workspace.saveTactic")}
          </Button>
        </div>
      </div>

      {/* Main Workspace Layout: menu di kiri, lapangan di kanan */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Left Panel: Skenario, Instruksi Taktik, Pengaturan Skenario */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-4">
            <h2 className="font-semibold text-section">{t("workspace.scenarios")}</h2>
            <div className="flex flex-wrap gap-2">
              {tactic.scenarios.map((s) => {
                const isActive = s.id === activeScenarioId;
                const isEditing = editingScenarioId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleSelectScenario(s)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow"
                        : "bg-card text-foreground ring-1 ring-foreground/10 hover:bg-surface-hover"
                    }`}
                  >
                    {isEditing ? (
                      <input
                        value={editingScenarioName}
                        onChange={(e) => setEditingScenarioName(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            e.stopPropagation();
                            void commitRenameScenario();
                          } else if (e.key === "Escape") {
                            e.stopPropagation();
                            cancelRenameScenario();
                          }
                        }}
                        onBlur={() => void commitRenameScenario()}
                        onFocus={(e) => e.target.select()}
                        autoFocus
                        maxLength={50}
                        aria-label={t("workspace.scenarioNameAria")}
                        className="w-36 rounded-md bg-background px-2 py-0.5 text-sm font-medium text-foreground outline-none ring-1 ring-foreground/20"
                      />
                    ) : (
                      <span>{s.name}</span>
                    )}
                    {isActive && !isEditing && (
                      <>
                        <span
                          onClick={(e) => startRenameScenario(e, s)}
                          title={t("workspace.renameScenario")}
                          className="ml-1 inline-flex cursor-pointer items-center hover:opacity-70"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        {tactic.scenarios.length > 1 && (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteScenario(s.id);
                            }}
                            className="ml-1 text-xs hover:text-destructive"
                          >
                            ×
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleAddScenario} className="flex items-center gap-2">
              <Input
                value={newScenarioName}
                onChange={(e) => setNewScenarioName(e.target.value)}
                placeholder={t("workspace.newScenarioPlaceholder")}
                className="h-9 min-w-0 flex-1"
                maxLength={50}
              />
              <Button type="submit" variant="outline" size="sm" className="h-9 shrink-0">
                <Plus className="h-4 w-4 mr-1" />
                {t("workspace.addScenario")}
              </Button>
            </form>
          </section>

          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-4">
            <h2 className="font-semibold text-section">{t("workspace.instructions")}</h2>
            <div className="space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const input = target.elements.namedItem("instructionText") as HTMLInputElement;
                  if (input && input.value) {
                    handleAddInstruction(input.value);
                    input.value = "";
                  }
                }}
                className="flex gap-2"
              >
                <Input name="instructionText" placeholder={t("workspace.instructionPlaceholder")} required />
                <Button type="submit" size="sm">{t("common.add")}</Button>
              </form>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {doc.instructions.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">{t("workspace.noInstructions")}</p>
              ) : (
                doc.instructions.map((ins, idx) => (
                  <div key={ins.id} className="flex items-center justify-between rounded-xl bg-surface p-3 text-xs">
                    <div>
                      <Badge variant="outline" className="mr-2 text-[10px]">{ins.target}</Badge>
                      <span>{ins.text}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive hover:text-destructive"
                      onClick={() => handleRemoveInstruction(idx)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-4">
            <h2 className="font-semibold text-section">{t("workspace.scenarioSettings")}</h2>
            <div className="space-y-3 text-xs text-muted-foreground">
              <p>{t("workspace.activeScenario")} <strong className="text-foreground">{activeScenario?.name}</strong></p>
              <p>{t("workspace.totalScenarios")} <strong className="text-foreground">{tactic.scenarios.length}</strong></p>
              <p>{t("workspace.squadCount")} <strong className="text-foreground">{squad.length}</strong></p>
            </div>
          </section>
        </div>

        {/* Right: Tactical Board vertikal + Panel Squad + Animation Timeline Toolbar */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1 space-y-3">
              {/* Bar Langkah — navigasi frame tipis di atas lapangan */}
              <div className="mx-auto flex w-full max-w-lg items-center justify-between rounded-xl bg-card px-2 py-1.5 ring-1 ring-foreground/10">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  disabled={safeIndex === 0}
                  onClick={goPrev}
                  title={t("workspace.prevStep")}
                  aria-label={t("workspace.prevStep")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium">
                  {t("workspace.step")} {safeIndex + 1}{" "}
                  <span className="text-muted-foreground">/ {steps.length}</span>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  disabled={!canGoNext}
                  onClick={goNext}
                  title={nextStepTitle}
                  aria-label={t("workspace.nextStep")}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <TacticalBoard
                pieces={pieces}
                opponents={opponents}
                ball={ball}
                squadPlayers={squad}
                activeDragPlayerId={activeDragPlayerId}
                onDragStateChange={setActiveDragPlayerId}
                onMovePiece={handleMovePiece}
                onMoveOpponent={handleMoveOpponent}
                onRemoveOpponent={handleRemoveOpponent}
                onMoveBall={handleMoveBall}
                onReturnPiece={handleReturnPieceToSquad}
                instant={instantJump}
              />
            </div>

            <SquadListPanel
              players={availablePlayers}
              assignedCount={pieces.length}
              badgeLabel={t("workspace.onPitchBadge", { count: pieces.length })}
              hint={t("workspace.boardHint")}
              activeDragPlayerId={activeDragPlayerId}
              onDragStateChange={setActiveDragPlayerId}
              onDropOnBoard={handleDropPlayerToBoard}
              onAddOpponent={handleAddOpponent}
              opponentCount={opponents.length}
              ballVisible={doc.ball.visible}
              onToggleBall={handleToggleBall}
            />
          </div>

          {/* Animation Timeline Playback Toolbar */}
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <div className="flex items-center gap-2">
              <Button
                variant={isPlaying && playDirection === 1 ? "default" : "outline"}
                size="sm"
                onClick={() => togglePlay(1)}
              >
                {isPlaying && playDirection === 1 ? (
                  <Pause className="h-4 w-4 mr-1.5" />
                ) : (
                  <Play className="h-4 w-4 mr-1.5" />
                )}
                {isPlaying && playDirection === 1 ? t("workspace.pause") : t("workspace.play")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                title={t("workspace.backToStep1")}
              >
                <RotateCcw className="h-4 w-4 mr-1.5" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-3 flex-1 max-w-xs px-4">
              <span className="text-xs font-mono text-muted-foreground">{t("workspace.stepOf", { i: safeIndex + 1, n: steps.length })}</span>
              <input
                type="range"
                min="1"
                max={Math.max(1, steps.length)}
                value={safeIndex + 1}
                onChange={(e) => setCurrentStepIndex(Number(e.target.value) - 1)}
                className="w-full accent-primary cursor-pointer"
                aria-label={t("workspace.stepSliderAria")}
              />
            </div>

            <span className="text-xs text-muted-foreground">{t("workspace.duration", { sec: playDurationSec.toFixed(1) })}</span>
          </div>
        </div>
      </div>

      {confirmDialog}
    </div>
  );
}
