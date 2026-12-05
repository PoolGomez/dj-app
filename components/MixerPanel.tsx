"use client";

import React from "react";
import type {
  CrossfaderCurve,
  DeckFxType,
  DeckId,
  DeckState,
  MeterLevels,
  MixerState,
} from "@/lib/audio/types";
import { RotaryKnob } from "./RotaryKnob";
import { VuMeter } from "./VuMeter";

interface MixerPanelProps {
  deckA: DeckState;
  deckB: DeckState;
  mixer: MixerState;
  meters: MeterLevels;
  onDeckGainChange: (id: DeckId, val: number) => void;
  onDeckEqChange: (id: DeckId, band: "low" | "mid" | "high", val: number) => void;
  onDeckKillToggle: (id: DeckId, band: "low" | "mid" | "high") => void;
  onDeckFilterChange: (id: DeckId, val: number) => void;
  onDeckVolumeChange: (id: DeckId, val: number) => void;
  onDeckFxChange: (id: DeckId, fxType: DeckFxType, enabled: boolean, wet: number) => void;
  onCrossfaderChange: (val: number) => void;
  onCrossfaderCurveChange: (curve: CrossfaderCurve) => void;
  onMasterVolumeChange: (val: number) => void;
}

const FX_LABELS: { value: DeckFxType; label: string }[] = [
  { value: "echo", label: "ECHO" },
  { value: "flanger", label: "FLANG" },
  { value: "filterSweep", label: "ROLL" },
];

export function MixerPanel({
  deckA,
  deckB,
  mixer,
  meters,
  onDeckGainChange,
  onDeckEqChange,
  onDeckKillToggle,
  onDeckFilterChange,
  onDeckVolumeChange,
  onDeckFxChange,
  onCrossfaderChange,
  onCrossfaderCurveChange,
  onMasterVolumeChange,
}: MixerPanelProps) {
  const renderChannelStrip = (deck: DeckState) => {
    const accent = deck.id === "A" ? "#00e5ff" : "#ff6b00";
    return (
      <div className="flex flex-col items-center gap-2 py-2 px-1.5 rounded-lg bg-[#0c0e15] border border-zinc-800/80">
        <span
          className="text-[10px] font-mono font-black tracking-widest"
          style={{ color: accent }}
        >
          CH {deck.id}
        </span>

        {/* TRIM / GAIN */}
        <RotaryKnob
          label="TRIM"
          value={deck.gain}
          min={0}
          max={1.6}
          defaultValue={1}
          onChange={(v) => onDeckGainChange(deck.id, v)}
          accentColor="#e2e8f0"
          size={36}
          valueFormatter={(v) => `${Math.round(v * 100)}%`}
        />

        {/* 3-BAND EQ + KILL */}
        {(
          [
            { key: "high", label: "HI", val: deck.eqHigh, kill: deck.killHigh },
            { key: "mid", label: "MID", val: deck.eqMid, kill: deck.killMid },
            { key: "low", label: "LOW", val: deck.eqLow, kill: deck.killLow },
          ] as const
        ).map((band) => (
          <div key={band.key} className="flex flex-col items-center gap-0.5">
            <RotaryKnob
              label={band.label}
              value={band.val}
              min={-1}
              max={1}
              defaultValue={0}
              bipolar
              onChange={(v) => onDeckEqChange(deck.id, band.key, v)}
              accentColor={band.kill ? "#ef4444" : accent}
              size={38}
              valueFormatter={(v) => `${v >= 0 ? "+" : ""}${Math.round(v * 12)}dB`}
            />
            <button
              type="button"
              onClick={() => onDeckKillToggle(deck.id, band.key)}
              className={`px-1.5 py-[1px] rounded text-[8px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                band.kill
                  ? "bg-red-500/25 border-red-500 text-red-300 shadow-[0_0_6px_rgba(239,68,68,0.5)]"
                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
              }`}
              title={`Cortar frecuencia ${band.label} (Isolator Kill)`}
            >
              KILL
            </button>
          </div>
        ))}

        {/* COLOR FX FILTER */}
        <div className="pt-1 border-t border-zinc-800/80 w-full flex flex-col items-center">
          <RotaryKnob
            label="FILTER"
            value={deck.filter}
            min={-1}
            max={1}
            defaultValue={0}
            bipolar
            onChange={(v) => onDeckFilterChange(deck.id, v)}
            accentColor={
              deck.filter < -0.04 ? "#38bdf8" : deck.filter > 0.04 ? "#f43f5e" : "#94a3b8"
            }
            size={42}
            valueFormatter={(v) =>
              Math.abs(v) < 0.04
                ? "OFF"
                : v < 0
                  ? `LPF ${Math.round(Math.abs(v) * 100)}%`
                  : `HPF ${Math.round(v * 100)}%`
            }
          />
        </div>

        {/* BEAT FX MINI UNIT */}
        <div className="w-full pt-1.5 border-t border-zinc-800/80 flex flex-col items-center gap-1">
          <div className="grid grid-cols-3 gap-0.5 w-full">
            {FX_LABELS.map((fx) => (
              <button
                key={fx.value}
                type="button"
                onClick={() => onDeckFxChange(deck.id, fx.value, deck.fxEnabled, deck.fxWet)}
                className={`py-0.5 rounded text-[7.5px] font-mono font-bold transition-colors cursor-pointer ${
                  deck.fxType === fx.value
                    ? "bg-zinc-700 text-white"
                    : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {fx.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-0.5">
            <RotaryKnob
              label="FX"
              value={deck.fxWet}
              min={0}
              max={1}
              defaultValue={0.45}
              onChange={(v) => onDeckFxChange(deck.id, deck.fxType, deck.fxEnabled, v)}
              accentColor="#a855f7"
              size={30}
              valueFormatter={(v) => `${Math.round(v * 100)}%`}
            />
            <button
              type="button"
              onClick={() => onDeckFxChange(deck.id, deck.fxType, !deck.fxEnabled, deck.fxWet)}
              className={`px-2 py-1.5 rounded text-[9px] font-mono font-black border transition-all cursor-pointer ${
                deck.fxEnabled
                  ? "bg-purple-500 text-white border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.75)]"
                  : "bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-white"
              }`}
            >
              ON
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col justify-between gap-2.5 p-3 rounded-xl border border-zinc-800/90 bg-gradient-to-b from-[#171a25] to-[#0d0f16] shadow-[0_10px_30px_rgba(0,0,0,0.7)]">
      {/* Top Master Header & Master Stereo VU */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#08090e] border border-zinc-800/90">
        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-400">
              MASTER OUT L/R
            </span>
            <span className="text-[9px] font-mono text-emerald-400">
              {Math.round(mixer.masterVolume * 100)}%
            </span>
          </div>
          <VuMeter level={meters.masterL} segments={16} orientation="horizontal" />
          <VuMeter level={meters.masterR} segments={16} orientation="horizontal" />
        </div>
        <div className="pl-2 border-l border-zinc-800">
          <RotaryKnob
            label="MASTER"
            value={mixer.masterVolume}
            min={0}
            max={1.25}
            defaultValue={0.9}
            onChange={onMasterVolumeChange}
            accentColor="#10b981"
            size={38}
            valueFormatter={(v) => `${Math.round(v * 100)}%`}
          />
        </div>
      </div>

      {/* 2-Channel Strips (EQ / Filter / FX) */}
      <div className="grid grid-cols-2 gap-2">
        {renderChannelStrip(deckA)}
        {renderChannelStrip(deckB)}
      </div>

      {/* Vertical Channel Faders + Live Channel VU Meters */}
      <div className="flex items-center justify-around py-2 px-2 rounded-lg bg-[#0a0c12] border border-zinc-800/90">
        {/* Channel A Fader */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <div className="relative flex items-center justify-center h-[106px] w-[34px]">
              <div className="absolute h-[94px] w-[4px] rounded-full bg-zinc-800 shadow-inner" />
              <input
                type="range"
                aria-label="Volumen Canal A"
                min={0}
                max={1}
                step={0.01}
                value={deckA.volume}
                onChange={(e) => onDeckVolumeChange("A", parseFloat(e.target.value))}
                className="dj-fader-vertical w-[98px] cursor-ns-resize"
                style={{ transform: "rotate(-90deg)" }}
              />
            </div>
            <span className="text-[9px] font-mono font-bold text-cyan-400">
              A {Math.round(deckA.volume * 100)}
            </span>
          </div>
          <VuMeter level={meters.deckA} segments={14} orientation="vertical" />
        </div>

        {/* Center divider */}
        <div className="h-[100px] w-[1px] bg-zinc-800/80" />

        {/* Channel B Fader */}
        <div className="flex items-center gap-2">
          <VuMeter level={meters.deckB} segments={14} orientation="vertical" />
          <div className="flex flex-col items-center gap-1">
            <div className="relative flex items-center justify-center h-[106px] w-[34px]">
              <div className="absolute h-[94px] w-[4px] rounded-full bg-zinc-800 shadow-inner" />
              <input
                type="range"
                aria-label="Volumen Canal B"
                min={0}
                max={1}
                step={0.01}
                value={deckB.volume}
                onChange={(e) => onDeckVolumeChange("B", parseFloat(e.target.value))}
                className="dj-fader-vertical w-[98px] cursor-ns-resize"
                style={{ transform: "rotate(-90deg)" }}
              />
            </div>
            <span className="text-[9px] font-mono font-bold text-orange-400">
              B {Math.round(deckB.volume * 100)}
            </span>
          </div>
        </div>
      </div>

      {/* Crossfader Section */}
      <div className="flex flex-col gap-1.5 px-3 py-2.5 rounded-lg bg-[#090b10] border border-zinc-800/90">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-mono font-black text-cyan-400">A</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onCrossfaderCurveChange("smooth")}
              className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold cursor-pointer ${
                mixer.crossfaderCurve === "smooth"
                  ? "bg-zinc-700 text-white"
                  : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
              }`}
              title="Curva suave de mezcla"
            >
              MIX
            </button>
            <button
              type="button"
              onClick={() => onCrossfaderChange(0)}
              className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer"
              title="Centrar Crossfader"
            >
              CENTER
            </button>
            <button
              type="button"
              onClick={() => onCrossfaderCurveChange("cut")}
              className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold cursor-pointer ${
                mixer.crossfaderCurve === "cut"
                  ? "bg-zinc-700 text-white"
                  : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
              }`}
              title="Curva rápida para Scratch / Cut"
            >
              CUT
            </button>
          </div>
          <span className="text-[9px] font-mono font-black text-orange-400">B</span>
        </div>

        <div className="relative flex items-center h-8">
          <div className="absolute inset-x-1 h-1.5 rounded-full bg-zinc-800 shadow-inner" />
          {/* Center tick mark */}
          <div className="absolute left-1/2 -translate-x-1/2 w-[2px] h-4 bg-zinc-600 pointer-events-none" />
          <input
            type="range"
            aria-label="Crossfader"
            min={-1}
            max={1}
            step={0.01}
            value={mixer.crossfader}
            onChange={(e) => onCrossfaderChange(parseFloat(e.target.value))}
            onDoubleClick={() => onCrossfaderChange(0)}
            className="dj-crossfader w-full cursor-ew-resize relative z-10"
          />
        </div>
      </div>
    </section>
  );
}
