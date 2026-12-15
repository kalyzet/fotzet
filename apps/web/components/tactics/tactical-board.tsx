"use client";

import React from "react";
import Image from "next/image";
import { Player } from "@/lib/types/player";
import { PlayerAvatar } from "@/components/players/player-avatar";
import { MarqueeName, PitchField } from "@/components/formations/pitch-field";
import { cn } from "@/lib/utils";
import type { TacticalDocumentJson } from "@/lib/tactics";

interface TacticalBoardProps {
  pieces: TacticalDocumentJson["players"];
  opponents: NonNullable<TacticalDocumentJson["opponents"]>;
  ball: TacticalDocumentJson["ball"];
  squadPlayers: Player[];
  activeDragPlayerId?: number | null;
  onDragStateChange?: (playerId: number | null) => void;
  onMovePiece?: (index: number, x: number, y: number) => void;
  onMoveOpponent?: (id: string, x: number, y: number) => void;
  onRemoveOpponent?: (id: string) => void;
  onMoveBall?: (x: number, y: number) => void;
  onReturnPiece?: (index: number) => void;
  /** Saat true, perpindahan posisi bidak/bola lompat instan tanpa animasi CSS (Reset / ganti skenario). */
  instant?: boolean;
  /** Mode read-only (presentasi) — seluruh interaksi pointer dimatikan, bidak tidak bisa digeser. */
  readOnly?: boolean;
  /** Kelas tambahan pada root board (ditimpa paling akhir — menimpa gaya dasar via tailwind-merge). */
  className?: string;
  children?: React.ReactNode;
}

function isOverSquadList(x: number, y: number): boolean {
  if (typeof document === "undefined") return false;
  return !!document.elementFromPoint(x, y)?.closest("[data-squad-list]");
}

/**
 * Tactical board vertikal (workspace taktik) — lapangan bersama PitchField
 * dengan sistem drag yang sama persis halaman formations:
 * - bidak pemain: pointer capture + threshold 16px, koordinat % (5–95),
 *   jatuh ke panel squad = kembalikan pemain ke list;
 * - bola: dapat digeser dengan sistem drag yang sama (tanpa swap);
 * - tidak ada tukar pemain antar bidak.
 */
export function TacticalBoard({
  pieces,
  opponents,
  ball,
  squadPlayers,
  activeDragPlayerId = null,
  onDragStateChange,
  onMovePiece,
  onMoveOpponent,
  onRemoveOpponent,
  onMoveBall,
  onReturnPiece,
  instant = false,
  readOnly = false,
  className,
  children,
}: TacticalBoardProps) {
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const [draggingOpponentId, setDraggingOpponentId] = React.useState<string | null>(null);
  const [draggingBall, setDraggingBall] = React.useState(false);
  const movedRef = React.useRef(false);
  const startRef = React.useRef({ x: 0, y: 0 });
  const pitchRef = React.useRef<SVGSVGElement>(null);

  const playerMap = React.useMemo(() => {
    const map = new Map<number, Player>();
    for (const p of squadPlayers) {
      map.set(p.id, p);
    }
    return map;
  }, [squadPlayers]);

  const toPercent = (e: React.PointerEvent): { x: number; y: number } | null => {
    if (!pitchRef.current) return null;
    const rect = pitchRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100 * 10) / 10));
    const y = Math.max(5, Math.min(95, Math.round(((e.clientY - rect.top) / rect.height) * 100 * 10) / 10));
    return { x, y };
  };

  const crossedThreshold = (e: React.PointerEvent): boolean => {
    if (movedRef.current) return true;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (dx * dx + dy * dy < 16) return false;
    movedRef.current = true;
    return true;
  };

  const isOutsidePitch = (x: number, y: number): boolean => {
    if (!pitchRef.current) return false;
    const rect = pitchRef.current.getBoundingClientRect();
    return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
  };

  const handlePiecePointerDown = (index: number, e: React.PointerEvent) => {
    e.stopPropagation();
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    setDraggingIndex(index);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handleOpponentPointerDown = (id: string, e: React.PointerEvent) => {
    e.stopPropagation();
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    setDraggingOpponentId(id);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handleBallPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    setDraggingBall(true);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pitchRef.current) return;

    if (draggingBall) {
      if (!crossedThreshold(e)) return;
      if (isOverSquadList(e.clientX, e.clientY)) return;
      const pt = toPercent(e);
      if (pt) onMoveBall?.(pt.x, pt.y);
      return;
    }

    if (draggingOpponentId !== null) {
      if (!crossedThreshold(e)) return;
      // Selalu clamp 5–95 — saat kursor keluar lapangan bidak menempel di tepi.
      const pt = toPercent(e);
      if (pt) onMoveOpponent?.(draggingOpponentId, pt.x, pt.y);
      return;
    }

    if (draggingIndex === null) return;
    if (!movedRef.current) {
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;
      if (dx * dx + dy * dy < 16) return;
      movedRef.current = true;
      const playerId = Number(pieces[draggingIndex]?.playerId);
      onDragStateChange?.(Number.isFinite(playerId) ? playerId : -1);
    }

    // Di atas panel squad: tahan koordinat sampai keputusan drop diambil
    if (isOverSquadList(e.clientX, e.clientY)) return;

    const pt = toPercent(e);
    if (pt) onMovePiece?.(draggingIndex, pt.x, pt.y);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingBall) {
      setDraggingBall(false);
      movedRef.current = false;
      try {
        (e.target as Element).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      return;
    }

    if (draggingOpponentId !== null) {
      const id = draggingOpponentId;
      const wasClick = !movedRef.current;
      setDraggingOpponentId(null);
      movedRef.current = false;
      try {
        (e.target as Element).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (wasClick) return;
      // Lepas kursor di luar lapangan = hapus bidak lawan
      if (isOutsidePitch(e.clientX, e.clientY)) onRemoveOpponent?.(id);
      return;
    }

    if (draggingIndex === null) return;
    const index = draggingIndex;
    const wasClick = !movedRef.current;
    setDraggingIndex(null);
    movedRef.current = false;
    onDragStateChange?.(null);
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (wasClick) return;

    // Jatuh di panel list: kembalikan pemain ke squad (bidak hilang)
    if (isOverSquadList(e.clientX, e.clientY)) {
      onReturnPiece?.(index);
    }
  };

  const handlePointerCancel = () => {
    setDraggingIndex(null);
    setDraggingOpponentId(null);
    setDraggingBall(false);
    movedRef.current = false;
    onDragStateChange?.(null);
  };

  const showDropHint = activeDragPlayerId != null;

  return (
    <div
      data-tactical-board
      className={cn(
        "relative aspect-[3/4] w-full max-w-lg mx-auto overflow-hidden rounded-2xl bg-[#183D2B] shadow-elevated select-none",
        showDropHint ? "ring-2 ring-primary" : "ring-1 ring-foreground/10",
        readOnly && "pointer-events-none",
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <PitchField svgRef={pitchRef} />

      {/* Bidak Pemain Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {pieces.map((piece, idx) => {
          const playerId = Number(piece.playerId);
          const player = Number.isFinite(playerId) ? playerMap.get(playerId) : undefined;
          const isDragging = draggingIndex === idx;

          return (
            <div
              key={Number.isFinite(playerId) ? playerId : `piece-${idx}`}
              data-piece-index={idx}
              style={{ left: `${piece.position.x}%`, top: `${piece.position.y}%` }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-grab active:cursor-grabbing touch-none group",
                instant || isDragging
                  ? "transition-none"
                  : "transition-[left,top] duration-900 ease-in-out"
              )}
              onPointerDown={(e) => handlePiecePointerDown(idx, e)}
            >
              <div
                className={cn(
                  "flex flex-col items-center transition-transform duration-150 group-hover:scale-110 z-10",
                  isDragging && "opacity-70"
                )}
              >
                {player ? (
                  <>
                    <PlayerAvatar
                      name={player.name}
                      photoPath={player.photo_path}
                      size="sm"
                      className="h-9 w-9 shadow-lg ring-2 ring-white/90 transition-all"
                    />
                    {player.jersey_number != null && (
                      <div className="mt-0.5 rounded bg-black/70 px-1 text-[9px] font-bold leading-4 text-white shadow">
                        #{player.jersey_number}
                      </div>
                    )}
                    <MarqueeName name={player.name} />
                  </>
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-foreground/50 bg-background/90 text-foreground shadow-lg ring-2 ring-foreground/30 text-xs font-bold">
                    ?
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bidak Lawan Layer — avatar default dengan bordir merah */}
      <div className="absolute inset-0 pointer-events-none">
        {opponents.map((opponent) => {
          const isDragging = draggingOpponentId === opponent.id;
          return (
            <div
              key={opponent.id}
              data-opponent-id={opponent.id}
              style={{ left: `${opponent.position.x}%`, top: `${opponent.position.y}%` }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-grab active:cursor-grabbing touch-none group",
                instant || isDragging
                  ? "transition-none"
                  : "transition-[left,top] duration-900 ease-in-out"
              )}
              onPointerDown={(e) => handleOpponentPointerDown(opponent.id, e)}
            >
              <div
                className={cn(
                  "flex flex-col items-center transition-transform duration-150 group-hover:scale-110 z-10",
                  isDragging && "opacity-70"
                )}
              >
                <PlayerAvatar
                  name="Lawan"
                  photoPath={null}
                  size="sm"
                  className="h-9 w-9 shadow-lg ring-2 ring-destructive transition-all"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Ball Marker — dapat digeser dengan sistem drag yang sama */}
      {ball.visible && (
        <div
          style={{ left: `${ball.position.x}%`, top: `${ball.position.y}%` }}
          onPointerDown={handleBallPointerDown}
          onDragStart={(e) => e.preventDefault()}
          className={cn(
            "pointer-events-auto absolute z-10 -translate-x-1/2 -translate-y-1/2 h-6 w-6 cursor-grab touch-none select-none overflow-hidden rounded-full shadow-lg ring-2 ring-black active:cursor-grabbing",
            instant || draggingBall
              ? "transition-none"
              : "transition-[left,top] duration-900 ease-in-out"
          )}
        >
          <Image
            src="/ball.jpg"
            alt=""
            width={24}
            height={24}
            draggable={false}
            className="h-full w-full scale-[1.75] object-cover"
          />
        </div>
      )}

      {/* Overlay children (header, pesan bantu, footer) */}
      {children}
    </div>
  );
}
