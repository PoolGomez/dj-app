"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { djEngine } from "@/lib/audio/djEngine";
import {
  deleteCustomPad,
  loadAllCustomPads,
  saveCustomPad,
} from "@/lib/audio/storage";
import {
  createInitialDemoTracks,
  createInitialPads,
  DEFAULT_PAD_PRESETS,
  HOT_CUE_COLORS,
  PAD_SHORTCUT_KEYS,
} from "@/lib/audio/synthesizer";
import type {
  CrossfaderCurve,
  DeckFxType,
  DeckId,
  DeckState,
  MeterLevels,
  MixerState,
  PadBankId,
  PadPlaybackStatus,
  SamplerPad,
  TrackItem,
} from "@/lib/audio/types";
import { DeckPanel } from "./DeckPanel";
import {
  DiscIcon,
  GridIcon,
  PauseIcon,
  PlayIcon,
  RecordDotIcon,
  SlidersIcon,
} from "./Icons";
import { MixerPanel } from "./MixerPanel";
import { Soundboard } from "./Soundboard";
import { TrackLibrary } from "./TrackLibrary";

function createInitialDeck(id: DeckId): DeckState {
  return {
    id,
    track: null,
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    bpm: 128,
    baseBpm: 128,
    pitchPercent: 0,
    pitchRange: 8,
    cuePoint: 0,
    isCuePreviewing: false,
    hotCues: Array.from({ length: 8 }, (_, index) => ({
      index,
      time: null,
      color: HOT_CUE_COLORS[index],
      label: `C${index + 1}`,
    })),
    loopActive: false,
    loopBeats: 4,
    loopStart: 0,
    loopEnd: 2,
    gain: 1,
    eqLow: 0,
    eqMid: 0,
    eqHigh: 0,
    killLow: false,
    killMid: false,
    killHigh: false,
    filter: 0,
    volume: 0.9,
    fxType: "echo",
    fxWet: 0.45,
    fxEnabled: false,
    syncActive: false,
    jogAngle: 0,
  };
}

const PAD_ORDER_STORAGE_KEY = "nexus-dj-pad-order-v1";

function loadSavedPadOrder(): Partial<Record<PadBankId, string[]>> {
  try {
    if (typeof window === "undefined") return {};
    const raw = window.localStorage.getItem(PAD_ORDER_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<PadBankId, string[]>>;
  } catch {
    return {};
  }
}

function saveBankPadOrder(bank: PadBankId, orderedIds: string[]) {
  try {
    if (typeof window === "undefined") return;
    const current = loadSavedPadOrder();
    current[bank] = orderedIds;
    window.localStorage.setItem(PAD_ORDER_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota/privacy errors
  }
}

function formatRecTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DJWorkstation() {
  const [viewMode, setViewMode] = useState<"console" | "soundboard">("console");
  const [tracks, setTracks] = useState<TrackItem[]>(() => createInitialDemoTracks());
  const [decks, setDecks] = useState<Record<DeckId, DeckState>>(() => ({
    A: createInitialDeck("A"),
    B: createInitialDeck("B"),
  }));
  const [mixer, setMixer] = useState<MixerState>({
    crossfader: 0,
    crossfaderCurve: "smooth",
    masterVolume: 0.9,
    samplerVolume: 0.95,
    samplerFilter: 0,
    isRecording: false,
    recordingDuration: 0,
  });
  const [meters, setMeters] = useState<MeterLevels>({
    deckA: 0,
    deckB: 0,
    masterL: 0,
    masterR: 0,
    sampler: 0,
  });

  // Soundboard state
  const [pads, setPads] = useState<SamplerPad[]>(() => createInitialPads());
  const [activeBank, setActiveBank] = useState<PadBankId>("A");
  const [padStatuses, setPadStatuses] = useState<Record<string, PadPlaybackStatus>>({});
  const [keyboardEnabled, setKeyboardEnabled] = useState(true);

  // Toast status message
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const customAudioDataRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const pressedKeysRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Load a TrackItem into Deck A or B
  const handleLoadTrackToDeck = useCallback(
    async (deckId: DeckId, track: TrackItem) => {
      setDecks((prev) => ({
        ...prev,
        [deckId]: { ...prev[deckId], isLoading: true, isPlaying: false },
      }));

      try {
        const result = await djEngine.loadTrackToDeck(deckId, track);
        const enrichedTrack: TrackItem = {
          ...track,
          buffer: result.buffer,
          waveform: result.waveform,
          bpm: result.bpm,
          duration: result.duration,
        };

        // Update cached track in library too
        setTracks((prev) =>
          prev.map((t) => (t.id === track.id ? enrichedTrack : t))
        );

        // Reset deck transport & hot cues
        djEngine.setDeckPitchPercent(deckId, 0);
        setDecks((prev) => ({
          ...prev,
          [deckId]: {
            ...prev[deckId],
            track: enrichedTrack,
            isLoading: false,
            isPlaying: false,
            currentTime: 0,
            duration: result.duration,
            bpm: result.bpm,
            baseBpm: result.bpm,
            pitchPercent: 0,
            cuePoint: 0,
            loopActive: false,
            syncActive: false,
            hotCues: Array.from({ length: 8 }, (_, index) => ({
              index,
              time: null,
              color: HOT_CUE_COLORS[index],
              label: `C${index + 1}`,
            })),
          },
        }));
      } catch {
        setDecks((prev) => ({
          ...prev,
          [deckId]: { ...prev[deckId], isLoading: false },
        }));
        showToast(`No se pudo decodificar "${track.title}"`);
      }
    },
    [showToast]
  );

  // Initial mount: preload 2 studio demo tracks onto Deck A & B + restore saved IndexedDB custom pads
  useEffect(() => {
    let cancelled = false;
    const initialDemos = createInitialDemoTracks();

    void (async () => {
      for (const [deckId, demo] of [
        ["A", initialDemos[0]],
        ["B", initialDemos[1]],
      ] as const) {
        try {
          const result = await djEngine.loadTrackToDeck(deckId, demo);
          if (cancelled) return;
          const enriched: TrackItem = {
            ...demo,
            buffer: result.buffer,
            waveform: result.waveform,
            bpm: result.bpm,
            duration: result.duration,
          };
          djEngine.setDeckPitchPercent(deckId, 0);
          setTracks((prev) =>
            prev.map((t) => (t.id === demo.id ? enriched : t))
          );
          setDecks((prev) => ({
            ...prev,
            [deckId]: {
              ...prev[deckId],
              track: enriched,
              isLoading: false,
              isPlaying: false,
              currentTime: 0,
              duration: result.duration,
              bpm: result.bpm,
              baseBpm: result.bpm,
              pitchPercent: 0,
              cuePoint: 0,
              loopActive: false,
              syncActive: false,
            },
          }));
        } catch {
          // AudioContext may defer until user gesture on some browsers
        }
      }
    })();

    // Restore custom pads from IndexedDB and custom pad order from localStorage
    void (async () => {
      const savedPads = await loadAllCustomPads();
      const savedOrder = loadSavedPadOrder();
      if (cancelled) return;

      const updatedMap = new Map<string, Partial<SamplerPad>>();
      for (const rec of savedPads) {
        let duration = 0;
        let hasAudio = false;
        if (rec.audioData) {
          try {
            customAudioDataRef.current.set(rec.padId, rec.audioData);
            duration = await djEngine.loadCustomPadAudio(rec.padId, rec.audioData);
            hasAudio = true;
          } catch {
            // corrupted audio ignore
          }
        }
        updatedMap.set(rec.padId, {
          label: rec.label,
          sublabel: rec.sublabel,
          color: rec.color,
          mode: rec.mode,
          volume: rec.volume,
          fileName: rec.fileName,
          isCustom: hasAudio,
          ...(hasAudio ? { duration, hasAudio: true, presetId: undefined } : {}),
        });
      }

      const hasOrder = Object.keys(savedOrder).length > 0;
      if (cancelled || (updatedMap.size === 0 && !hasOrder)) return;

      setPads((prev) =>
        prev.map((p) => {
          const patch = updatedMap.get(p.id);
          const merged = patch ? { ...p, ...patch } : p;
          const bankOrder = savedOrder[merged.bank];
          if (bankOrder && bankOrder.length === 16) {
            const newIdx = bankOrder.indexOf(merged.id);
            if (newIdx !== -1) {
              return {
                ...merged,
                slotIndex: newIdx,
                shortcutKey: PAD_SHORTCUT_KEYS[newIdx] ?? merged.shortcutKey,
              };
            }
          }
          return merged;
        })
      );
    })();

    djEngine.onDeckEnded = (deckId) => {
      setDecks((prev) => ({
        ...prev,
        [deckId]: { ...prev[deckId], isPlaying: false },
      }));
    };

    return () => {
      cancelled = true;
      djEngine.onDeckEnded = undefined;
    };
  }, []);

  // 60fps real-time UI sync loop (playheads, VU meters, pad progress bars, recording clock)
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const posA = djEngine.getDeckPosition("A");
      const posB = djEngine.getDeckPosition("B");
      const levels = djEngine.getMeterLevels();
      const activePads = djEngine.getPadPlaybackStatuses();

      setMeters(levels);
      setPadStatuses(activePads);

      setDecks((prev) => {
        const changedA = Math.abs(prev.A.currentTime - posA) > 0.008;
        const changedB = Math.abs(prev.B.currentTime - posB) > 0.008;
        if (!changedA && !changedB) return prev;
        return {
          A: changedA ? { ...prev.A, currentTime: posA } : prev.A,
          B: changedB ? { ...prev.B, currentTime: posB } : prev.B,
        };
      });

      setMixer((prev) => {
        if (!prev.isRecording) return prev;
        return { ...prev, recordingDuration: djEngine.getRecordingDuration() };
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // --- DECK HANDLERS ---

  const handleTogglePlay = useCallback((deckId: DeckId) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.track) return prev;
      if (d.isPlaying) {
        djEngine.pauseDeck(deckId);
        return { ...prev, [deckId]: { ...d, isPlaying: false } };
      } else {
        djEngine.playDeck(deckId);
        return { ...prev, [deckId]: { ...d, isPlaying: true } };
      }
    });
  }, []);

  const handleCueDown = useCallback((deckId: DeckId) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.track) return prev;
      if (d.isPlaying) {
        // Jump back to cuePoint and pause (Pioneer CDJ behavior)
        djEngine.pauseDeck(deckId);
        djEngine.seekDeck(deckId, d.cuePoint);
        return {
          ...prev,
          [deckId]: { ...d, isPlaying: false, currentTime: d.cuePoint, isCuePreviewing: false },
        };
      } else {
        // When paused: if moved away from cuePoint, set new cuePoint; otherwise hold to preview!
        const dist = Math.abs(d.currentTime - d.cuePoint);
        const newCue = dist > 0.15 ? d.currentTime : d.cuePoint;
        djEngine.playDeck(deckId, newCue);
        return {
          ...prev,
          [deckId]: { ...d, cuePoint: newCue, isCuePreviewing: true, isPlaying: true },
        };
      }
    });
  }, []);

  const handleCueUp = useCallback((deckId: DeckId) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.isCuePreviewing) return prev;
      djEngine.pauseDeck(deckId);
      djEngine.seekDeck(deckId, d.cuePoint);
      return {
        ...prev,
        [deckId]: { ...d, isCuePreviewing: false, isPlaying: false, currentTime: d.cuePoint },
      };
    });
  }, []);

  const handleSync = useCallback(
    (deckId: DeckId) => {
      const otherId: DeckId = deckId === "A" ? "B" : "A";
      setDecks((prev) => {
        const self = prev[deckId];
        const other = prev[otherId];
        if (!self.track || !other.track || self.baseBpm <= 0) return prev;

        const targetBpm = other.bpm;
        const neededPercent = ((targetBpm - self.baseBpm) / self.baseBpm) * 100;
        const clamped = Math.max(-16, Math.min(16, neededPercent));
        const pitchRange: 8 | 16 = Math.abs(clamped) > 8 ? 16 : self.pitchRange;

        djEngine.setDeckPitchPercent(deckId, clamped);
        const effectiveBpm = self.baseBpm * (1 + clamped / 100);
        showToast(`Deck ${deckId} sincronizado a ${effectiveBpm.toFixed(1)} BPM`);

        return {
          ...prev,
          [deckId]: {
            ...self,
            pitchPercent: clamped,
            pitchRange,
            bpm: effectiveBpm,
            syncActive: true,
          },
        };
      });
    },
    [showToast]
  );

  const handleSeek = useCallback((deckId: DeckId, targetTime: number) => {
    djEngine.seekDeck(deckId, targetTime);
    setDecks((prev) => ({
      ...prev,
      [deckId]: { ...prev[deckId], currentTime: targetTime },
    }));
  }, []);

  const handleScrub = useCallback((deckId: DeckId, deltaSeconds: number) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.track) return prev;
      const next = Math.max(0, Math.min(d.duration - 0.01, d.currentTime + deltaSeconds));
      djEngine.seekDeck(deckId, next);
      return { ...prev, [deckId]: { ...d, currentTime: next } };
    });
  }, []);

  const handlePitchBend = useCallback((deckId: DeckId, mult: number) => {
    djEngine.setDeckJogBend(deckId, mult);
  }, []);

  const handlePitchChange = useCallback((deckId: DeckId, pitchPercent: number) => {
    djEngine.setDeckPitchPercent(deckId, pitchPercent);
    setDecks((prev) => {
      const d = prev[deckId];
      const effectiveBpm = d.baseBpm * (1 + pitchPercent / 100);
      return {
        ...prev,
        [deckId]: {
          ...d,
          pitchPercent,
          bpm: effectiveBpm,
          syncActive: false,
        },
      };
    });
  }, []);

  const handlePitchRangeToggle = useCallback((deckId: DeckId) => {
    setDecks((prev) => {
      const d = prev[deckId];
      const nextRange: 8 | 16 = d.pitchRange === 8 ? 16 : 8;
      const clamped = Math.max(-nextRange, Math.min(nextRange, d.pitchPercent));
      if (clamped !== d.pitchPercent) {
        djEngine.setDeckPitchPercent(deckId, clamped);
      }
      return {
        ...prev,
        [deckId]: {
          ...d,
          pitchRange: nextRange,
          pitchPercent: clamped,
          bpm: d.baseBpm * (1 + clamped / 100),
        },
      };
    });
  }, []);

  const handleToggleLoop = useCallback((deckId: DeckId, beats?: number) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.track) return prev;
      const nextBeats = beats ?? d.loopBeats;
      const shouldEnable = beats !== undefined ? !(d.loopActive && d.loopBeats === beats) : !d.loopActive;

      if (!shouldEnable) {
        djEngine.setDeckLoop(deckId, false, d.loopStart, d.loopEnd);
        return { ...prev, [deckId]: { ...d, loopActive: false } };
      }

      const beatSec = 60 / Math.max(60, d.baseBpm);
      const loopDur = beatSec * nextBeats;
      const start = d.loopActive ? d.loopStart : Math.max(0, djEngine.getDeckPosition(deckId));
      const end = Math.min(d.duration, start + loopDur);

      djEngine.setDeckLoop(deckId, true, start, end);
      return {
        ...prev,
        [deckId]: {
          ...d,
          loopActive: true,
          loopBeats: nextBeats,
          loopStart: start,
          loopEnd: end,
        },
      };
    });
  }, []);

  const handleTriggerHotCue = useCallback((deckId: DeckId, index: number) => {
    setDecks((prev) => {
      const d = prev[deckId];
      if (!d.track) return prev;
      const hc = d.hotCues[index];
      if (hc.time === null) {
        const nowPos = djEngine.getDeckPosition(deckId);
        const nextCues = d.hotCues.map((c, i) =>
          i === index ? { ...c, time: nowPos } : c
        );
        return { ...prev, [deckId]: { ...d, hotCues: nextCues } };
      } else {
        djEngine.playDeck(deckId, hc.time);
        return {
          ...prev,
          [deckId]: { ...d, isPlaying: true, currentTime: hc.time },
        };
      }
    });
  }, []);

  const handleClearHotCue = useCallback((deckId: DeckId, index: number) => {
    setDecks((prev) => {
      const d = prev[deckId];
      const nextCues = d.hotCues.map((c, i) =>
        i === index ? { ...c, time: null } : c
      );
      return { ...prev, [deckId]: { ...d, hotCues: nextCues } };
    });
  }, []);

  const handleLoadLocalFileToDeck = useCallback(
    async (deckId: DeckId, file: File) => {
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
      const newTrack: TrackItem = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        artist: "Archivo Local",
        bpm: 0,
        duration: 0,
        genre: "Local Audio",
        musicalKey: "--",
        isDemo: false,
        file,
      };
      setTracks((prev) => [newTrack, ...prev]);
      showToast(`Cargando "${cleanTitle}" en Deck ${deckId}...`);
      await handleLoadTrackToDeck(deckId, newTrack);
    },
    [handleLoadTrackToDeck, showToast]
  );

  // --- MIXER HANDLERS ---

  const handleDeckGainChange = useCallback((id: DeckId, val: number) => {
    djEngine.setDeckGain(id, val);
    setDecks((prev) => ({ ...prev, [id]: { ...prev[id], gain: val } }));
  }, []);

  const handleDeckEqChange = useCallback(
    (id: DeckId, band: "low" | "mid" | "high", val: number) => {
      setDecks((prev) => {
        const d = prev[id];
        const killed =
          band === "low" ? d.killLow : band === "mid" ? d.killMid : d.killHigh;
        djEngine.setDeckEq(id, band, val, killed);
        return {
          ...prev,
          [id]: {
            ...d,
            ...(band === "low" ? { eqLow: val } : band === "mid" ? { eqMid: val } : { eqHigh: val }),
          },
        };
      });
    },
    []
  );

  const handleDeckKillToggle = useCallback(
    (id: DeckId, band: "low" | "mid" | "high") => {
      setDecks((prev) => {
        const d = prev[id];
        const nextKill =
          band === "low" ? !d.killLow : band === "mid" ? !d.killMid : !d.killHigh;
        const val = band === "low" ? d.eqLow : band === "mid" ? d.eqMid : d.eqHigh;
        djEngine.setDeckEq(id, band, val, nextKill);
        return {
          ...prev,
          [id]: {
            ...d,
            ...(band === "low"
              ? { killLow: nextKill }
              : band === "mid"
                ? { killMid: nextKill }
                : { killHigh: nextKill }),
          },
        };
      });
    },
    []
  );

  const handleDeckFilterChange = useCallback((id: DeckId, val: number) => {
    djEngine.setDeckFilter(id, val);
    setDecks((prev) => ({ ...prev, [id]: { ...prev[id], filter: val } }));
  }, []);

  const handleDeckVolumeChange = useCallback((id: DeckId, val: number) => {
    djEngine.setDeckVolume(id, val);
    setDecks((prev) => ({ ...prev, [id]: { ...prev[id], volume: val } }));
  }, []);

  const handleDeckFxChange = useCallback(
    (id: DeckId, fxType: DeckFxType, enabled: boolean, wet: number) => {
      djEngine.setDeckFx(id, fxType, enabled, wet);
      setDecks((prev) => ({
        ...prev,
        [id]: { ...prev[id], fxType, fxEnabled: enabled, fxWet: wet },
      }));
    },
    []
  );

  const handleCrossfaderChange = useCallback((val: number) => {
    djEngine.setCrossfader(val);
    setMixer((prev) => ({ ...prev, crossfader: val }));
  }, []);

  const handleCrossfaderCurveChange = useCallback((curve: CrossfaderCurve) => {
    setMixer((prev) => {
      djEngine.setCrossfader(prev.crossfader, curve);
      return { ...prev, crossfaderCurve: curve };
    });
  }, []);

  const handleMasterVolumeChange = useCallback((val: number) => {
    djEngine.setMasterVolume(val);
    setMixer((prev) => ({ ...prev, masterVolume: val }));
  }, []);

  // --- SOUNDBOARD / BOTONERA HANDLERS ---

  const handleTriggerPad = useCallback((pad: SamplerPad) => {
    if (!pad.hasAudio) return;
    djEngine.triggerPad(pad.id, {
      mode: pad.mode,
      volume: pad.volume,
      presetId: pad.presetId,
    });
    if (pad.presetId && pad.duration === 1.0) {
      const dur = djEngine.ensurePresetPadBuffer(pad.id, pad.presetId);
      setPads((prev) =>
        prev.map((p) => (p.id === pad.id ? { ...p, duration: dur } : p))
      );
    }
  }, []);

  const handleReleasePad = useCallback((pad: SamplerPad) => {
    djEngine.releaseGatePad(pad.id);
  }, []);

  const handleTogglePausePad = useCallback((padId: string) => {
    djEngine.togglePausePad(padId);
  }, []);

  const handleStopPad = useCallback((padId: string) => {
    djEngine.stopPad(padId);
  }, []);

  const handleTogglePauseAllPads = useCallback(() => {
    const res = djEngine.togglePauseAllPads();
    if (res === "paused") {
      showToast("Botonera en pausa");
    } else if (res === "resumed") {
      showToast("Reproducción de botonera reanudada");
    }
  }, [showToast]);

  const handleStopAllPads = useCallback(() => {
    djEngine.stopAllPads();
  }, []);

  const handleReorderPads = useCallback(
    (bank: PadBankId, fromPadId: string, toPadId: string) => {
      if (fromPadId === toPadId) return;
      setPads((prev) => {
        const bankList = prev
          .filter((p) => p.bank === bank)
          .sort((a, b) => a.slotIndex - b.slotIndex);
        const fromIdx = bankList.findIndex((p) => p.id === fromPadId);
        const toIdx = bankList.findIndex((p) => p.id === toPadId);
        if (fromIdx === -1 || toIdx === -1) return prev;

        const reordered = [...bankList];
        const [moved] = reordered.splice(fromIdx, 1);
        reordered.splice(toIdx, 0, moved);

        const indexMap = new Map<string, number>();
        reordered.forEach((p, idx) => indexMap.set(p.id, idx));
        saveBankPadOrder(
          bank,
          reordered.map((p) => p.id)
        );

        return prev.map((p) => {
          if (p.bank !== bank) return p;
          const nextIdx = indexMap.get(p.id);
          if (nextIdx === undefined) return p;
          return {
            ...p,
            slotIndex: nextIdx,
            shortcutKey: PAD_SHORTCUT_KEYS[nextIdx] ?? p.shortcutKey,
          };
        });
      });
    },
    []
  );

  const handleSamplerVolumeChange = useCallback((val: number) => {
    djEngine.setSamplerVolume(val);
    setMixer((prev) => ({ ...prev, samplerVolume: val }));
  }, []);

  const handleSamplerFilterChange = useCallback((val: number) => {
    djEngine.setSamplerFilter(val);
    setMixer((prev) => ({ ...prev, samplerFilter: val }));
  }, []);

  const handleUploadPadAudio = useCallback(
    async (padId: string, file: File) => {
      try {
        const arrayBuf = await file.arrayBuffer();
        const duration = await djEngine.loadCustomPadAudio(padId, arrayBuf);
        customAudioDataRef.current.set(padId, arrayBuf);
        const cleanLabel = file.name.replace(/\.[^/.]+$/, "").slice(0, 18).toUpperCase();

        setPads((prev) =>
          prev.map((p) => {
            if (p.id !== padId) return p;
            const next: SamplerPad = {
              ...p,
              label: cleanLabel,
              sublabel: file.name,
              fileName: file.name,
              isCustom: true,
              presetId: undefined,
              duration,
              hasAudio: true,
            };
            void saveCustomPad({
              padId: next.id,
              label: next.label,
              sublabel: next.sublabel,
              color: next.color,
              mode: next.mode,
              volume: next.volume,
              fileName: next.fileName,
              audioData: arrayBuf,
            });
            return next;
          })
        );
        showToast(`Audio "${cleanLabel}" asignado al Pad ${padId}`);
      } catch {
        showToast("Formato de audio no compatible con este navegador.");
      }
    },
    [showToast]
  );

  const handleUpdatePadMeta = useCallback(
    (
      padId: string,
      updates: Partial<Pick<SamplerPad, "label" | "sublabel" | "color" | "mode" | "volume">>
    ) => {
      setPads((prev) =>
        prev.map((p) => {
          if (p.id !== padId) return p;
          const next = { ...p, ...updates };
          void saveCustomPad({
            padId: next.id,
            label: next.label,
            sublabel: next.sublabel,
            color: next.color,
            mode: next.mode,
            volume: next.volume,
            fileName: next.fileName,
            audioData: customAudioDataRef.current.get(padId),
          });
          return next;
        })
      );
    },
    []
  );

  const handleResetPad = useCallback(
    (padId: string) => {
      djEngine.clearPadAudio(padId);
      customAudioDataRef.current.delete(padId);
      void deleteCustomPad(padId);

      setPads((prev) =>
        prev.map((p) => {
          if (p.id !== padId) return p;
          const originalSlot = Number(p.id.split("-")[1]);
          const preset = DEFAULT_PAD_PRESETS.find(
            (pr) => pr.bank === p.bank && pr.slotIndex === originalSlot
          );
          if (preset) {
            return {
              ...p,
              label: preset.label,
              sublabel: preset.sublabel,
              color: preset.color,
              mode: preset.mode,
              volume: 1,
              isCustom: false,
              presetId: preset.presetId,
              fileName: undefined,
              duration: 1.0,
              hasAudio: true,
            };
          }
          return {
            ...p,
            label: `PAD ${p.bank}${p.slotIndex + 1}`,
            sublabel: "Arrastra audio",
            mode: "oneshot",
            volume: 1,
            isCustom: false,
            presetId: undefined,
            fileName: undefined,
            duration: 0,
            hasAudio: false,
          };
        })
      );
      showToast(`Pad ${padId} restaurado`);
    },
    [showToast]
  );

  // --- LIBRARY IMPORT ---

  const handleImportLibraryFiles = useCallback(
    (files: FileList | File[]) => {
      const list = Array.from(files).filter(
        (f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name)
      );
      if (list.length === 0) return;

      const added: TrackItem[] = list.map((file, idx) => ({
        id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: "Archivo Local",
        bpm: 0,
        duration: 0,
        genre: "Local MP3/WAV",
        musicalKey: "--",
        isDemo: false,
        file,
      }));

      setTracks((prev) => [...added, ...prev]);
      showToast(`${added.length} pista(s) importada(s) a tu librería`);
    },
    [showToast]
  );

  // --- LIVE MIX RECORDING ---

  const handleToggleRecording = useCallback(async () => {
    if (!mixer.isRecording) {
      const ok = djEngine.startRecording();
      if (ok) {
        setMixer((prev) => ({ ...prev, isRecording: true, recordingDuration: 0 }));
        showToast("Grabando mezcla Master + Botonera en vivo...");
      } else {
        showToast("Tu navegador no soporta grabación directa de audio.");
      }
    } else {
      const blob = await djEngine.stopRecording();
      setMixer((prev) => ({ ...prev, isRecording: false, recordingDuration: 0 }));
      if (blob && blob.size > 0) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `nexus-dj-mix-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
        showToast("Mezcla grabada y descargada correctamente.");
      }
    }
  }, [mixer.isRecording, showToast]);

  // --- GLOBAL KEYBOARD SHORTCUTS FOR BOTONERA ---

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape") {
        djEngine.stopAllPads();
        return;
      }

      if (!keyboardEnabled || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (pressedKeysRef.current.has(key)) return;

      const matchingPad = pads.find(
        (p) => p.bank === activeBank && p.shortcutKey === key
      );
      if (matchingPad && matchingPad.hasAudio) {
        e.preventDefault();
        pressedKeysRef.current.add(key);
        handleTriggerPad(matchingPad);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (!pressedKeysRef.current.has(key)) return;
      pressedKeysRef.current.delete(key);

      const matchingPad = pads.find(
        (p) => p.bank === activeBank && p.shortcutKey === key
      );
      if (matchingPad && matchingPad.mode === "gate") {
        handleReleasePad(matchingPad);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [activeBank, handleReleasePad, handleTriggerPad, keyboardEnabled, pads]);

  return (
    <div className="min-h-screen w-full bg-[#07080c] text-zinc-100 flex flex-col selection:bg-cyan-500/30">
      {/* Top Pro DJ Console Header Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/90 bg-[#0b0d14]/95 backdrop-blur-md px-3 sm:px-5 py-2.5">
        <div className="max-w-[1640px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-fuchsia-500 flex items-center justify-center text-black shadow-[0_0_16px_rgba(0,229,255,0.45)]">
              <DiscIcon size={19} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black tracking-widest uppercase text-white leading-none">
                  NEXUS <span className="text-cyan-400">DJ</span> PRO
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/40 text-[9px] font-mono font-bold text-cyan-300">
                  WEB AUDIO DSP
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-none mt-0.5 hidden sm:block">
                Estación Profesional de Mezcla 2-Decks &amp; Botonera de Audios en Vivo
              </p>
            </div>
          </div>

          {/* Center View Switcher (Consola Completa vs Botonera Pro) */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#07080c] border border-zinc-800">
            <button
              type="button"
              onClick={() => setViewMode("console")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                viewMode === "console"
                  ? "bg-zinc-800 text-white shadow border border-zinc-700"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <SlidersIcon size={14} />
              <span>Consola Completa</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("soundboard")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                viewMode === "soundboard"
                  ? "bg-fuchsia-600/30 text-fuchsia-200 shadow border border-fuchsia-500/60"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <GridIcon size={14} />
              <span>Modo Botonera Pro</span>
            </button>
          </div>

          {/* Right Live Actions: Master Record */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs font-bold transition-all cursor-pointer ${
                mixer.isRecording
                  ? "bg-red-600/25 border-red-500 text-red-200 shadow-[0_0_16px_rgba(239,68,68,0.5)]"
                  : "bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-300"
              }`}
              title="Grabar mezcla en vivo (Decks + Botonera) y descargar audio"
            >
              <RecordDotIcon
                size={10}
                className={mixer.isRecording ? "text-red-500 animate-pulse" : "text-red-500"}
              />
              <span>
                {mixer.isRecording
                  ? `REC ${formatRecTime(mixer.recordingDuration)}`
                  : "REC MIX"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Container */}
      <main className="flex-1 w-full max-w-[1640px] mx-auto px-3 sm:px-5 py-3.5 flex flex-col gap-3.5">
        {viewMode === "console" ? (
          <>
            {/* Top Hardware Row: DECK A | CENTRAL MIXER | DECK B */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
              <div className="lg:col-span-4 xl:col-span-4">
                <DeckPanel
                  deck={decks.A}
                  onTogglePlay={() => handleTogglePlay("A")}
                  onCueDown={() => handleCueDown("A")}
                  onCueUp={() => handleCueUp("A")}
                  onSync={() => handleSync("A")}
                  onSeek={(t) => handleSeek("A", t)}
                  onScrub={(d) => handleScrub("A", d)}
                  onPitchBend={(m) => handlePitchBend("A", m)}
                  onPitchChange={(p) => handlePitchChange("A", p)}
                  onPitchRangeToggle={() => handlePitchRangeToggle("A")}
                  onToggleLoop={(b) => handleToggleLoop("A", b)}
                  onTriggerHotCue={(i) => handleTriggerHotCue("A", i)}
                  onClearHotCue={(i) => handleClearHotCue("A", i)}
                  onLoadFile={(f) => void handleLoadLocalFileToDeck("A", f)}
                />
              </div>

              <div className="lg:col-span-4 xl:col-span-4">
                <MixerPanel
                  deckA={decks.A}
                  deckB={decks.B}
                  mixer={mixer}
                  meters={meters}
                  onDeckGainChange={handleDeckGainChange}
                  onDeckEqChange={handleDeckEqChange}
                  onDeckKillToggle={handleDeckKillToggle}
                  onDeckFilterChange={handleDeckFilterChange}
                  onDeckVolumeChange={handleDeckVolumeChange}
                  onDeckFxChange={handleDeckFxChange}
                  onCrossfaderChange={handleCrossfaderChange}
                  onCrossfaderCurveChange={handleCrossfaderCurveChange}
                  onMasterVolumeChange={handleMasterVolumeChange}
                />
              </div>

              <div className="lg:col-span-4 xl:col-span-4">
                <DeckPanel
                  deck={decks.B}
                  onTogglePlay={() => handleTogglePlay("B")}
                  onCueDown={() => handleCueDown("B")}
                  onCueUp={() => handleCueUp("B")}
                  onSync={() => handleSync("B")}
                  onSeek={(t) => handleSeek("B", t)}
                  onScrub={(d) => handleScrub("B", d)}
                  onPitchBend={(m) => handlePitchBend("B", m)}
                  onPitchChange={(p) => handlePitchChange("B", p)}
                  onPitchRangeToggle={() => handlePitchRangeToggle("B")}
                  onToggleLoop={(b) => handleToggleLoop("B", b)}
                  onTriggerHotCue={(i) => handleTriggerHotCue("B", i)}
                  onClearHotCue={(i) => handleClearHotCue("B", i)}
                  onLoadFile={(f) => void handleLoadLocalFileToDeck("B", f)}
                />
              </div>
            </div>

            {/* Middle Row: Pro DJ Botonera de Audios (Sampler / Soundboard) */}
            <Soundboard
              pads={pads}
              activeBank={activeBank}
              padStatuses={padStatuses}
              keyboardEnabled={keyboardEnabled}
              samplerVolume={mixer.samplerVolume}
              samplerFilter={mixer.samplerFilter}
              samplerLevel={meters.sampler}
              onBankChange={setActiveBank}
              onToggleKeyboard={() => setKeyboardEnabled((v) => !v)}
              onTriggerPad={handleTriggerPad}
              onReleasePad={handleReleasePad}
              onTogglePausePad={handleTogglePausePad}
              onStopPad={handleStopPad}
              onTogglePauseAll={handleTogglePauseAllPads}
              onStopAll={handleStopAllPads}
              onReorderPads={handleReorderPads}
              onSamplerVolumeChange={handleSamplerVolumeChange}
              onSamplerFilterChange={handleSamplerFilterChange}
              onUploadPadAudio={(id, f) => void handleUploadPadAudio(id, f)}
              onUpdatePadMeta={handleUpdatePadMeta}
              onResetPad={handleResetPad}
            />

            {/* Bottom Row: Crate / Track Library */}
            <TrackLibrary
              tracks={tracks}
              loadedDeckAId={decks.A.track?.id ?? null}
              loadedDeckBId={decks.B.track?.id ?? null}
              onLoadToDeck={(id, tr) => void handleLoadTrackToDeck(id, tr)}
              onImportFiles={handleImportLibraryFiles}
            />
          </>
        ) : (
          /* EXPANDED BOTONERA PRO MODE + MINI DUAL-DECK TRANSPORT BAR */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(["A", "B"] as const).map((id) => {
                const d = decks[id];
                const accent = id === "A" ? "#00e5ff" : "#ff6b00";
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#12151f] border border-zinc-800"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePlay(id)}
                        disabled={!d.track}
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 cursor-pointer transition-all ${
                          d.isPlaying
                            ? "bg-emerald-500 text-black border-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.7)]"
                            : "bg-zinc-900 text-emerald-400 border-emerald-500/60"
                        }`}
                      >
                        {d.isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} className="ml-0.5" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-black" style={{ color: accent }}>
                            DECK {id}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {d.track?.title ?? "Sin pista"}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-400">
                          {d.bpm.toFixed(1)} BPM • Vol {Math.round(d.volume * 100)}%
                        </div>
                      </div>
                    </div>
                    <input
                      type="range"
                      aria-label={`Volumen rápido Deck ${id}`}
                      min={0}
                      max={1}
                      step={0.01}
                      value={d.volume}
                      onChange={(e) => handleDeckVolumeChange(id, parseFloat(e.target.value))}
                      className="w-24 accent-cyan-400 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>

            <Soundboard
              pads={pads}
              activeBank={activeBank}
              padStatuses={padStatuses}
              keyboardEnabled={keyboardEnabled}
              samplerVolume={mixer.samplerVolume}
              samplerFilter={mixer.samplerFilter}
              samplerLevel={meters.sampler}
              expanded
              onBankChange={setActiveBank}
              onToggleKeyboard={() => setKeyboardEnabled((v) => !v)}
              onTriggerPad={handleTriggerPad}
              onReleasePad={handleReleasePad}
              onTogglePausePad={handleTogglePausePad}
              onStopPad={handleStopPad}
              onTogglePauseAll={handleTogglePauseAllPads}
              onStopAll={handleStopAllPads}
              onReorderPads={handleReorderPads}
              onSamplerVolumeChange={handleSamplerVolumeChange}
              onSamplerFilterChange={handleSamplerFilterChange}
              onUploadPadAudio={(id, f) => void handleUploadPadAudio(id, f)}
              onUpdatePadMeta={handleUpdatePadMeta}
              onResetPad={handleResetPad}
            />

            <TrackLibrary
              tracks={tracks}
              loadedDeckAId={decks.A.track?.id ?? null}
              loadedDeckBId={decks.B.track?.id ?? null}
              onLoadToDeck={(id, tr) => void handleLoadTrackToDeck(id, tr)}
              onImportFiles={handleImportLibraryFiles}
            />
          </>
        )}
      </main>

      {/* Floating Hardware Status Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#131722]/95 border border-cyan-500/60 text-xs font-semibold text-cyan-100 shadow-[0_8px_28px_rgba(0,0,0,0.8)] backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
