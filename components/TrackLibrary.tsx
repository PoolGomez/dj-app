"use client";

import React, { useRef, useState } from "react";
import type { DeckId, TrackItem } from "@/lib/audio/types";
import { MusicIcon, SearchIcon, UploadIcon } from "./Icons";

interface TrackLibraryProps {
  tracks: TrackItem[];
  loadedDeckAId: string | null;
  loadedDeckBId: string | null;
  onLoadToDeck: (deckId: DeckId, track: TrackItem) => void;
  onImportFiles: (files: FileList | File[]) => void;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TrackLibrary({
  tracks,
  loadedDeckAId,
  loadedDeckBId,
  onLoadToDeck,
  onImportFiles,
}: TrackLibraryProps) {
  const [query, setQuery] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = tracks.filter((t) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q) ||
      String(Math.round(t.bpm)).includes(q)
    );
  });

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files?.length) {
          onImportFiles(e.dataTransfer.files);
        }
      }}
      className={`flex flex-col gap-2.5 p-3.5 rounded-xl border transition-colors bg-gradient-to-b from-[#131620] to-[#0b0d13] shadow-[0_10px_28px_rgba(0,0,0,0.65)] ${
        isDragOver ? "border-cyan-400 ring-2 ring-cyan-400/30" : "border-zinc-800/90"
      }`}
    >
      {/* Library Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <MusicIcon size={15} />
          </div>
          <div>
            <h2 className="text-xs font-black tracking-widest uppercase text-white leading-none">
              LIBRERÍA / CRATE DE PISTAS
            </h2>
            <p className="text-[10px] text-zinc-400 mt-0.5 leading-none">
              {tracks.length} pistas disponibles • Arrastra tus MP3/WAV aquí para agregar a tu sesión
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          <div className="relative flex-1 sm:w-56">
            <SearchIcon
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              placeholder="Buscar título, género, BPM..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#08090e] border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) onImportFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-colors shrink-0 cursor-pointer"
          >
            <UploadIcon size={13} />
            <span>Importar MP3/WAV</span>
          </button>
        </div>
      </div>

      {/* Track Table */}
      <div className="overflow-x-auto rounded-lg border border-zinc-800/90 bg-[#08090e] max-h-[210px] overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#0f121b] border-b border-zinc-800 text-[9px] font-mono uppercase tracking-wider text-zinc-400 z-10">
            <tr>
              <th className="py-2 px-3">Pista</th>
              <th className="py-2 px-2 hidden sm:table-cell">Género</th>
              <th className="py-2 px-2 text-center">Key</th>
              <th className="py-2 px-2 text-right">BPM</th>
              <th className="py-2 px-2 text-right hidden md:table-cell">Duración</th>
              <th className="py-2 px-3 text-right">Cargar en Deck</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-xs">
            {filtered.map((track) => {
              const isA = loadedDeckAId === track.id;
              const isB = loadedDeckBId === track.id;
              return (
                <tr
                  key={track.id}
                  className="hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-[1px] rounded text-[8px] font-mono font-bold uppercase shrink-0 ${
                          track.isDemo
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        }`}
                      >
                        {track.isDemo ? "STUDIO" : "LOCAL"}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-zinc-100 truncate max-w-[200px] sm:max-w-[280px]">
                          {track.title}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          {track.artist}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-2 text-zinc-400 text-[11px] hidden sm:table-cell">
                    {track.genre}
                  </td>
                  <td className="py-2 px-2 text-center">
                    <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-300">
                      {track.musicalKey || "--"}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-cyan-300 font-bold">
                    {track.bpm > 0 ? track.bpm.toFixed(0) : "AUTO"}
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-zinc-400 hidden md:table-cell">
                    {formatDuration(track.duration)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLoadToDeck("A", track)}
                        className={`px-2.5 py-1 rounded font-mono text-[10px] font-black transition-all cursor-pointer ${
                          isA
                            ? "bg-cyan-400 text-black shadow-[0_0_10px_rgba(0,229,255,0.6)]"
                            : "bg-cyan-500/15 hover:bg-cyan-400 text-cyan-300 hover:text-black border border-cyan-500/50"
                        }`}
                      >
                        {isA ? "EN A" : "DECK A"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadToDeck("B", track)}
                        className={`px-2.5 py-1 rounded font-mono text-[10px] font-black transition-all cursor-pointer ${
                          isB
                            ? "bg-orange-400 text-black shadow-[0_0_10px_rgba(255,107,0,0.6)]"
                            : "bg-orange-500/15 hover:bg-orange-400 text-orange-300 hover:text-black border border-orange-500/50"
                        }`}
                      >
                        {isB ? "EN B" : "DECK B"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-xs text-zinc-500">
                  No se encontraron pistas con &ldquo;{query}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
