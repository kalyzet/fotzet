"use client";

import Link from "next/link";
import Image from "next/image";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus, Pencil, Save, Trash2, Shield, Move, Check, AlertCircle, Play, Pause, RotateCcw, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { fetchClub, type Club } from "@/lib/clubs";
import { fetchTactic, createScenario, updateScenario, deleteScenario, fetchDocument, updateDocument, type Tactic, type Scenario, type TacticalDocumentJson } from "@/lib/tactics";
import { getClubPlayers } from "@/lib/api/players";
import type { Player } from "@/lib/types/player";
import { SquadListPanel } from "@/components/formations/squad-list-panel";
import { TacticalBoard } from "@/components/tactics/tactical-board";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";

export function TacticalWorkspaceContent({ id, tacticId }: { id: string; tacticId: string }) {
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

  // Phase 7 Animation & Presentation states
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackStep, setPlaybackStep] = useState(0);
  const [isPresentationMode, setIsPresentationMode] = useState(false);

  // Drag state antara panel squad dan tactical board
  const [activeDragPlayerId, setActiveDragPlayerId] = useState<number | null>(null);

  const { confirm, dialog: confirmDialog } = useConfirm();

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
          setDoc(documentData);
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error("Gagal memuat tactical workspace");
        setLoading(false);
      });
  }, [id, tacticId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Animation playback timer simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setPlaybackStep((prev) => (prev >= 3 ? 0 : prev + 1));
      }, 1500);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleSelectScenario = async (scenario: Scenario) => {
    if (scenario.id === activeScenarioId) return;
    if (isDirty) {
      const proceed = await confirm(
        "Anda memiliki perubahan yang belum disimpan. Pindah skenario tanpa menyimpan?",
        { title: "Perubahan belum disimpan", confirmLabel: "Pindah tanpa simpan" }
      );
      if (!proceed) return;
    }
    setActiveScenarioId(scenario.id);
    setIsPlaying(false);
    setPlaybackStep(0);
    try {
      const documentData = await fetchDocument(scenario.id);
      setDoc(documentData);
      setIsDirty(false);
    } catch {
      toast.error("Gagal memuat dokumen skenario");
    }
  };

  const handleAddScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName.trim()) return;
    try {
      const scenario = await createScenario(tacticId, newScenarioName);
      toast.success("Skenario berhasil dibuat");
      setNewScenarioName("");
      const updatedTactic = await fetchTactic(tacticId);
      setTactic(updatedTactic);
      handleSelectScenario(scenario);
    } catch {
      toast.error("Gagal membuat skenario");
    }
  };

  const handleDeleteScenario = async (scenarioId: number) => {
    if (!tactic || tactic.scenarios.length <= 1) {
      toast.error("Taktik harus memiliki minimal 1 skenario");
      return;
    }
    const proceed = await confirm("Tindakan ini tidak dapat dibatalkan.", {
      title: "Hapus skenario ini?",
      confirmLabel: "Hapus",
      destructive: true,
    });
    if (!proceed) return;
    try {
      await deleteScenario(scenarioId);
      toast.success("Skenario dihapus");
      const updatedTactic = await fetchTactic(tacticId);
      setTactic(updatedTactic);
      if (activeScenarioId === scenarioId) {
        handleSelectScenario(updatedTactic.scenarios[0]!);
      }
    } catch {
      toast.error("Gagal menghapus skenario");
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
      setTactic((t) =>
        t ? { ...t, scenarios: t.scenarios.map((s) => (s.id === id ? { ...s, name } : s)) } : t
      );
      toast.success("Nama skenario diperbarui");
    } catch {
      toast.error("Gagal mengubah nama skenario");
    }
  };

  const cancelRenameScenario = () => {
    editingScenarioIdRef.current = null;
    setEditingScenarioId(null);
  };

  const handleSave = async () => {
    if (!activeScenarioId || !doc) return;
    try {
      await updateDocument(activeScenarioId, doc);
      toast.success("Dokumen taktik berhasil disimpan");
      setIsDirty(false);
    } catch {
      toast.error("Gagal menyimpan dokumen taktik");
    }
  };

  const handleExportJson = () => {
    if (!doc) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(doc, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${tactic?.name || 'tactic'}-${activeScenario?.name || 'tactics'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Dokumen taktik berhasil diekspor ke JSON");
  };

  const handleToggleBall = () => {
    if (!doc) return;
    setDoc({
      ...doc,
      ball: {
        ...doc.ball,
        visible: !doc.ball.visible,
      },
    });
    setIsDirty(true);
  };

  const handleMovePiece = (index: number, x: number, y: number) => {
    setDoc((d) =>
      d
        ? {
            ...d,
            players: (d.players ?? []).map((p, i) =>
              i === index ? { ...p, position: { x, y } } : p
            ),
          }
        : d
    );
    setIsDirty(true);
  };

  const handleMoveBall = (x: number, y: number) => {
    setDoc((d) => (d ? { ...d, ball: { ...d.ball, position: { x, y } } } : d));
    setIsDirty(true);
  };

  const handleDropPlayerToBoard = (playerId: number, x: number, y: number) => {
    setDoc((d) =>
      d
        ? {
            ...d,
            players: [
              ...(d.players ?? []),
              { playerId, slot: `board-${playerId}`, position: { x, y } },
            ],
          }
        : d
    );
    setIsDirty(true);
  };

  const handleReturnPieceToSquad = (index: number) => {
    setDoc((d) =>
      d ? { ...d, players: (d.players ?? []).filter((_, i) => i !== index) } : d
    );
    setIsDirty(true);
  };

  const handleAddOpponent = () => {
    if (opponents.length >= 11) return;
    const n = opponents.length;
    const newOpponent = {
      id: `opp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      // Grid bertahap agar bidak lawan baru tidak menumpuk
      position: { x: 30 + (n % 4) * 15, y: 35 + Math.floor(n / 4) * 20 },
    };
    setDoc((d) => {
      if (!d) return d;
      const current = d.opponents ?? [];
      if (current.length >= 11) return d;
      return { ...d, opponents: [...current, newOpponent] };
    });
    setIsDirty(true);
  };

  const handleMoveOpponent = (oppId: string, x: number, y: number) => {
    setDoc((d) =>
      d
        ? {
            ...d,
            opponents: (d.opponents ?? []).map((o) =>
              o.id === oppId ? { ...o, position: { x, y } } : o
            ),
          }
        : d
    );
    setIsDirty(true);
  };

  const handleRemoveOpponent = (oppId: string) => {
    setDoc((d) =>
      d
        ? { ...d, opponents: (d.opponents ?? []).filter((o) => o.id !== oppId) }
        : d
    );
    setIsDirty(true);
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

  const pieces = doc.players ?? [];
  const opponents = doc.opponents ?? [];
  const placedPlayerIds = new Set(pieces.map((p) => Number(p.playerId)));
  const availablePlayers = squad.filter((p) => !placedPlayerIds.has(p.id));

  return (
    <div className="space-y-6">
      {/* Fullscreen Presentation Mode Modal / Overlay */}
      {isPresentationMode && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-6 text-white">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl font-bold">{tactic.name} — Presentation Mode</h2>
              <p className="text-sm text-white/70">Skenario Aktif: {activeScenario?.name} (Langkah {playbackStep + 1}/4)</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                {isPlaying ? "Jeda" : "Putar Animasi"}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={() => setIsPresentationMode(false)}
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-8">
            <div className="relative aspect-[16/10] w-full max-w-5xl overflow-hidden rounded-3xl bg-[#183D2B] shadow-2xl ring-2 ring-white/20 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-white/90 text-sm">
                <span className="bg-black/50 px-3 py-1.5 rounded-lg backdrop-blur-md font-semibold">
                  {activeScenario?.name} • Fase {playbackStep + 1}
                </span>
                <span className="text-xs uppercase tracking-wider text-emerald-400 font-mono">Fotzet Presentation Live</span>
              </div>
              <div className="relative flex-1 flex items-center justify-center border border-[#8CB99A]/30 rounded-2xl my-4">
                <div className="text-center text-white/80 space-y-2">
                  <p className="text-2xl font-bold tracking-tight">Skenario Taktik Berjalan</p>
                  <p className="text-sm text-emerald-300">Simulasi pergerakan fase {playbackStep + 1} aktif</p>
                </div>
              </div>
              {doc.instructions.length > 0 && (
                <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl text-sm text-white/90">
                  <p className="font-semibold text-emerald-400 mb-1">Instruksi:</p>
                  <p>{doc.instructions[playbackStep % doc.instructions.length]?.text || doc.instructions[0]?.text}</p>
                </div>
              )}
            </div>
          </div>
        </div>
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
            Kembali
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
            Mode Presentasi
          </Button>
          {isDirty && (
            <span className="flex items-center gap-1.5 text-xs text-amber-500 font-medium">
              <AlertCircle className="h-4 w-4" />
              Perubahan belum disimpan
            </span>
          )}
          <Button onClick={handleSave} disabled={!isDirty}>
            <Save aria-hidden className="mr-1.5 h-4 w-4" />
            Simpan Taktik
          </Button>
        </div>
      </div>

      {/* Main Workspace Layout: menu di kiri, lapangan di kanan */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Left Panel: Skenario, Instruksi Taktik, Pengaturan Skenario */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-4">
            <h2 className="font-semibold text-section">Skenario</h2>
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
                        aria-label="Nama skenario"
                        className="w-36 rounded-md bg-background px-2 py-0.5 text-sm font-medium text-foreground outline-none ring-1 ring-foreground/20"
                      />
                    ) : (
                      <span>{s.name}</span>
                    )}
                    {isActive && !isEditing && (
                      <>
                        <span
                          onClick={(e) => startRenameScenario(e, s)}
                          title="Rename skenario"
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
                placeholder="Nama Skenario Baru..."
                className="h-9 min-w-0 flex-1"
                maxLength={50}
              />
              <Button type="submit" variant="outline" size="sm" className="h-9 shrink-0">
                <Plus className="h-4 w-4 mr-1" />
                Tambah Skenario
              </Button>
            </form>
          </section>

          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-4">
            <h2 className="font-semibold text-section">Instruksi Taktik</h2>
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
                <Input name="instructionText" placeholder="Tambah instruksi (mis. Pressing ketat)..." required />
                <Button type="submit" size="sm">Tambah</Button>
              </form>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {doc.instructions.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Belum ada instruksi taktik ditambahkan.</p>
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
            <h2 className="font-semibold text-section">Pengaturan Skenario</h2>
            <div className="space-y-3 text-xs text-muted-foreground">
              <p>Skenario aktif: <strong className="text-foreground">{activeScenario?.name}</strong></p>
              <p>Total skenario dalam taktik ini: <strong className="text-foreground">{tactic.scenarios.length}</strong></p>
              <p>Jumlah pemain skuad terhubung: <strong className="text-foreground">{squad.length}</strong></p>
            </div>
          </section>
        </div>

        {/* Right: Tactical Board vertikal + Panel Squad + Animation Timeline Toolbar */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1">
              <TacticalBoard
                pieces={pieces}
                opponents={opponents}
                ball={doc.ball}
                squadPlayers={squad}
                activeDragPlayerId={activeDragPlayerId}
                onDragStateChange={setActiveDragPlayerId}
                onMovePiece={handleMovePiece}
                onMoveOpponent={handleMoveOpponent}
                onRemoveOpponent={handleRemoveOpponent}
                onMoveBall={handleMoveBall}
                onReturnPiece={handleReturnPieceToSquad}
              >
                {/* Header overlay: skenario aktif + toggle bola */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3 text-white/85 text-xs font-medium">
                  <span className="bg-black/40 px-2.5 py-1 rounded-md backdrop-blur-sm">
                    Skenario: {activeScenario?.name} {isPlaying && `(Playing Step ${playbackStep + 1})`}
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleBall}
                    aria-pressed={doc.ball.visible}
                    title={doc.ball.visible ? "Sembunyikan bola" : "Tampilkan bola"}
                    className={`pointer-events-auto flex h-9 w-9 overflow-hidden rounded-full backdrop-blur-sm transition-all ${
                      doc.ball.visible
                        ? "ring-2 ring-primary shadow-[0_0_14px_rgba(183,243,107,0.6)]"
                        : "opacity-50 grayscale ring-1 ring-white/20 hover:opacity-80"
                    }`}
                  >
                    <Image
                      src="/ball.jpg"
                      alt=""
                      width={36}
                      height={36}
                      draggable={false}
                      className="h-full w-full scale-[1.75] object-cover"
                    />
                  </button>
                </div>
              </TacticalBoard>
            </div>

            <SquadListPanel
              players={availablePlayers}
              assignedCount={pieces.length}
              badgeLabel={`${pieces.length} di lapangan`}
              hint="Seret pemain ke lapangan untuk menempatkan bidak"
              activeDragPlayerId={activeDragPlayerId}
              onDragStateChange={setActiveDragPlayerId}
              onDropOnBoard={handleDropPlayerToBoard}
              onAddOpponent={handleAddOpponent}
              opponentCount={opponents.length}
            />
          </div>

          {/* Animation Timeline Playback Toolbar (Phase 7) */}
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <div className="flex items-center gap-2">
              <Button
                variant={isPlaying ? "default" : "outline"}
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="h-4 w-4 mr-1.5" /> : <Play className="h-4 w-4 mr-1.5" />}
                {isPlaying ? "Jeda" : "Putar"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsPlaying(false);
                  setPlaybackStep(0);
                }}
              >
                <RotateCcw className="h-4 w-4 mr-1.5" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-3 flex-1 max-w-xs px-4">
              <span className="text-xs font-mono text-muted-foreground">Langkah {playbackStep + 1}/4</span>
              <input
                type="range"
                min="0"
                max="3"
                value={playbackStep}
                onChange={(e) => setPlaybackStep(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <span className="text-xs text-muted-foreground">Durasi: 6.0s</span>
          </div>
        </div>
      </div>

      {confirmDialog}
    </div>
  );
}
