"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PitchFieldProps {
  svgRef?: React.Ref<SVGSVGElement>;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
}

/** Label nama pemain di bidak — dengan animasi marquee untuk nama panjang. */
export function MarqueeName({ name }: { name: string }) {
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

/**
 * Lapangan sepakbola vertikal (viewBox 680×1000) — markup SVG yang sama
 * dipakai FootballPitch (formations) dan tactical board (workspace taktik).
 */
export function PitchField({ svgRef, onPointerDown }: PitchFieldProps) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 680 1000"
      className="h-full w-full"
      onPointerDown={onPointerDown}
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
  );
}
