"use client";

import { cn } from "cn";

interface AmbientBackgroundProps {
  className?: string;
}

/**
 * Efek latar belakang ambient: lingkaran, persegi, dan segitiga
 * bercahaya putih & kehijauan dengan blur — dirender di belakang konten.
 */
export function AmbientBackground({ className }: AmbientBackgroundProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        className,
      )}
    >
      {/* Glow besar kehijauan — kiri atas */}
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#b7f36b]/8 blur-[120px] animate-[float-slow_18s_ease-in-out_infinite]" />

      {/* Glow besar putih — kanan bawah */}
      <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-white/5 blur-[140px] animate-[float-slow-rev_22s_ease-in-out_infinite]" />

      {/* Glow kehijauan — tengah */}
      <div className="absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#63d69a]/6 blur-[100px] animate-[float-slow_20s_ease-in-out_infinite_reverse]" />

      {/* Lingkaran kecil bercahaya */}
      <div className="absolute top-[15%] left-[20%] h-3 w-3 rounded-full bg-[#b7f36b]/40 blur-[2px] animate-[drift_12s_ease-in-out_infinite]" />
      <div className="absolute top-[70%] left-[10%] h-2 w-2 rounded-full bg-white/30 blur-[1px] animate-[drift_16s_ease-in-out_infinite_reverse]" />
      <div className="absolute top-[30%] right-[15%] h-4 w-4 rounded-full bg-[#63d69a]/30 blur-[3px] animate-[drift_14s_ease-in-out_infinite]" />
      <div className="absolute bottom-[20%] right-[30%] h-2.5 w-2.5 rounded-full bg-white/25 blur-[2px] animate-[drift_18s_ease-in-out_infinite_reverse]" />
      <div className="absolute top-[55%] left-[45%] h-2 w-2 rounded-full bg-[#b7f36b]/35 blur-[1px] animate-[drift_10s_ease-in-out_infinite]" />

      {/* Persegi berputar & bercahaya */}
      <div className="absolute top-[20%] right-[25%] h-6 w-6 rotate-45 rounded-sm border border-[#b7f36b]/20 bg-[#b7f36b]/5 blur-[1px] animate-[spin-slow_30s_linear_infinite,drift_15s_ease-in-out_infinite]" />
      <div className="absolute bottom-[30%] left-[25%] h-8 w-8 rotate-12 rounded-sm border border-white/10 bg-white/5 blur-[1px] animate-[spin-slow-rev_35s_linear_infinite,drift_20s_ease-in-out_infinite_reverse]" />
      <div className="absolute top-[60%] right-[10%] h-4 w-4 -rotate-45 rounded-sm border border-[#63d69a]/25 bg-[#63d69a]/5 animate-[spin-slow_25s_linear_infinite]" />

      {/* Segitiga bercahaya */}
      <div
        className="absolute top-[40%] left-[12%] h-0 w-0 animate-[drift_16s_ease-in-out_infinite_reverse]"
        style={{
          borderLeft: "8px solid transparent",
          borderRight: "8px solid transparent",
          borderBottom: "14px solid rgba(183,243,107,0.15)",
          filter: "blur(1px)",
        }}
      />
      <div
        className="absolute bottom-[15%] left-[55%] h-0 w-0 animate-[drift_20s_ease-in-out_infinite]"
        style={{
          borderLeft: "10px solid transparent",
          borderRight: "10px solid transparent",
          borderBottom: "18px solid rgba(255,255,255,0.08)",
          filter: "blur(1.5px)",
        }}
      />
      <div
        className="absolute top-[10%] left-[60%] h-0 w-0 animate-[drift_14s_ease-in-out_infinite_reverse]"
        style={{
          borderLeft: "6px solid transparent",
          borderRight: "6px solid transparent",
          borderBottom: "10px solid rgba(99,214,154,0.18)",
          filter: "blur(1px)",
        }}
      />
    </div>
  );
}
