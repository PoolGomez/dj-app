"use client";

import React, { useRef, useState } from "react";
import type {
  PadBankId,
  PadPlaybackStatus,
  PadTriggerMode,
  SamplerPad,
} from "@/lib/audio/types";
import {
  EditIcon,
  GripIcon,
  KeyboardIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  TrashIcon,
  UploadIcon,
} from "./Icons";
import { RotaryKnob } from "./RotaryKnob";
import { VuMeter } from "./VuMeter";

interface SoundboardProps {
  pads: SamplerPad[];
  activeBank: PadBankId;
  padStatuses: Record<string, PadPlaybackStatus>;
  keyboardEnabled: boolean;
  samplerVolume: number;
  samplerFilter: number;
  samplerLevel: number;
  expanded?: boolean;
  onBankChange: (bank: PadBankId) => void;
  onToggleKeyboard: () => void;
  onTriggerPad: (pad: SamplerPad) => void;
  onReleasePad: (pad: SamplerPad) => void;
  onTogglePausePad: (padId: string) => void;
  onStopPad: (padId: string) => void;
  onTogglePauseAll: () => void;
  onStopAll: () => void;
  onReorderPads: (bank: PadBankId, fromPadId: string, toPadId: string) => void;
  onSamplerVolumeChange: (val: number) => void;
  onSamplerFilterChange: (val: number) => void;
  onUploadPadAudio: (padId: string, file: File) => void;
  onUpdatePadMeta: (
    padId: string,
    updates: Partial<Pick<SamplerPad, "label" | "sublabel" | "color" | "mode" | "volume">>
  ) => void;
  onResetPad: (padId: string) => void;
}

const BANK_TABS: { id: PadBankId; name: string; desc: string }[] = [
  { id: "A", name: "BANK A", desc: "DJ FX & Drops" },
  { id: "B", name: "BANK B", desc: "Drums & Loops" },
  { id: "C", name: "BANK C", desc: "Mis Audios 1" },
  { id: "D", name: "BANK D", desc: "Mis Audios 2" },
];

const COLOR_SWATCHES = [
  "#ff2e55",
  "#ff6b00",
  "#facc15",
  "#10b981",
  "#00e5ff",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
];

const MODE_LABELS: Record<PadTriggerMode, string> = {
  oneshot: "SHOT",
  gate: "GATE",
  loop: "LOOP",
};

const PAD_DRAG_MIME = "application/x-nexus-pad-id";

export function Soundboard({
  pads,
  activeBank,
  padStatuses,
  keyboardEnabled,
  samplerVolume,
  samplerFilter,
  samplerLevel,
  expanded = false,
  onBankChange,
  onToggleKeyboard,
  onTriggerPad,
  onReleasePad,
  onTogglePausePad,
  onStopPad,
  onTogglePauseAll,
  onStopAll,
  onReorderPads,
  onSamplerVolumeChange,
  onSamplerFilterChange,
  onUploadPadAudio,
  onUpdatePadMeta,
  onResetPad,
}: SoundboardProps) {
  const [dragOverPadId, setDragOverPadId] = useState<string | null>(null);
  const [draggingPadId, setDraggingPadId] = useState<string | null>(null);
  const [reorderMode, setReorderMode] = useState(false);
  const [editingPadId, setEditingPadId] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetPadIdRef = useRef<string | null>(null);

  const bankPads = pads
    .filter((p) => p.bank === activeBank)
    .sort((a, b) => a.slotIndex - b.slotIndex);

  const editingPad = editingPadId ? pads.find((p) => p.id === editingPadId) ?? null : null;

  const statusValues = Object.values(padStatuses);
  const playingCount = statusValues.filter((s) => s.isPlaying).length;
  const pausedCount = statusValues.filter((s) => s.isPaused).length;
  const totalActiveCount = playingCount + pausedCount;
  const hasOnlyPaused = playingCount === 0 && pausedCount > 0;

  const openFilePickerForPad = (padId: string) => {
    uploadTargetPadIdRef.current = padId;
    uploadInputRef.current?.click();
  };

  return (
    <section className="flex flex-col gap-3 p-3.5 rounded-xl border border-zinc-800/90 bg-gradient-to-b from-[#151824] to-[#0c0e15] shadow-[0_12px_32px_rgba(0,0,0,0.7)]">
      {/* Hidden shared file input for per-pad upload */}
      <input
        ref={uploadInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          const targetId = uploadTargetPadIdRef.current;
          if (file && targetId) {
            onUploadPadAudio(targetId, file);
          }
          e.target.value = "";
        }}
      />

      {/* Top Soundboard Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-zinc-800/90">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 pr-2 border-r border-zinc-800 min-w-[210px]">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                reorderMode
                  ? "bg-cyan-400 shadow-[0_0_8px_#22d3ee]"
                  : "bg-fuchsia-500 shadow-[0_0_8px_#d946ef]"
              }`}
            />
            <div className="min-w-0">
              <h2 className="text-xs font-black tracking-widest uppercase text-white leading-none">
                BOTONERA PRO / SAMPLER
              </h2>
              <p
                className={`text-[10px] mt-0.5 leading-none truncate ${
                  reorderMode ? "text-cyan-300 font-semibold" : "text-zinc-400"
                }`}
              >
                {reorderMode
                  ? "Arrastra un botón sobre otro para reordenar"
                  : "64 Pads • Arrastra MP3/WAV o reordena botones"}
              </p>
            </div>
          </div>

          {/* 4 Bank Switcher Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090b10] border border-zinc-800 shrink-0">
            {BANK_TABS.map((b) => {
              const isActive = b.id === activeBank;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onBankChange(b.id)}
                  className={`px-2.5 py-1 rounded-md text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-fuchsia-500/20 border border-fuchsia-400/70 text-white shadow-[0_0_12px_rgba(217,70,239,0.3)]"
                      : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
                  }`}
                >
                  <div className="text-[10px] font-mono font-black leading-none">{b.name}</div>
                  <div className="text-[8.5px] text-zinc-400 leading-tight mt-0.5 hidden sm:block">
                    {b.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls: Fixed widths so active counters never wrap or shift the grid */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleKeyboard}
            className={`w-[106px] flex items-center justify-center gap-1.5 py-2 rounded-lg border text-[10px] font-mono font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              keyboardEnabled
                ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(0,229,255,0.35)]"
                : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white"
            }`}
            title="Activar/Desactivar disparo con teclado (teclas 1-4, Q-R, A-F, Z-V)"
          >
            <KeyboardIcon size={14} />
            <span>TECLADO {keyboardEnabled ? "ON" : "OFF"}</span>
          </button>

          {/* Toggle Reorder by Drag Mode */}
          <button
            type="button"
            onClick={() => {
              setReorderMode((v) => !v);
              setDraggingPadId(null);
              setDragOverPadId(null);
            }}
            className={`w-[116px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 font-mono text-xs font-black tracking-wider whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              reorderMode
                ? "bg-cyan-400 hover:bg-cyan-300 border-cyan-200 text-black shadow-[0_0_16px_rgba(0,229,255,0.65)]"
                : "bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200"
            }`}
            title="Activar modo para ordenar los botones arrastrándolos con el mouse"
          >
            <GripIcon size={16} />
            <span>{reorderMode ? "LISTO ✓" : "ORDENAR"}</span>
          </button>

          <div className="hidden 2xl:flex flex-col gap-1 w-20 shrink-0">
            <span className="text-[8px] font-mono uppercase text-zinc-500 tracking-wider">
              SAMPLER OUT
            </span>
            <VuMeter level={samplerLevel} segments={10} orientation="horizontal" />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <RotaryKnob
              label="FILTER"
              value={samplerFilter}
              min={-1}
              max={1}
              defaultValue={0}
              bipolar
              onChange={onSamplerFilterChange}
              accentColor="#d946ef"
              size={34}
              valueFormatter={(v) =>
                Math.abs(v) < 0.04 ? "OFF" : v < 0 ? "LPF" : "HPF"
              }
            />
            <RotaryKnob
              label="LEVEL"
              value={samplerVolume}
              min={0}
              max={1.3}
              defaultValue={0.95}
              onChange={onSamplerVolumeChange}
              accentColor="#10b981"
              size={34}
              valueFormatter={(v) => `${Math.round(v * 100)}%`}
            />
          </div>

          {/* Enlarged Hardware PAUSE / RESUME ALL & STOP ALL Transport Buttons (Fixed Widths) */}
          <div className="flex items-center gap-2 pl-2 border-l border-zinc-800 shrink-0">
            <button
              type="button"
              disabled={totalActiveCount === 0}
              onClick={onTogglePauseAll}
              className={`w-[152px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-black tracking-wider whitespace-nowrap tabular-nums transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 ${
                hasOnlyPaused
                  ? "bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-black shadow-[0_0_18px_rgba(16,185,129,0.75)]"
                  : playingCount > 0
                    ? "bg-amber-500 hover:bg-amber-400 border-amber-200 text-black shadow-[0_0_18px_rgba(245,158,11,0.75)]"
                    : "bg-zinc-900 border-zinc-700 text-zinc-300"
              }`}
              title={
                hasOnlyPaused
                  ? "Reanudar todos los audios pausados de la botonera"
                  : "Pausar todos los audios en reproducción de la botonera"
              }
            >
              {hasOnlyPaused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
              <span>
                {hasOnlyPaused
                  ? `REANUDAR (${pausedCount})`
                  : `PAUSA${playingCount > 0 ? ` (${playingCount})` : ""}`}
              </span>
            </button>

            <button
              type="button"
              onClick={onStopAll}
              className={`w-[122px] flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-black tracking-wider whitespace-nowrap tabular-nums transition-colors cursor-pointer shrink-0 ${
                totalActiveCount > 0
                  ? "bg-red-600 hover:bg-red-500 border-red-300 text-white shadow-[0_0_20px_rgba(239,68,68,0.8)]"
                  : "bg-red-950/50 hover:bg-red-900/60 border-red-800/80 text-red-200"
              }`}
              title="Detener todos los audios de la botonera inmediatamente (Tecla ESC)"
            >
              <StopIcon size={18} />
              <span>STOP{totalActiveCount > 0 ? ` (${totalActiveCount})` : ""}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 16-Pad MPC Performance Matrix */}
      <div
        className={`grid gap-2.5 ${
          expanded
            ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-4 xl:grid-cols-8"
        }`}
      >
        {bankPads.map((pad) => {
          const status = padStatuses[pad.id];
          const isPlaying = Boolean(status?.isPlaying);
          const isPaused = Boolean(status?.isPaused);
          const hasActiveTransport = isPlaying || isPaused;
          const progress = status?.progress ?? 0;
          const isDragOver = dragOverPadId === pad.id;
          const isBeingDragged = draggingPadId === pad.id;

          return (
            <div
              key={pad.id}
              draggable={reorderMode}
              onDragStart={(e) => {
                if (!reorderMode) {
                  e.preventDefault();
                  return;
                }
                setDraggingPadId(pad.id);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData(PAD_DRAG_MIME, pad.id);
                e.dataTransfer.setData("text/plain", pad.id);
              }}
              onDragEnd={() => {
                setDraggingPadId(null);
                setDragOverPadId(null);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (reorderMode && draggingPadId) {
                  e.dataTransfer.dropEffect = "move";
                }
                if (dragOverPadId !== pad.id) {
                  setDragOverPadId(pad.id);
                }
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setDragOverPadId(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverPadId(null);

                // 1) Reorder pad drop
                const draggedId =
                  e.dataTransfer.getData(PAD_DRAG_MIME) || draggingPadId;
                if (reorderMode && draggedId) {
                  if (draggedId !== pad.id) {
                    onReorderPads(activeBank, draggedId, pad.id);
                  }
                  setDraggingPadId(null);
                  return;
                }

                // 2) External audio file drop onto pad
                const file = e.dataTransfer.files?.[0];
                if (
                  file &&
                  (file.type.startsWith("audio/") ||
                    /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name))
                ) {
                  onUploadPadAudio(pad.id, file);
                }
              }}
              className={`relative group ${isBeingDragged ? "opacity-45" : ""}`}
            >
              <div
                role="button"
                tabIndex={0}
                onPointerDown={(e) => {
                  if (reorderMode) return;
                  if ((e.target as HTMLElement).closest("[data-pad-action]")) return;
                  if (!pad.hasAudio) {
                    openFilePickerForPad(pad.id);
                    return;
                  }
                  onTriggerPad(pad);
                }}
                onPointerUp={() => {
                  if (reorderMode) return;
                  if (pad.mode === "gate") onReleasePad(pad);
                }}
                onPointerLeave={() => {
                  if (reorderMode) return;
                  if (pad.mode === "gate") onReleasePad(pad);
                }}
                onKeyDown={(e) => {
                  if (reorderMode) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (!pad.hasAudio) openFilePickerForPad(pad.id);
                    else onTriggerPad(pad);
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!reorderMode) setEditingPadId(pad.id);
                }}
                className={`relative w-full overflow-hidden rounded-xl text-left flex flex-col justify-between p-2.5 select-none transition-colors duration-75 ${
                  reorderMode
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-pointer"
                } ${expanded ? "h-[132px]" : "h-[112px]"}`}
                style={{
                  background: isPlaying
                    ? `linear-gradient(145deg, ${pad.color}55 0%, ${pad.color}22 100%)`
                    : isPaused
                      ? "linear-gradient(145deg, rgba(245,158,11,0.28) 0%, rgba(245,158,11,0.10) 100%)"
                      : pad.hasAudio
                        ? "linear-gradient(160deg, #1b1f2d 0%, #10131c 100%)"
                        : "linear-gradient(160deg, #12141d 0%, #0b0d13 100%)",
                  border: isDragOver
                    ? "2px dashed #00e5ff"
                    : reorderMode
                      ? "2px dashed rgba(34,211,238,0.6)"
                      : isPlaying
                        ? `2px solid ${pad.color}`
                        : isPaused
                          ? "2px solid #f59e0b"
                          : pad.hasAudio
                            ? `2px solid ${pad.color}44`
                            : "2px dashed #2d3242",
                  boxShadow: isDragOver
                    ? "0 0 22px rgba(0,229,255,0.65)"
                    : isPlaying
                      ? `0 0 22px ${pad.color}77, inset 0 0 14px ${pad.color}44`
                      : isPaused
                        ? "0 0 16px rgba(245,158,11,0.45), inset 0 0 10px rgba(245,158,11,0.25)"
                        : pad.hasAudio
                          ? `0 4px 12px rgba(0,0,0,0.6), inset 0 1px 0 ${pad.color}44`
                          : "inset 0 2px 6px rgba(0,0,0,0.5)",
                }}
              >
                {/* Live playback progress sweep fill */}
                {hasActiveTransport && (
                  <div
                    className="absolute inset-y-0 left-0 pointer-events-none transition-[width] duration-75"
                    style={{
                      width: `${Math.round(progress * 100)}%`,
                      backgroundColor: isPaused
                        ? "rgba(245, 158, 11, 0.25)"
                        : `${pad.color}33`,
                    }}
                  />
                )}

                {/* Top Accent LED Bar */}
                <div
                  className="absolute top-0 inset-x-0 h-[3px]"
                  style={{
                    backgroundColor: isPaused
                      ? "#f59e0b"
                      : pad.hasAudio
                        ? pad.color
                        : "#272b38",
                    opacity: isPlaying || isPaused ? 1 : 0.65,
                  }}
                />

                {/* Pad Top Row: Fixed height so badges never shift content */}
                <div className="relative z-10 flex items-center justify-between gap-1 w-full h-5">
                  <div className="flex items-center gap-1">
                    {reorderMode && (
                      <span className="p-0.5 rounded bg-cyan-400/20 text-cyan-300 border border-cyan-400/50">
                        <GripIcon size={11} />
                      </span>
                    )}
                    <span
                      className={`px-1.5 py-[1px] rounded text-[9px] font-mono font-black ${
                        keyboardEnabled
                          ? "bg-black/60 text-white border border-white/20"
                          : "bg-black/30 text-zinc-500"
                      }`}
                    >
                      {pad.shortcutKey}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {isPaused ? (
                      <span className="px-1.5 py-[1px] rounded text-[8px] font-mono font-black uppercase bg-amber-400 text-black">
                        PAUSA
                      </span>
                    ) : (
                      pad.hasAudio && (
                        <span
                          className="px-1.5 py-[1px] rounded text-[8px] font-mono font-bold uppercase"
                          style={{
                            backgroundColor: isPlaying ? pad.color : "rgba(0,0,0,0.45)",
                            color: isPlaying ? "#000000" : "#cbd5e1",
                          }}
                        >
                          {MODE_LABELS[pad.mode]}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Pad Main Label */}
                <div className="relative z-10">
                  <div
                    className={`font-black tracking-wide leading-tight truncate ${
                      expanded ? "text-sm" : "text-[11px]"
                    } ${pad.hasAudio ? "text-white" : "text-zinc-500"}`}
                  >
                    {pad.label}
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <span className="text-[9px] text-zinc-400 truncate">
                      {reorderMode
                        ? "Arrastra para mover"
                        : pad.hasAudio
                          ? pad.fileName || pad.sublabel || "Audio listo"
                          : "+ Clic o arrastra MP3"}
                    </span>
                    <span className="text-[8.5px] font-mono text-zinc-500 tabular-nums shrink-0">
                      {pad.hasAudio && pad.duration > 0 ? `${pad.duration.toFixed(1)}s` : ""}
                    </span>
                  </div>
                </div>

                {/* Per-Pad Fixed-Slot PAUSE & STOP Controls (Always occupies exact h-7 so nothing ever jumps) */}
                <div
                  data-pad-action="true"
                  className={`relative z-20 grid grid-cols-2 gap-1.5 h-7 ${
                    reorderMode || !pad.hasAudio ? "invisible pointer-events-none" : ""
                  }`}
                >
                  <button
                    type="button"
                    data-pad-action="true"
                    tabIndex={reorderMode || !pad.hasAudio ? -1 : 0}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasActiveTransport) {
                        onTogglePausePad(pad.id);
                      } else {
                        onTriggerPad(pad);
                      }
                    }}
                    className={`flex items-center justify-center gap-1 h-7 rounded-lg font-mono text-[10px] font-black border transition-colors cursor-pointer ${
                      isPaused
                        ? "bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-black shadow-[0_0_10px_rgba(16,185,129,0.6)]"
                        : isPlaying
                          ? "bg-amber-500 hover:bg-amber-400 border-amber-200 text-black shadow-[0_0_10px_rgba(245,158,11,0.6)]"
                          : "bg-zinc-900/80 hover:bg-zinc-700 border-zinc-700/80 text-zinc-300"
                    }`}
                    title={
                      isPaused
                        ? "Reanudar este audio"
                        : isPlaying
                          ? "Pausar este audio"
                          : "Reproducir este audio"
                    }
                  >
                    {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                    <span>{isPlaying ? "PAUSA" : "PLAY"}</span>
                  </button>

                  <button
                    type="button"
                    data-pad-action="true"
                    tabIndex={reorderMode || !pad.hasAudio ? -1 : 0}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStopPad(pad.id);
                    }}
                    disabled={!hasActiveTransport}
                    className={`flex items-center justify-center gap-1 h-7 rounded-lg font-mono text-[10px] font-black border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      hasActiveTransport
                        ? "bg-red-600 hover:bg-red-500 border-red-300 text-white shadow-[0_0_10px_rgba(239,68,68,0.65)]"
                        : "bg-zinc-900/80 border-zinc-800 text-zinc-500"
                    }`}
                    title="Detener este audio y reiniciar al inicio"
                  >
                    <StopIcon size={12} />
                    <span>STOP</span>
                  </button>
                </div>
              </div>

              {/* Hover Quick Actions: Upload / Edit (hidden in reorder mode) */}
              {!reorderMode && (
                <div
                  data-pad-action="true"
                  className="absolute top-1.5 right-1.5 z-30 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                >
                  <button
                    type="button"
                    data-pad-action="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      openFilePickerForPad(pad.id);
                    }}
                    className="p-1.5 rounded-md bg-zinc-900/95 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 shadow cursor-pointer"
                    title="Subir audio MP3/WAV a este pad"
                  >
                    <UploadIcon size={11} />
                  </button>
                  <button
                    type="button"
                    data-pad-action="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPadId(pad.id);
                    }}
                    className="p-1.5 rounded-md bg-zinc-900/95 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 shadow cursor-pointer"
                    title="Configurar Pad (Nombre, Modo, Volumen, Color)"
                  >
                    <EditIcon size={11} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pad Editor Modal */}
      {editingPad && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setEditingPadId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-700 bg-[#12151f] p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-sm font-black tracking-wider uppercase text-white">
                  Configurar Pad {editingPad.bank}
                  {editingPad.slotIndex + 1} (Tecla {editingPad.shortcutKey})
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Personaliza nombre, modo de disparo, volumen y audio propio
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPadId(null)}
                className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Etiqueta del Botón
                </label>
                <input
                  type="text"
                  maxLength={22}
                  value={editingPad.label}
                  onChange={(e) =>
                    onUpdatePadMeta(editingPad.id, { label: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-zinc-700 text-sm font-bold text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Modo de Reproducción
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "oneshot", title: "ONE-SHOT", desc: "Un toque dispara" },
                      { id: "gate", title: "GATE", desc: "Suena al mantener" },
                      { id: "loop", title: "LOOP", desc: "Bucle continuo" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdatePadMeta(editingPad.id, { mode: m.id })}
                      className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                        editingPad.mode === m.id
                          ? "bg-cyan-500/20 border-cyan-400 text-white"
                          : "bg-[#090b10] border-zinc-800 text-zinc-400 hover:border-zinc-600"
                      }`}
                    >
                      <div className="text-[11px] font-mono font-black">{m.title}</div>
                      <div className="text-[9px] opacity-75">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Volumen del Pad
                  </label>
                  <span className="text-xs font-mono text-cyan-300">
                    {Math.round(editingPad.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.5}
                  step={0.05}
                  value={editingPad.volume}
                  onChange={(e) =>
                    onUpdatePadMeta(editingPad.id, {
                      volume: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Color LED
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => onUpdatePadMeta(editingPad.id, { color: c })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        editingPad.color === c
                          ? "border-white scale-110"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Audio File Action */}
              <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => openFilePickerForPad(editingPad.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-colors cursor-pointer"
                >
                  <UploadIcon size={14} />
                  <span>Cargar MP3 / WAV propio</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetPad(editingPad.id);
                    setEditingPadId(null);
                  }}
                  className="flex items-center gap-1 py-2 px-3 rounded-lg bg-zinc-800 hover:bg-red-600/80 text-zinc-200 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
                  title="Restaurar sonido original o vaciar pad"
                >
                  <TrashIcon size={13} />
                  <span>Restaurar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
