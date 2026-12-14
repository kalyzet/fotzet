"use client";

import React from "react";
import { FormationPosition } from "@/lib/formations";
import { Player } from "@/lib/types/player";
import { PlayerAvatar } from "@/components/players/player-avatar";
import { cn } from "@/lib/utils";

interface FootballPitchProps {
  positions: FormationPosition[];
  squadPlayers: Player[];
  selectedPositionIndex?: number | null;
  onSelectPosition?: (index: number | null) => void;
  onUpdatePositionCoords?: (index: number, x: number, y: number) => void;
  onAssignPlayer?: (slotIndex: number, playerId: number) => void;
  onUnassignPlayer?: (slotIndex: number) => void;
  activeDragPlayerId?: number | null;
  onDragStateChange?: (playerId: number | null) => void;
  readOnly?: boolean;
}

/** Cari index slot yang berada di bawah titik (x, y). */
export function findSlotAtPoint(
  x: number,
  y: number,
  excludeIndex?: number | null
): number | null {
  if (typeof document === "undefined") return null;
  const nodes = document.querySelectorAll<HTMLElement>("[data-slot-index]");
  let found: number | null = null;
  let bestDist = Infinity;
  for (const node of nodes) {
    const idx = Number(node.dataset.slotIndex);
    if (!Number.isInteger(idx)) continue;
    if (excludeIndex !== undefined && excludeIndex !== null && idx === excludeIndex) continue;
    const r = node.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      const cx = (r.left + r.right) / 2;
      const cy = (r.top + r.bottom) / 2;
      const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < bestDist) {
        bestDist = d;
        found = idx;
      }
    }
  }
  return found;
}

function isOverSquadList(x: number, y: number): boolean {
  if (typeof document === "undefined") return false;
  const el = document.elementFromPoint(x, y);
  return !!el?.closest("[data-squad-list]");
}

function MarqueeName({ name }: { name: string }) {
  const long = name.length > 15;
  return (
    <div className="mt-0.5 max-w-[90px] overflow-hidden rounded bg-black/75 py-0.5 text-[10px] font-medium text-white shadow backdrop-blur-sm">
      <div
        className={cn(
          "flex w-max",
          long && "group-hover:animate-[marquee-left_6s_linear_infinite]"
        )}
        // Idle: tampilkan bagian tengah nama (rata tengah) — sama dengan keyframe 0%
        style={long ? { transform: "translateX(calc(-25% + 45px))" } : undefined}
      >
        <span className="whitespace-nowrap px-1.5">{name}</span>
        {long ? (
          <span className="whitespace-nowrap px-1.5" aria-hidden>
            {name}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function FootballPitch({
  positions,
  squadPlayers,
  selectedPositionIndex,
  onSelectPosition,
  onUpdatePositionCoords,
  onAssignPlayer,
  onUnassignPlayer,
  activeDragPlayerId = null,
  onDragStateChange,
  readOnly = false,
}: FootballPitchProps) {
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const movedRef = React.useRef(false);
  const startRef = React.useRef({ x: 0, y: 0 });
  const origRef = React.useRef({ x: 0, y: 0 });
  const pitchRef = React.useRef<SVGSVGElement>(null);

  const playerMap = React.useMemo(() => {
    const map = new Map<number, Player>();
    for (const p of squadPlayers) {
      map.set(p.id, p);
    }
    return map;
  }, [squadPlayers]);

  const handlePointerDown = (index: number, e: React.PointerEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    origRef.current = {
      x: positions[index]?.x ?? 50,
      y: positions[index]?.y ?? 50,
    };
    setDraggingIndex(index);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handleBackgroundPointerDown = () => {
    if (readOnly) return;
    onSelectPosition?.(null);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingIndex === null || readOnly || !pitchRef.current) return;
    if (!movedRef.current) {
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;
      if (dx * dx + dy * dy < 16) return;
      movedRef.current = true;
      const pid = positions[draggingIndex]?.player_id ?? null;
      if (pid != null) onDragStateChange?.(pid);
    }

    // Di atas panel squad: tahan koordinat sampai keputusan drop diambil
    if (isOverSquadList(e.clientX, e.clientY)) return;

    // Di atas bidak lain: tahan koordinat (akan tukar pemain saat dilepas)
    if (findSlotAtPoint(e.clientX, e.clientY, draggingIndex) !== null) return;

    const rect = pitchRef.current.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;

    // Convert to percentage 0 - 100
    const x = Math.max(5, Math.min(95, Math.round((xPx / rect.width) * 100 * 10) / 10));
    const y = Math.max(5, Math.min(95, Math.round((yPx / rect.height) * 100 * 10) / 10));

    onUpdatePositionCoords?.(draggingIndex, x, y);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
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

    if (wasClick) {
      // Klik tanpa geser: aktifkan / nonaktifkan (toggle) seleksi
      onSelectPosition?.(selectedPositionIndex === index ? null : index);
      return;
    }

    // Jatuh di panel list: kembalikan koordinat semula, kosongkan bidak
    if (isOverSquadList(e.clientX, e.clientY)) {
      onUpdatePositionCoords?.(index, origRef.current.x, origRef.current.y);
      if (onUnassignPlayer && positions[index]?.player_id != null) {
        onUnassignPlayer(index);
      }
      onSelectPosition?.(index);
      return;
    }

    // Jatuh di bidak lain: kembalikan koordinat bidak sumber, lalu tukar pemain
    const targetIdx = findSlotAtPoint(e.clientX, e.clientY, index);
    const playerId = positions[index]?.player_id ?? null;
    if (targetIdx !== null && playerId != null && onAssignPlayer) {
      onUpdatePositionCoords?.(index, origRef.current.x, origRef.current.y);
      onAssignPlayer(targetIdx, playerId);
      onSelectPosition?.(targetIdx);
      return;
    }

    onSelectPosition?.(index);
  };

  const handlePointerCancel = () => {
    setDraggingIndex(null);
    movedRef.current = false;
    onDragStateChange?.(null);
  };

  const showDropHint = !readOnly && activeDragPlayerId != null;

  return (
    <div
      className="relative aspect-[3/4] w-full max-w-md mx-auto overflow-hidden rounded-2xl bg-[#183D2B] shadow-elevated ring-1 ring-foreground/10 select-none"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <svg
        ref={pitchRef}
        viewBox="0 0 680 1000"
        className="h-full w-full"
        onPointerDown={handleBackgroundPointerDown}
      >
        {/* Pitch Background Stripes */}
        <rect width="680" height="1000" fill="#183D2B" />
        <g fill="#143324" opacity="0.3">
          <rect x="0" y="0" width="680" height="100" />
          <rect x="0" y="200" width="680" height="100" />
          <rect x="0" y="400" width="680" height="100" />
          <rect x="0" y="600" width="680" height="100" />
          <rect x="0" y="800" width="680" height="100" />
        </g>

        {/* Pitch Lines */}
        <g stroke="#8CB99A" strokeWidth="3" fill="none" opacity="0.85">
          {/* Outer Boundary */}
          <rect x="40" y="40" width="600" height="920" rx="4" />

          {/* Halfway Line */}
          <line x1="40" y1="500" x2="640" y2="500" />

          {/* Center Circle */}
          <circle cx="340" cy="500" r="91.5" />
          <circle cx="340" cy="500" r="3" fill="#8CB99A" />

          {/* Top Penalty Area (Goal at top y=40) */}
          <rect x="170" y="40" width="340" height="165" />
          {/* Top Goal Area */}
          <rect x="248" y="40" width="184" height="55" />
          {/* Top Penalty Spot */}
          <circle cx="340" cy="125" r="3" fill="#8CB99A" />
          {/* Top Penalty Arc */}
          <path d="M 285 205 A 91.5 91.5 0 0 0 395 205" />

          {/* Bottom Penalty Area (Goal at bottom y=960) */}
          <rect x="170" y="795" width="340" height="165" />
          {/* Bottom Goal Area */}
          <rect x="248" y="905" width="184" height="55" />
          {/* Bottom Penalty Spot */}
          <circle cx="340" cy="875" r="3" fill="#8CB99A" />
          {/* Bottom Penalty Arc */}
          <path d="M 285 795 A 91.5 91.5 0 0 1 395 795" />

          {/* Goals */}
          <rect x="295" y="10" width="90" height="30" rx="2" />
          <rect x="295" y="960" width="90" height="30" rx="2" />

          {/* Corner Arcs */}
          <path d="M 55 40 A 15 15 0 0 0 40 55" />
          <path d="M 625 40 A 15 15 0 0 0 640 55" />
          <path d="M 55 960 A 15 15 0 0 1 40 945" />
          <path d="M 625 960 A 15 15 0 0 1 640 945" />
        </g>
      </svg>

      {/* Position Markers Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {positions.map((pos, idx) => {
          const player = pos.player_id ? playerMap.get(pos.player_id) : null;
          const isSelected = selectedPositionIndex === idx;
          const isDragging = draggingIndex === idx;

          // Convert percentage (0-100) to CSS percentage
          const left = `${pos.x}%`;
          const top = `${pos.y}%`;

          return (
            <div
              key={pos.id ?? idx}
              data-slot-index={idx}
              style={{ left, top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-grab active:cursor-grabbing touch-none group"
              onPointerDown={(e) => handlePointerDown(idx, e)}
            >
              <div
                className={cn(
                  "flex flex-col items-center transition-transform duration-150 group-hover:scale-110",
                  isSelected ? "scale-110 z-20" : "z-10",
                  isDragging && "opacity-70"
                )}
              >
                {player ? (
                  <>
                    <PlayerAvatar
                      name={player.name}
                      photoPath={player.photo_path}
                      size="sm"
                      className={cn(
                        "h-9 w-9 shadow-lg transition-all",
                        showDropHint
                          ? "ring-2 ring-primary"
                          : isSelected
                          ? "ring-2 ring-amber-400 shadow-amber-500/60"
                          : "ring-2 ring-white/90"
                      )}
                    />
                    <div className="mt-0.5 rounded bg-black/70 px-1 text-[9px] font-bold leading-4 text-white shadow">
                      {player.jersey_number != null
                        ? `#${player.jersey_number}`
                        : pos.position_code}
                    </div>
                    <MarqueeName name={player.name} />
                  </>
                ) : (
                  <>
                    <div
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full shadow-lg font-bold text-xs transition-all",
                        showDropHint
                          ? "border border-dashed border-primary/70 bg-background/90 text-foreground ring-2 ring-primary"
                          : isSelected
                          ? "bg-amber-500 text-black ring-2 ring-white shadow-amber-500/50"
                          : "border border-dashed border-foreground/50 bg-background/90 text-foreground ring-2 ring-foreground/30"
                      )}
                    >
                      {pos.position_code}
                    </div>
                    <div className="mt-1 max-w-[80px] truncate rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white shadow backdrop-blur-sm">
                      {pos.position_code}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
