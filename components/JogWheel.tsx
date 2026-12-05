"use client";

import React, { useRef, useState } from "react";

interface JogWheelProps {
  deckId: "A" | "B";
  accentColor: string;
  isPlaying: boolean;
  hasTrack: boolean;
  currentTime: number;
  duration: number;
  bpm: number;
  pitchPercent: number;
  loopActive: boolean;
  loopBeats: number;
  onScrub: (deltaSeconds: number) => void;
  onPitchBend: (multiplier: number) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00.0";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export function JogWheel({
  deckId,
  accentColor,
  isPlaying,
  hasTrack,
  currentTime,
  duration,
  bpm,
  pitchPercent,
  loopActive,
  loopBeats,
  onScrub,
  onPitchBend,
}: JogWheelProps) {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const [isTouching, setIsTouching] = useState(false);
  const lastAngleRef = useRef<number | null>(null);
  const bendTimeoutRef = useRef<number | null>(null);

  // 33.33 RPM = 200 degrees per second
  const rotationDeg = (currentTime * 200) % 360;
  const remaining = Math.max(0, duration - currentTime);

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasTrack) return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setIsTouching(true);
    lastAngleRef.current = getPointerAngle(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTouching || !hasTrack || lastAngleRef.current === null) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    let delta = angle - lastAngleRef.current;
    // Normalize angle wrap across -PI..PI
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastAngleRef.current = angle;

    if (isPlaying) {
      // Smooth pitch bend nudge while playing
      const bend = Math.max(0.75, Math.min(1.28, 1 + delta * 1.4));
      onPitchBend(bend);
      if (bendTimeoutRef.current) window.clearTimeout(bendTimeoutRef.current);
      bendTimeoutRef.current = window.setTimeout(() => {
        onPitchBend(1.0);
      }, 90);
    } else {
      // Precision vinyl scrub when paused
      const scrubSec = (delta / (Math.PI * 2)) * 1.8;
      onScrub(scrubSec);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTouching) return;
    setIsTouching(false);
    lastAngleRef.current = null;
    if (bendTimeoutRef.current) {
      window.clearTimeout(bendTimeoutRef.current);
      bendTimeoutRef.current = null;
    }
    onPitchBend(1.0);
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      ref={wheelRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      title={
        isPlaying
          ? "Arrastra el plato para Pitch Bend (ajustar tempo)"
          : "Arrastra el plato para hacer Scrub / buscar punto Cue"
      }
      className="relative flex items-center justify-center rounded-full select-none touch-none cursor-grab active:cursor-grabbing shrink-0"
      style={{ width: 158, height: 158 }}
    >
      {/* Outer glowing halo ring */}
      <div
        className="absolute inset-0 rounded-full transition-shadow duration-200"
        style={{
          background: "linear-gradient(145deg, #272b38 0%, #0d0f15 100%)",
          boxShadow: isTouching
            ? `0 0 18px ${accentColor}88, inset 0 1px 2px rgba(255,255,255,0.18)`
            : isPlaying
              ? `0 0 12px ${accentColor}44, inset 0 1px 2px rgba(255,255,255,0.12)`
              : "0 6px 18px rgba(0,0,0,0.85), inset 0 1px 2px rgba(255,255,255,0.08)",
          border: `2px solid ${isTouching ? accentColor : isPlaying ? `${accentColor}aa` : "#2a2f3d"}`,
        }}
      />

      {/* Spinning vinyl platter with grooves + position marker */}
      <div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: 140,
          height: 140,
          transform: `rotate(${rotationDeg}deg)`,
          background:
            "repeating-radial-gradient(circle at center, #13161f 0px, #13161f 2px, #1c202c 3px, #11131a 4px)",
          boxShadow: "inset 0 0 14px rgba(0,0,0,0.9)",
        }}
      >
        {/* Illuminated Cue/Play position wedge */}
        <div
          className="absolute top-1.5 w-1.5 h-5 rounded-full"
          style={{
            backgroundColor: isPlaying ? accentColor : "#94a3b8",
            boxShadow: isPlaying ? `0 0 8px ${accentColor}` : "none",
          }}
        />
        {/* Subtle vinyl specular shine */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none opacity-25"
          style={{
            background:
              "conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.3) 30deg, transparent 70deg, transparent 180deg, rgba(255,255,255,0.22) 210deg, transparent 250deg)",
          }}
        />
      </div>

      {/* Stationary Center OLED Jog Display (CDJ-3000 style) */}
      <div
        className="absolute rounded-full flex flex-col items-center justify-center border border-zinc-700/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.95)]"
        style={{
          width: 82,
          height: 82,
          background: "radial-gradient(circle at 50% 35%, #161a24 0%, #07080c 100%)",
        }}
      >
        <span
          className="text-[9px] font-bold tracking-widest uppercase"
          style={{ color: accentColor }}
        >
          DECK {deckId}
        </span>
        <span className="text-base font-mono font-bold text-white leading-tight tracking-tight">
          {hasTrack ? bpm.toFixed(1) : "---.-"}
        </span>
        <span className="text-[9px] font-mono text-zinc-400 leading-none">
          {hasTrack ? `-${formatTime(remaining)}` : "NO DISC"}
        </span>
        <div className="mt-1 flex items-center gap-1">
          {loopActive ? (
            <span className="px-1.5 py-[1px] rounded bg-emerald-500/20 border border-emerald-400/60 text-[8px] font-mono font-bold text-emerald-300">
              LOOP {loopBeats}
            </span>
          ) : (
            <span className="text-[8px] font-mono text-zinc-500">
              {pitchPercent >= 0 ? `+${pitchPercent.toFixed(1)}%` : `${pitchPercent.toFixed(1)}%`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
