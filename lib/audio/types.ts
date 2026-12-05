export type DeckId = "A" | "B";

export type PadTriggerMode = "oneshot" | "gate" | "loop";

export type PadBankId = "A" | "B" | "C" | "D";

export type CrossfaderCurve = "smooth" | "cut";

export type DeckFxType = "echo" | "flanger" | "filterSweep";

export interface WaveformData {
  /** Normalized peak amplitudes (0..1) for overall waveform */
  peaks: Float32Array;
  /** Low frequency energy (0..1) per bin */
  lows: Float32Array;
  /** Mid frequency energy (0..1) per bin */
  mids: Float32Array;
  /** High frequency energy (0..1) per bin */
  highs: Float32Array;
  length: number;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  duration: number;
  genre: string;
  musicalKey: string;
  isDemo?: boolean;
  demoPresetId?: string;
  file?: File;
  buffer?: AudioBuffer;
  waveform?: WaveformData;
}

export interface HotCue {
  index: number;
  time: number | null;
  color: string;
  label: string;
}

export interface DeckState {
  id: DeckId;
  track: TrackItem | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  bpm: number;
  baseBpm: number;
  pitchPercent: number; // -16 to +16
  pitchRange: 8 | 16;
  cuePoint: number;
  isCuePreviewing: boolean;
  hotCues: HotCue[];
  loopActive: boolean;
  loopBeats: number; // 0.5, 1, 2, 4, 8, 16
  loopStart: number;
  loopEnd: number;
  // Mixer controls for this deck
  gain: number; // 0..1.5 (default 1)
  eqLow: number; // -1..1 (0 = center)
  eqMid: number; // -1..1
  eqHigh: number; // -1..1
  killLow: boolean;
  killMid: boolean;
  killHigh: boolean;
  filter: number; // -1 (LPF) .. 0 (OFF) .. +1 (HPF)
  volume: number; // 0..1 channel fader
  fxType: DeckFxType;
  fxWet: number; // 0..1
  fxEnabled: boolean;
  syncActive: boolean;
  jogAngle: number; // degrees for spinning platter
}

export interface SamplerPad {
  id: string;
  bank: PadBankId;
  slotIndex: number; // 0..15
  label: string;
  sublabel?: string;
  color: string; // hex accent
  mode: PadTriggerMode;
  volume: number; // 0..1.5
  shortcutKey: string;
  isCustom: boolean;
  presetId?: string;
  fileName?: string;
  duration: number;
  hasAudio: boolean;
}

export interface PadPlaybackStatus {
  isPlaying: boolean;
  isPaused: boolean;
  progress: number; // 0..1
  startedAt: number;
}

export interface MixerState {
  crossfader: number; // -1 (A) .. 0 (Center) .. +1 (B)
  crossfaderCurve: CrossfaderCurve;
  masterVolume: number; // 0..1.2
  samplerVolume: number; // 0..1.2
  samplerFilter: number; // -1..1
  isRecording: boolean;
  recordingDuration: number;
}

export interface MeterLevels {
  deckA: number; // 0..1
  deckB: number; // 0..1
  masterL: number; // 0..1
  masterR: number; // 0..1
  sampler: number; // 0..1
}
