"use client";

import React, { useRef, useState } from "react";
import type { DeckState } from "@/lib/audio/types";
import { JogWheel } from "./JogWheel";
import { WaveformDisplay } from "./WaveformDisplay";
import { LoopIcon, PauseIcon, PlayIcon, UploadIcon } from "./Icons";

interface DeckPanelProps {
  deck: DeckState;
  onTogglePlay: () => void;
  onCueDown: () => void;
  onCueUp: () => void;
  onSync: () => void;
  onSeek: (time: number) => void;
  onScrub: (delta: number) => void;
  onPitchBend: (mult: number) => void;
  onPitchChange: (pitchPercent: number) => void;
  onPitchRangeToggle: () => void;
  onToggleLoop: (beats?: number) => void;
  onTriggerHotCue: (index: number) => void;
  onClearHotCue: (index: number) => void;
  onLoadFile: (file: File) => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const LOOP_OPTIONS = [0.5, 1, 2, 4, 8, 16];

export function DeckPanel({
  deck,
  onTogglePlay,
  onCueDown,
  onCueUp,
  onSync,
  onSeek,
  onScrub,
  onPitchBend,
  onPitchChange,
  onPitchRangeToggle,
  onToggleLoop,
  onTriggerHotCue,
  onClearHotCue,
  onLoadFile,
}: DeckPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const isDeckA = deck.id === "A";
  const accentColor = isDeckA ? "#00e5ff" : "#ff6b00";
  const hasTrack = deck.track !== null;

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name))) {
      onLoadFile(file);
    }
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`relative flex flex-col gap-2.5 p-3 rounded-xl border transition-colors bg-gradient-to-b from-[#151822] to-[#0e1017] shadow-[0_10px_30px_rgba(0,0,0,0.65)] ${
        isDragOver
          ? "border-cyan-400 ring-2 ring-cyan-400/40"
          : "border-zinc-800/90"
      }`}
    >
      {/* Top OLED Track Strip */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#08090e] border border-zinc-800/90 shadow-inner">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex items-center justify-center w-7 h-7 rounded-md font-mono font-black text-sm shrink-0 shadow-inner"
            style={{
              backgroundColor: `${accentColor}22`,
              color: accentColor,
              border: `1px solid ${accentColor}66`,
              boxShadow: deck.isPlaying ? `0 0 10px ${accentColor}44` : "none",
            }}
          >
            {deck.id}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs sm:text-sm font-bold text-zinc-100 truncate">
                {deck.isLoading
                  ? "Analizando audio..."
                  : deck.track
                    ? deck.track.title
                    : "Deck vacío"}
              </h2>
              {deck.track?.musicalKey && (
                <span className="px-1.5 py-[1px] rounded bg-zinc-800 border border-zinc-700 text-[9px] font-mono text-zinc-300 shrink-0">
                  {deck.track.musicalKey}
                </span>
              )}
            </div>
            <p className="text-[10px] text-zinc-400 truncate">
              {deck.track
                ? `${deck.track.artist} • ${deck.track.genre}`
                : "Arrastra MP3/WAV o carga desde la librería"}
            </p>
          </div>
        </div>

        {/* Timecode + BPM + Load Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="text-right hidden sm:block">
            <div className="font-mono text-xs font-bold text-zinc-100 leading-tight">
              {formatClock(deck.currentTime)}{" "}
              <span className="text-zinc-500">/ {formatClock(deck.duration)}</span>
            </div>
            <div className="font-mono text-[10px] leading-tight" style={{ color: accentColor }}>
              {hasTrack ? `${deck.bpm.toFixed(1)} BPM` : "--- BPM"}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onLoadFile(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700 text-[10px] font-semibold text-zinc-200 transition-colors cursor-pointer"
            title="Cargar pista MP3/WAV local en este Deck"
          >
            <UploadIcon size={12} />
            <span>CARGAR</span>
          </button>
        </div>
      </div>

      {/* Dual Waveforms */}
      <WaveformDisplay
        waveform={deck.track?.waveform}
        currentTime={deck.currentTime}
        duration={deck.duration}
        bpm={deck.bpm}
        accentColor={accentColor}
        cuePoint={deck.cuePoint}
        hotCues={deck.hotCues}
        loopActive={deck.loopActive}
        loopStart={deck.loopStart}
        loopEnd={deck.loopEnd}
        onSeek={onSeek}
      />

      {/* Middle Hardware Row: Transport + Jog Wheel + Pitch Fader */}
      <div
        className={`flex items-center justify-between gap-2.5 px-1 ${
          isDeckA ? "flex-row" : "flex-row-reverse"
        }`}
      >
        {/* Pitch Fader Strip */}
        <div className="flex flex-col items-center justify-between h-[164px] w-[54px] py-1.5 px-1 rounded-lg bg-[#0b0d13] border border-zinc-800/90 shrink-0">
          <button
            type="button"
            onClick={onPitchRangeToggle}
            className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[9px] font-mono font-bold text-zinc-300 border border-zinc-700 cursor-pointer"
            title="Cambiar rango de Pitch (±8% / ±16%)"
          >
            ±{deck.pitchRange}%
          </button>

          {/* Vertical Pitch Range Slider */}
          <div className="relative flex items-center justify-center h-[100px] w-full">
            <div className="absolute h-[88px] w-[3px] rounded-full bg-zinc-800" />
            <div className="absolute h-[1px] w-5 bg-zinc-500/70" />
            <input
              type="range"
              aria-label={`Pitch Deck ${deck.id}`}
              min={-deck.pitchRange}
              max={deck.pitchRange}
              step={0.1}
              value={deck.pitchPercent}
              onChange={(e) => onPitchChange(parseFloat(e.target.value))}
              onDoubleClick={() => onPitchChange(0)}
              className="dj-fader-vertical w-[92px] cursor-ns-resize"
              style={{
                transform: "rotate(90deg)",
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => onPitchChange(0)}
            className={`text-[9px] font-mono font-bold px-1 rounded cursor-pointer ${
              Math.abs(deck.pitchPercent) < 0.05
                ? "text-emerald-400"
                : "text-amber-300 hover:text-white"
            }`}
            title="Resetear Pitch a 0.0%"
          >
            {deck.pitchPercent >= 0 ? `+${deck.pitchPercent.toFixed(1)}` : deck.pitchPercent.toFixed(1)}
          </button>
        </div>

        {/* Center Spinning Jog Wheel */}
        <JogWheel
          deckId={deck.id}
          accentColor={accentColor}
          isPlaying={deck.isPlaying}
          hasTrack={hasTrack}
          currentTime={deck.currentTime}
          duration={deck.duration}
          bpm={deck.bpm}
          pitchPercent={deck.pitchPercent}
          loopActive={deck.loopActive}
          loopBeats={deck.loopBeats}
          onScrub={onScrub}
          onPitchBend={onPitchBend}
        />

        {/* Transport Buttons (SYNC / CUE / PLAY) */}
        <div className="flex flex-col items-center justify-between gap-2 w-[78px] shrink-0">
          {/* SYNC */}
          <button
            type="button"
            disabled={!hasTrack}
            onClick={onSync}
            className={`w-full py-1.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase border transition-all cursor-pointer disabled:opacity-40 ${
              deck.syncActive
                ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(0,229,255,0.4)]"
                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white"
            }`}
            title="Sincronizar BPM con el otro Deck"
          >
            SYNC
          </button>

          {/* CUE Button (CDJ Style) */}
          <button
            type="button"
            disabled={!hasTrack}
            onPointerDown={onCueDown}
            onPointerUp={onCueUp}
            onPointerLeave={onCueUp}
            className={`w-14 h-14 rounded-full flex flex-col items-center justify-center font-mono text-[11px] font-black tracking-wider border-2 transition-all select-none cursor-pointer disabled:opacity-40 ${
              deck.isCuePreviewing
                ? "bg-amber-500 text-black border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.8)] scale-95"
                : "bg-[#191d28] text-amber-400 border-amber-500/80 hover:border-amber-400 shadow-[0_4px_12px_rgba(0,0,0,0.7)]"
            }`}
            title="CUE: Pausa y vuelve al Cue, o mantén presionado en pausa para pre-escuchar"
          >
            CUE
          </button>

          {/* PLAY / PAUSE Button (CDJ Style) */}
          <button
            type="button"
            disabled={!hasTrack}
            onClick={onTogglePlay}
            className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer disabled:opacity-40 ${
              deck.isPlaying
                ? "bg-emerald-500 text-black border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.85)]"
                : "bg-[#191d28] text-emerald-400 border-emerald-500/80 hover:border-emerald-400 shadow-[0_4px_12px_rgba(0,0,0,0.7)]"
            }`}
            title={deck.isPlaying ? "Pausar Deck" : "Reproducir Deck"}
          >
            {deck.isPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} className="ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Auto-Loop Control Strip */}
      <div className="flex items-center gap-1 p-1.5 rounded-lg bg-[#0b0d13] border border-zinc-800/80">
        <button
          type="button"
          disabled={!hasTrack}
          onClick={() => onToggleLoop()}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all cursor-pointer disabled:opacity-40 ${
            deck.loopActive
              ? "bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.65)]"
              : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
          }`}
          title="Activar/Desactivar Auto Loop"
        >
          <LoopIcon size={11} />
          <span>LOOP</span>
        </button>

        <div className="flex-1 grid grid-cols-6 gap-1">
          {LOOP_OPTIONS.map((beats) => {
            const active = deck.loopActive && deck.loopBeats === beats;
            return (
              <button
                key={beats}
                type="button"
                disabled={!hasTrack}
                onClick={() => onToggleLoop(beats)}
                className={`py-1 rounded font-mono text-[10px] font-bold transition-all cursor-pointer disabled:opacity-40 ${
                  active
                    ? "bg-emerald-500/25 text-emerald-300 border border-emerald-400"
                    : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-600 hover:text-zinc-200"
                }`}
              >
                {beats === 0.5 ? "1/2" : beats}
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Hot Cue Performance Pads */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">
            HOT CUES (CLIC = FIJAR/SALTAR • CLIC DER. = BORRAR)
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {deck.hotCues.map((hc) => {
            const isSet = hc.time !== null;
            return (
              <button
                key={hc.index}
                type="button"
                disabled={!hasTrack}
                onClick={() => onTriggerHotCue(hc.index)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (isSet) onClearHotCue(hc.index);
                }}
                className="relative group h-8 rounded-md font-mono text-[10px] font-bold transition-all flex items-center justify-between px-2 cursor-pointer disabled:opacity-40 active:scale-95"
                style={{
                  backgroundColor: isSet ? `${hc.color}26` : "#12151e",
                  border: `1px solid ${isSet ? hc.color : "#262a37"}`,
                  color: isSet ? "#ffffff" : "#64748b",
                  boxShadow: isSet ? `0 0 8px ${hc.color}33, inset 0 1px 0 ${hc.color}55` : "none",
                }}
                title={
                  isSet
                    ? `Saltar al Hot Cue ${hc.index + 1} (${formatClock(hc.time!)}) — Clic derecho para borrar`
                    : `Fijar Hot Cue ${hc.index + 1} en la posición actual`
                }
              >
                <span className="flex items-center gap-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: isSet ? hc.color : "#334155" }}
                  />
                  <span>C{hc.index + 1}</span>
                </span>
                <span className="text-[9px] opacity-80">
                  {isSet ? formatClock(hc.time!) : "--:--"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
