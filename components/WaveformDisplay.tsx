"use client";

import React, { useEffect, useRef, useState } from "react";
import type { HotCue, WaveformData } from "@/lib/audio/types";

interface WaveformDisplayProps {
  waveform?: WaveformData;
  currentTime: number;
  duration: number;
  bpm: number;
  accentColor: string;
  cuePoint: number;
  hotCues: HotCue[];
  loopActive: boolean;
  loopStart: number;
  loopEnd: number;
  onSeek: (time: number) => void;
}

export function WaveformDisplay({
  waveform,
  currentTime,
  duration,
  bpm,
  accentColor,
  cuePoint,
  hotCues,
  loopActive,
  loopStart,
  loopEnd,
  onSeek,
}: WaveformDisplayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingOverviewRef = useRef(false);
  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setResizeTick((t) => t + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Draw zoomed scrolling RGB beatgrid waveform
  useEffect(() => {
    const canvas = zoomCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Recessed OLED background
    ctx.fillStyle = "#08090d";
    ctx.fillRect(0, 0, w, h);

    // Subtle center baseline
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    if (!waveform || duration <= 0) {
      ctx.fillStyle = "rgba(148,163,184,0.35)";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SIN PISTA CARGADA — ARRASTRA UN MP3/WAV O CARGA DESDE LIBRERIA", w / 2, h / 2 + 4);
      ctx.restore();
      return;
    }

    const windowSec = 6.5; // visible time window
    const startSec = currentTime - windowSec / 2;
    const endSec = currentTime + windowSec / 2;
    const pxPerSec = w / windowSec;

    // Active Loop region shading
    if (loopActive && loopEnd > loopStart) {
      const lx1 = (loopStart - startSec) * pxPerSec;
      const lx2 = (loopEnd - startSec) * pxPerSec;
      ctx.fillStyle = "rgba(0, 230, 118, 0.14)";
      ctx.fillRect(lx1, 0, lx2 - lx1, h);
      ctx.strokeStyle = "#00e676";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx1, 0);
      ctx.lineTo(lx1, h);
      ctx.moveTo(lx2, 0);
      ctx.lineTo(lx2, h);
      ctx.stroke();
    }

    // Beat grid lines
    const safeBpm = Math.max(60, Math.min(200, bpm || 124));
    const beatSec = 60 / safeBpm;
    const firstBeat = Math.max(0, Math.floor(startSec / beatSec));
    const lastBeat = Math.ceil(endSec / beatSec);
    for (let b = firstBeat; b <= lastBeat; b++) {
      const bt = b * beatSec;
      if (bt > duration) break;
      const x = (bt - startSec) * pxPerSec;
      const isDownbeat = b % 4 === 0;
      ctx.strokeStyle = isDownbeat
        ? "rgba(255, 255, 255, 0.22)"
        : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = isDownbeat ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      if (isDownbeat) {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.font = "9px monospace";
        ctx.fillText(`${Math.floor(b / 4) + 1}`, x + 3, 10);
      }
    }

    // Draw 3-band RGB waveform bars
    const barStep = 2;
    const midY = h / 2;
    const maxAmp = h * 0.44;
    const bins = waveform.length;

    for (let x = 0; x < w; x += barStep) {
      const t = startSec + x / pxPerSec;
      if (t < 0 || t > duration) continue;
      const binIdx = Math.min(bins - 1, Math.max(0, Math.floor((t / duration) * bins)));
      const peak = waveform.peaks[binIdx];
      const low = waveform.lows[binIdx];
      const mid = waveform.mids[binIdx];
      const high = waveform.highs[binIdx];

      // Pioneer RGB blend: Low = orange/red, Mid = cyan/green, High = bright ice blue
      const r = Math.min(255, Math.round(low * 255 + high * 90));
      const g = Math.min(255, Math.round(mid * 215 + high * 170 + low * 45));
      const b = Math.min(255, Math.round(high * 255 + mid * 210));

      const barH = Math.max(2, peak * maxAmp);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, midY - barH, barStep - 0.5, barH * 2);

      // Hot inner core for punchy bass kicks
      if (low > 0.55) {
        const coreH = barH * 0.48;
        ctx.fillStyle = "rgba(255, 110, 40, 0.72)";
        ctx.fillRect(x, midY - coreH, barStep - 0.5, coreH * 2);
      }
    }

    // Hot Cue flags
    for (const hc of hotCues) {
      if (hc.time === null) continue;
      const hx = (hc.time - startSec) * pxPerSec;
      if (hx < -10 || hx > w + 10) continue;
      ctx.strokeStyle = hc.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx, 0);
      ctx.lineTo(hx, h);
      ctx.stroke();

      ctx.fillStyle = hc.color;
      ctx.fillRect(hx, 0, 14, 12);
      ctx.fillStyle = "#000000";
      ctx.font = "bold 9px monospace";
      ctx.fillText(String(hc.index + 1), hx + 4, 9);
    }

    // Main Cue Point marker
    if (cuePoint >= startSec && cuePoint <= endSec) {
      const cx = (cuePoint - startSec) * pxPerSec;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();
    }

    // Center Playhead needle
    const centerX = w / 2;
    ctx.strokeStyle = "#ff2e55";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, h);
    ctx.stroke();

    // Playhead top triangle
    ctx.fillStyle = "#ff2e55";
    ctx.beginPath();
    ctx.moveTo(centerX - 5, 0);
    ctx.lineTo(centerX + 5, 0);
    ctx.lineTo(centerX, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [waveform, currentTime, duration, bpm, cuePoint, hotCues, loopActive, loopStart, loopEnd, resizeTick]);

  // Draw full-track overview waveform
  useEffect(() => {
    const canvas = overviewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "#0b0d14";
    ctx.fillRect(0, 0, w, h);

    // Subtle 25% / 50% / 75% volume level reference lines
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.25);
    ctx.lineTo(w, h * 0.25);
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w, h * 0.75);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!waveform || duration <= 0) {
      ctx.restore();
      return;
    }

    const bins = waveform.length;
    const progressX = (currentTime / duration) * w;

    for (let x = 0; x < w; x++) {
      const binIdx = Math.min(bins - 1, Math.floor((x / w) * bins));
      const peak = waveform.peaks[binIdx];
      const barH = Math.max(2, peak * (h * 0.92));
      const isPlayed = x <= progressX;
      ctx.fillStyle = isPlayed ? accentColor : "rgba(148, 163, 184, 0.48)";
      ctx.fillRect(x, h - barH, 1, barH);

      // Crisp crest highlight to make volume peaks stand out clearly
      ctx.fillStyle = isPlayed
        ? "rgba(255, 255, 255, 0.45)"
        : "rgba(226, 232, 240, 0.45)";
      ctx.fillRect(x, h - barH, 1, 2);
    }

    // Loop highlight on overview
    if (loopActive && loopEnd > loopStart) {
      const lx1 = (loopStart / duration) * w;
      const lx2 = (loopEnd / duration) * w;
      ctx.fillStyle = "rgba(0, 230, 118, 0.28)";
      ctx.fillRect(lx1, 0, Math.max(2, lx2 - lx1), h);
    }

    // Hot Cue markers on overview
    for (const hc of hotCues) {
      if (hc.time === null) continue;
      const hx = (hc.time / duration) * w;
      ctx.fillStyle = hc.color;
      ctx.fillRect(hx - 1.5, 0, 3, 10);
      ctx.fillStyle = `${hc.color}66`;
      ctx.fillRect(hx - 0.5, 10, 1, h - 10);
    }

    // Cue point marker
    const cueX = (cuePoint / duration) * w;
    ctx.fillStyle = "#facc15";
    ctx.fillRect(cueX - 1.5, h - 10, 3, 10);

    // Current position bar + top triangle
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(progressX - 1.25, 0, 2.5, h);
    ctx.beginPath();
    ctx.moveTo(progressX - 5, 0);
    ctx.lineTo(progressX + 5, 0);
    ctx.lineTo(progressX, 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [waveform, currentTime, duration, accentColor, cuePoint, hotCues, loopActive, loopStart, loopEnd, resizeTick]);

  const seekFromClientX = (clientX: number) => {
    const canvas = overviewCanvasRef.current;
    if (!canvas || duration <= 0) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 w-full select-none">
      {/* Zoomed Beatgrid Waveform */}
      <div className="relative w-full h-[68px] rounded-md overflow-hidden border border-zinc-800/90 shadow-inner bg-[#08090d]">
        <canvas ref={zoomCanvasRef} className="w-full h-full block" />
      </div>

      {/* Overview Seekbar Waveform */}
      <div
        className="relative w-full h-[112px] rounded-md overflow-hidden border border-zinc-800/90 cursor-pointer touch-none bg-[#0b0d14]"
        onPointerDown={(e) => {
          draggingOverviewRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          seekFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingOverviewRef.current) return;
          seekFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingOverviewRef.current = false;
          try {
            (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        title="Haz clic o arrastra para buscar en la pista"
      >
        <canvas ref={overviewCanvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
}
