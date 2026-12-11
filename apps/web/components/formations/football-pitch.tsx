"use client";

import React from "react";
import { FormationPosition } from "@/lib/formations";
import { Player } from "@/lib/types/player";

interface FootballPitchProps {
  positions: FormationPosition[];
  squadPlayers: Player[];
  selectedPositionIndex?: number | null;
  onSelectPosition?: (index: number) => void;
  onUpdatePositionCoords?: (index: number, x: number, y: number) => void;
  readOnly?: boolean;
}

export function FootballPitch({
  positions,
  squadPlayers,
  selectedPositionIndex,
  onSelectPosition,
  onUpdatePositionCoords,
  readOnly = false,
}: FootballPitchProps) {
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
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
    setDraggingIndex(index);
    onSelectPosition?.(index);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingIndex === null || readOnly || !pitchRef.current) return;
    const rect = pitchRef.current.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;

    // Convert to percentage 0 - 100
    const x = Math.max(5, Math.min(95, Math.round((xPx / rect.width) * 100 * 10) / 10));
    const y = Math.max(5, Math.min(95, Math.round((yPx / rect.height) * 100 * 10) / 10));

    onUpdatePositionCoords?.(draggingIndex, x, y);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingIndex !== null) {
      setDraggingIndex(null);
      try {
        (e.target as Element).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#183D2B] shadow-elevated ring-1 ring-foreground/10 select-none">
      <svg
        ref={pitchRef}
        viewBox="0 0 1050 680"
        className="h-full w-full"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Pitch Background Stripes */}
        <rect width="1050" height="680" fill="#183D2B" />
        <g fill="#143324" opacity="0.3">
          <rect x="0" y="0" width="105" height="680" />
          <rect x="210" y="0" width="105" height="680" />
          <rect x="420" y="0" width="105" height="680" />
          <rect x="630" y="0" width="105" height="680" />
          <rect x="840" y="0" width="105" height="680" />
        </g>

        {/* Pitch Lines */}
        <g stroke="#8CB99A" strokeWidth="3" fill="none" opacity="0.85">
          {/* Outer Boundary */}
          <rect x="50" y="40" width="950" height="600" rx="4" />

          {/* Halfway Line */}
          <line x1="525" y1="40" x2="525" y2="640" />

          {/* Center Circle */}
          <circle cx="525" cy="340" r="91.5" />
          <circle cx="525" cy="340" r="3" fill="#8CB99A" />

          {/* Left Penalty Area (Goal at left x=50) */}
          <rect x="50" y="170" width="165" height="340" />
          {/* Left Goal Area */}
          <rect x="50" y="248" width="55" height="184" />
          {/* Left Penalty Spot */}
          <circle cx="165" cy="340" r="3" fill="#8CB99A" />
          {/* Left Penalty Arc */}
          <path d="M 215 285 A 91.5 91.5 0 0 1 215 395" />

          {/* Right Penalty Area (Goal at right x=1000) */}
          <rect x="835" y="170" width="165" height="340" />
          {/* Right Goal Area */}
          <rect x="945" y="248" width="55" height="184" />
          {/* Right Penalty Spot */}
          <circle cx="885" cy="340" r="3" fill="#8CB99A" />
          {/* Right Penalty Arc */}
          <path d="M 835 285 A 91.5 91.5 0 0 0 835 395" />

          {/* Goals */}
          <rect x="20" y="295" width="30" height="90" rx="2" />
          <rect x="1000" y="295" width="30" height="90" rx="2" />

          {/* Corner Arcs */}
          <path d="M 50 55 A 15 15 0 0 1 65 40" />
          <path d="M 50 625 A 15 15 0 0 0 65 640" />
          <path d="M 1000 55 A 15 15 0 0 0 985 40" />
          <path d="M 1000 625 A 15 15 0 0 1 985 640" />
        </g>
      </svg>

      {/* Position Markers Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {positions.map((pos, idx) => {
          const player = pos.player_id ? playerMap.get(pos.player_id) : null;
          const isSelected = selectedPositionIndex === idx;

          // Convert percentage (0-100) to CSS percentage
          const left = `${pos.x}%`;
          const top = `${pos.y}%`;

          return (
            <div
              key={pos.id ?? idx}
              style={{ left, top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-grab active:cursor-grabbing group"
              onPointerDown={(e) => handlePointerDown(idx, e)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectPosition?.(idx);
              }}
            >
              <div
                className={`flex flex-col items-center transition-transform duration-150 group-hover:scale-110 ${
                  isSelected ? "scale-110 z-20" : "z-10"
                }`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg font-bold text-xs ring-2 transition-all ${
                    isSelected
                      ? "bg-amber-500 text-black ring-white shadow-amber-500/50"
                      : player
                      ? "bg-primary text-primary-foreground ring-white/90"
                      : "bg-background/90 text-foreground ring-foreground/30 border border-dashed border-foreground/50"
                  }`}
                >
                  {player ? player.jersey_number : pos.position_code}
                </div>
                <div className="mt-1 max-w-[90px] truncate rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white shadow backdrop-blur-sm">
                  {player ? player.name.split(" ").slice(-1)[0] : pos.position_code}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
