"use client";

import React from "react";
import Image from "next/image";
import { UserPlus } from "lucide-react";
import { PlayerAvatar } from "@/components/players/player-avatar";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/language-context";
import { sortByPosition, type Player } from "@/lib/types/player";
import { findSlotAtPoint } from "./football-pitch";

interface SquadListPanelProps {
  players: Player[];
  assignedCount: number;
  activeDragPlayerId?: number | null;
  onDragStateChange?: (playerId: number | null) => void;
  onAssignPlayer?: (slotIndex: number, playerId: number) => void;
  /** Workspace taktik: drop pemain di area lapangan bebas (koordinat % 5–95). */
  onDropOnBoard?: (playerId: number, x: number, y: number) => void;
  /** Teks badge pengganti "{n}/11 BEST XI". */
  badgeLabel?: string;
  /** Teks petunjuk pengganti. */
  hint?: string;
  /** Workspace taktik: tambah satu bidak lawan ke lapangan (maks 11). */
  onAddOpponent?: () => void;
  /** Jumlah bidak lawan saat ini di lapangan. */
  opponentCount?: number;
  /** Workspace taktik: status bola di lapangan (untuk tombol toggle). */
  ballVisible?: boolean;
  /** Workspace taktik: nyalakan/sembunyikan bola. */
  onToggleBall?: () => void;
}

const MAX_OPPONENTS = 11;

export function SquadListPanel({
  players,
  assignedCount,
  activeDragPlayerId = null,
  onDragStateChange,
  onAssignPlayer,
  onDropOnBoard,
  badgeLabel,
  hint,
  onAddOpponent,
  opponentCount = 0,
  ballVisible = false,
  onToggleBall,
}: SquadListPanelProps) {
  const t = useT();
  const [ghost, setGhost] = React.useState<{
    player: Player;
    x: number;
    y: number;
  } | null>(null);
  const stateRef = React.useRef<{
    player: Player;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  const isSelfDragging = ghost !== null;
  const isDropZone = activeDragPlayerId != null && !isSelfDragging;
  const sortedPlayers = sortByPosition(players);

  const endDrag = () => {
    stateRef.current = null;
    setGhost(null);
    onDragStateChange?.(null);
  };

  const handleItemPointerDown = (player: Player, e: React.PointerEvent) => {
    stateRef.current = {
      player,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handleItemPointerMove = (e: React.PointerEvent) => {
    const st = stateRef.current;
    if (!st) return;
    if (!st.active) {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (dx * dx + dy * dy < 16) return;
      st.active = true;
      onDragStateChange?.(st.player.id);
    }
    setGhost({ player: st.player, x: e.clientX, y: e.clientY });
  };

  const handleItemPointerUp = (e: React.PointerEvent) => {
    const st = stateRef.current;
    if (!st) return;
    const wasDrag = st.active;
    const player = st.player;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    endDrag();
    if (wasDrag && onAssignPlayer) {
      const slotIdx = findSlotAtPoint(e.clientX, e.clientY);
      if (slotIdx !== null) onAssignPlayer(slotIdx, player.id);
    }
    if (wasDrag && onDropOnBoard) {
      const board = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("[data-tactical-board]");
      if (board) {
        const r = board.getBoundingClientRect();
        const x = Math.max(
          5,
          Math.min(95, Math.round(((e.clientX - r.left) / r.width) * 100 * 10) / 10)
        );
        const y = Math.max(
          5,
          Math.min(95, Math.round(((e.clientY - r.top) / r.height) * 100 * 10) / 10)
        );
        onDropOnBoard(player.id, x, y);
      }
    }
  };

  const handleItemPointerCancel = () => endDrag();

  return (
    <>
      <div
        data-squad-list
        className={`w-full shrink-0 rounded-xl bg-card p-4 transition-shadow xl:w-72 ${
          isDropZone
            ? "shadow-[0_0_0_3px_rgba(183,243,107,0.2)] ring-2 ring-primary"
            : "ring-1 ring-foreground/10"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">{t("squad.title")}</h3>
          <div className="flex items-center gap-1.5">
            {onToggleBall ? (
              <button
                type="button"
                onClick={onToggleBall}
                aria-pressed={ballVisible}
                title={ballVisible ? t("squad.hideBall") : t("squad.showBall")}
                className={`flex h-7 w-7 overflow-hidden rounded-full transition-all ${
                  ballVisible
                    ? "ring-2 ring-primary shadow-[0_0_10px_rgba(183,243,107,0.6)]"
                    : "opacity-40 grayscale ring-1 ring-foreground/15 hover:opacity-70"
                }`}
              >
                <Image
                  src="/ball.jpg"
                  alt=""
                  width={28}
                  height={28}
                  draggable={false}
                  className="h-full w-full scale-[1.75] object-cover"
                />
              </button>
            ) : null}
            {onAddOpponent ? (
              <Button
                variant="destructive"
                size="icon-sm"
                onClick={onAddOpponent}
                disabled={opponentCount >= MAX_OPPONENTS}
                title={
                  opponentCount >= MAX_OPPONENTS
                    ? t("squad.addOpponentMax")
                    : t("squad.addOpponent")
                }
                aria-label={t("squad.addOpponent")}
              >
                <UserPlus aria-hidden />
              </Button>
            ) : null}
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
              {badgeLabel ?? `${assignedCount}/11 BEST XI`}
            </span>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {hint ?? t("squad.defaultHint")}
        </p>

        {isDropZone ? (
          <p className="mt-2 rounded-lg bg-primary/10 px-2 py-1.5 text-center text-[11px] font-medium text-primary">
            {t("squad.dropHere")}
          </p>
        ) : null}

        <div className="mt-3 max-h-[560px] space-y-1.5 overflow-y-auto pr-1">
          {sortedPlayers.length === 0 ? (
            <p className="rounded-lg bg-surface px-3 py-4 text-center text-xs text-muted-foreground">
              {t("squad.allOnPitch")}
            </p>
          ) : (
            sortedPlayers.map((player) => (
              <div
                key={player.id}
                onPointerDown={(e) => handleItemPointerDown(player, e)}
                onPointerMove={handleItemPointerMove}
                onPointerUp={handleItemPointerUp}
                onPointerCancel={handleItemPointerCancel}
                className={`flex cursor-grab touch-none select-none items-center gap-2.5 rounded-lg bg-surface p-2 pr-3 text-left ring-1 ring-foreground/10 transition-colors hover:bg-accent/60 active:cursor-grabbing ${
                  ghost?.player.id === player.id ? "opacity-40" : ""
                }`}
              >
                <PlayerAvatar
                  name={player.name}
                  photoPath={player.photo_path}
                  size="sm"
                  className="h-8 w-8 ring-1 ring-foreground/10"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-tight">
                    {player.name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {player.jersey_number != null ? `#${player.jersey_number} · ` : ""}
                    {player.primary_position}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {ghost ? (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
          style={{ left: ghost.x, top: ghost.y }}
        >
          <div className="flex items-center gap-2 rounded-full bg-surface/95 py-1.5 pl-1.5 pr-3 shadow-elevated ring-1 ring-primary/60 backdrop-blur">
            <PlayerAvatar
              name={ghost.player.name}
              photoPath={ghost.player.photo_path}
              size="sm"
              className="h-7 w-7 ring-1 ring-foreground/10"
            />
            <span className="text-xs font-semibold text-foreground">
              {ghost.player.name}
            </span>
          </div>
        </div>
      ) : null}
    </>
  );
}
