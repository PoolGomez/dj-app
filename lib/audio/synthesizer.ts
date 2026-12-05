import type { PadBankId, PadTriggerMode, SamplerPad, TrackItem, WaveformData } from "./types";

export const PAD_SHORTCUT_KEYS = [
  "1", "2", "3", "4",
  "Q", "W", "E", "R",
  "A", "S", "D", "F",
  "Z", "X", "C", "V",
];

export const HOT_CUE_COLORS = [
  "#00e5ff",
  "#ff6b00",
  "#00e676",
  "#e040fb",
  "#ffea00",
  "#ff1744",
  "#2979ff",
  "#1de9b6",
];

export interface DemoTrackPreset {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  genre: string;
  musicalKey: string;
  bars: number;
}

export const DEMO_TRACK_PRESETS: DemoTrackPreset[] = [
  {
    id: "tech-house-128",
    title: "Midnight Pulse (Club Mix)",
    artist: "NEXUS STUDIO",
    bpm: 128,
    genre: "Tech House",
    musicalKey: "8A",
    bars: 16,
  },
  {
    id: "deep-melodic-124",
    title: "Neon Horizon (Extended)",
    artist: "SOLARIS PRO",
    bpm: 124,
    genre: "Melodic Techno",
    musicalKey: "6A",
    bars: 16,
  },
  {
    id: "peak-techno-132",
    title: "Warehouse Drive 909",
    artist: "KINETIC LAB",
    bpm: 132,
    genre: "Peak Techno",
    musicalKey: "11A",
    bars: 16,
  },
  {
    id: "urban-dembow-100",
    title: "Fuego Nocturno (DJ Tool)",
    artist: "RITMO LATINO",
    bpm: 100,
    genre: "Reggaeton / Urban",
    musicalKey: "4A",
    bars: 16,
  },
];

export interface PadPresetMeta {
  presetId: string;
  bank: PadBankId;
  slotIndex: number;
  label: string;
  sublabel: string;
  color: string;
  mode: PadTriggerMode;
}

export const DEFAULT_PAD_PRESETS: PadPresetMeta[] = [
  // BANK A — DJ FX & DROPS
  { presetId: "airhorn", bank: "A", slotIndex: 0, label: "AIR HORN", sublabel: "Classic Club", color: "#ff2e55", mode: "oneshot" },
  { presetId: "siren", bank: "A", slotIndex: 1, label: "DUB SIREN", sublabel: "Hold / Gate", color: "#ff6b00", mode: "gate" },
  { presetId: "laser", bank: "A", slotIndex: 2, label: "LASER ZAP", sublabel: "Sci-Fi FX", color: "#00e5ff", mode: "oneshot" },
  { presetId: "riser", bank: "A", slotIndex: 3, label: "RISER UP", sublabel: "Tension Build", color: "#a855f7", mode: "oneshot" },
  { presetId: "subdrop", bank: "A", slotIndex: 4, label: "SUB DROP", sublabel: "808 Impact", color: "#ef4444", mode: "oneshot" },
  { presetId: "scratch", bank: "A", slotIndex: 5, label: "SCRATCH", sublabel: "Vinyl Chirp", color: "#f59e0b", mode: "oneshot" },
  { presetId: "clapcrowd", bank: "A", slotIndex: 6, label: "ARENA CLAP", sublabel: "Reverb Hit", color: "#10b981", mode: "oneshot" },
  { presetId: "crash", bank: "A", slotIndex: 7, label: "CRASH FX", sublabel: "Cymbal Hit", color: "#38bdf8", mode: "oneshot" },
  { presetId: "hornstab", bank: "A", slotIndex: 8, label: "RAVE STAB", sublabel: "Brass Chord", color: "#ec4899", mode: "oneshot" },
  { presetId: "vocalhey", bank: "A", slotIndex: 9, label: "CROWD HEY!", sublabel: "Chant FX", color: "#facc15", mode: "oneshot" },
  { presetId: "rewind", bank: "A", slotIndex: 10, label: "SPINBACK", sublabel: "Wheel Up", color: "#fb923c", mode: "oneshot" },
  { presetId: "boom", bank: "A", slotIndex: 11, label: "CINE BOOM", sublabel: "Deep Impact", color: "#dc2626", mode: "oneshot" },
  { presetId: "alarm", bank: "A", slotIndex: 12, label: "KLAKSON", sublabel: "Rave Alarm", color: "#f43f5e", mode: "gate" },
  { presetId: "sweepdown", bank: "A", slotIndex: 13, label: "DOWNLIFTER", sublabel: "Transition", color: "#6366f1", mode: "oneshot" },
  { presetId: "wobble", bank: "A", slotIndex: 14, label: "BASS WOB", sublabel: "Dubstep Hit", color: "#14b8a6", mode: "oneshot" },
  { presetId: "chime", bank: "A", slotIndex: 15, label: "SPARKLE", sublabel: "Intro Chime", color: "#22d3ee", mode: "oneshot" },

  // BANK B — DRUMS, PERC & LOOPS (128 BPM)
  { presetId: "kick909", bank: "B", slotIndex: 0, label: "KICK 909", sublabel: "Punchy", color: "#ef4444", mode: "oneshot" },
  { presetId: "snare909", bank: "B", slotIndex: 1, label: "SNARE 909", sublabel: "Crisp", color: "#f97316", mode: "oneshot" },
  { presetId: "clap808", bank: "B", slotIndex: 2, label: "CLAP 808", sublabel: "Classic", color: "#facc15", mode: "oneshot" },
  { presetId: "hatclosed", bank: "B", slotIndex: 3, label: "HAT CLOSED", sublabel: "Tight", color: "#22d3ee", mode: "oneshot" },
  { presetId: "hatopen", bank: "B", slotIndex: 4, label: "HAT OPEN", sublabel: "Offbeat", color: "#38bdf8", mode: "oneshot" },
  { presetId: "rimshot", bank: "B", slotIndex: 5, label: "RIMSHOT", sublabel: "Perc", color: "#a855f7", mode: "oneshot" },
  { presetId: "cowbell", bank: "B", slotIndex: 6, label: "COWBELL", sublabel: "808 Tone", color: "#ec4899", mode: "oneshot" },
  { presetId: "tomlow", bank: "B", slotIndex: 7, label: "TOM LOW", sublabel: "Tribal", color: "#fb923c", mode: "oneshot" },
  { presetId: "conga", bank: "B", slotIndex: 8, label: "CONGA HIT", sublabel: "Latin Perc", color: "#10b981", mode: "oneshot" },
  { presetId: "shaker", bank: "B", slotIndex: 9, label: "SHAKER", sublabel: "Groove", color: "#14b8a6", mode: "oneshot" },
  { presetId: "bassstab", bank: "B", slotIndex: 10, label: "HOUSE BASS", sublabel: "Organ M1", color: "#3b82f6", mode: "oneshot" },
  { presetId: "acid303", bank: "B", slotIndex: 11, label: "ACID 303", sublabel: "Squawk", color: "#84cc16", mode: "oneshot" },
  { presetId: "chordhouse", bank: "B", slotIndex: 12, label: "DEEP CHORD", sublabel: "Minor 7th", color: "#8b5cf6", mode: "oneshot" },
  { presetId: "snareroll", bank: "B", slotIndex: 13, label: "SNARE ROLL", sublabel: "Drop Build", color: "#f43f5e", mode: "oneshot" },
  { presetId: "loop128", bank: "B", slotIndex: 14, label: "TOP LOOP", sublabel: "128 BPM Loop", color: "#00e5ff", mode: "loop" },
  { presetId: "kickloop128", bank: "B", slotIndex: 15, label: "BEAT LOOP", sublabel: "128 BPM Loop", color: "#00e676", mode: "loop" },
];

export function createInitialPads(): SamplerPad[] {
  const banks: PadBankId[] = ["A", "B", "C", "D"];
  const pads: SamplerPad[] = [];

  for (const bank of banks) {
    for (let slotIndex = 0; slotIndex < 16; slotIndex++) {
      const preset = DEFAULT_PAD_PRESETS.find(
        (p) => p.bank === bank && p.slotIndex === slotIndex
      );
      const id = `${bank}-${slotIndex}`;
      if (preset) {
        pads.push({
          id,
          bank,
          slotIndex,
          label: preset.label,
          sublabel: preset.sublabel,
          color: preset.color,
          mode: preset.mode,
          volume: 1,
          shortcutKey: PAD_SHORTCUT_KEYS[slotIndex],
          isCustom: false,
          presetId: preset.presetId,
          duration: 1.0,
          hasAudio: true,
        });
      } else {
        const defaultColors = ["#00e5ff", "#ff6b00", "#a855f7", "#10b981"];
        pads.push({
          id,
          bank,
          slotIndex,
          label: `PAD ${bank}${slotIndex + 1}`,
          sublabel: "Arrastra audio",
          color: defaultColors[Math.floor(slotIndex / 4) % defaultColors.length],
          mode: "oneshot",
          volume: 1,
          shortcutKey: PAD_SHORTCUT_KEYS[slotIndex],
          isCustom: false,
          duration: 0,
          hasAudio: false,
        });
      }
    }
  }
  return pads;
}

export function createInitialDemoTracks(): TrackItem[] {
  return DEMO_TRACK_PRESETS.map((p) => ({
    id: `demo-${p.id}`,
    title: p.title,
    artist: p.artist,
    bpm: p.bpm,
    duration: (p.bars * 4 * 60) / p.bpm,
    genre: p.genre,
    musicalKey: p.musicalKey,
    isDemo: true,
    demoPresetId: p.id,
  }));
}

/** Simple deterministic pseudo-random generator for clean noise synthesis */
function createNoise(seed = 1337) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
}

/** Synthesize any built-in soundboard pad into a crisp stereo AudioBuffer */
export function synthesizePadSound(
  ctx: BaseAudioContext,
  presetId: string
): AudioBuffer {
  const sr = ctx.sampleRate;
  const rand = createNoise(presetId.split("").reduce((a, c) => a + c.charCodeAt(0), 17));

  const makeBuffer = (sec: number) => ctx.createBuffer(2, Math.max(1, Math.floor(sr * sec)), sr);

  switch (presetId) {
    case "airhorn": {
      const dur = 1.65;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const freqs = [392, 493.88, 587.33, 783.99, 788.5]; // detuned G major horn stack
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        // Classic triple-stutter DJ airhorn envelope or long blast
        let env = 0;
        if (t < 0.14) env = Math.min(1, t / 0.008) * (1 - t / 0.16);
        else if (t >= 0.17 && t < 0.31) env = Math.min(1, (t - 0.17) / 0.008) * (1 - (t - 0.17) / 0.16);
        else if (t >= 0.34) {
          const dt = t - 0.34;
          env = Math.min(1, dt / 0.01) * Math.exp(-dt * 1.65);
        }
        const pitchBend = t >= 0.34 ? 1 - 0.018 * Math.min(1, (t - 0.34) / 1.0) : 1 + 0.015 * Math.exp(-t * 30);
        let sigL = 0;
        let sigR = 0;
        for (let f = 0; f < freqs.length; f++) {
          const freq = freqs[f] * pitchBend;
          const phase = 2 * Math.PI * freq * t;
          // Sawtooth-ish brassy harmonic sum
          const s = Math.sin(phase) + 0.55 * Math.sin(2 * phase) + 0.3 * Math.sin(3 * phase) + 0.18 * Math.sin(4 * phase);
          sigL += s * (f % 2 === 0 ? 0.25 : 0.18);
          sigR += s * (f % 2 === 0 ? 0.18 : 0.25);
        }
        // Soft saturation
        L[i] = Math.tanh(sigL * env * 1.45) * 0.85;
        R[i] = Math.tanh(sigR * env * 1.45) * 0.85;
      }
      return buf;
    }

    case "siren": {
      const dur = 2.4;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const lfo = Math.sin(2 * Math.PI * 3.8 * t);
        const freq = 660 + 290 * lfo;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.min(1, t / 0.015) * (t > dur - 0.15 ? (dur - t) / 0.15 : 1);
        const wave = Math.tanh((Math.sin(phase) + 0.4 * Math.sin(2 * phase)) * 1.6);
        // Subtle stereo delay bounce
        const echoIdx = Math.max(0, i - Math.floor(sr * 0.16));
        L[i] = (wave * 0.65 + (i > 0 ? L[echoIdx] * 0.32 : 0)) * env;
        R[i] = (wave * 0.55 + (i > 0 ? R[echoIdx] * 0.42 : 0)) * env;
      }
      return buf;
    }

    case "laser": {
      const dur = 0.65;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const freq = 3200 * Math.exp(-t * 11) + 120;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.exp(-t * 4.5);
        const val = Math.tanh((Math.sin(phase) + 0.5 * Math.sin(2 * phase)) * 1.8) * env * 0.8;
        L[i] = val;
        R[i] = val * 0.96;
      }
      return buf;
    }

    case "riser": {
      const dur = 3.5;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase1 = 0;
      let phase2 = 0;
      let lp = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const p = t / dur;
        const freq = 140 * Math.pow(12, p);
        phase1 += (2 * Math.PI * freq) / sr;
        phase2 += (2 * Math.PI * freq * 1.008) / sr;
        const n = rand();
        const alpha = 0.02 + p * 0.45;
        lp = lp + alpha * (n - lp);
        const noise = n - lp * (1 - p);
        const env = Math.pow(p, 1.35) * (t > dur - 0.06 ? (dur - t) / 0.06 : 1);
        const synth = (Math.sin(phase1) + Math.sin(phase2)) * 0.32;
        const pan = Math.sin(t * 9) * 0.35;
        L[i] = (synth + noise * 0.45) * env * (0.85 - pan);
        R[i] = (synth + noise * 0.45) * env * (0.85 + pan);
      }
      return buf;
    }

    case "subdrop": {
      const dur = 1.9;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const freq = 135 * Math.exp(-t * 3.1) + 28;
        phase += (2 * Math.PI * freq) / sr;
        const click = t < 0.015 ? Math.sin(2 * Math.PI * 1600 * t) * Math.exp(-t * 180) * 0.45 : 0;
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 1.45);
        const val = Math.tanh((Math.sin(phase) * 1.4 + click) * env) * 0.92;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "scratch": {
      const dur = 0.48;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        // Baby scratch forward-back-forward
        const speed = Math.sin(2 * Math.PI * 4.2 * t);
        const freq = 260 + Math.abs(speed) * 950;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.sin(Math.PI * (t / dur)) * (0.4 + 0.6 * Math.abs(speed));
        const val = Math.tanh((Math.sin(phase) * 0.7 + Math.sin(phase * 2.5) * 0.4 + rand() * 0.2) * 1.5) * env * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "clapcrowd": {
      const dur = 1.25;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let bpL = 0;
      let bpR = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        // Multi-burst clap transient + big hall reverb tail
        let env = 0;
        if (t < 0.012) env = 1;
        else if (t >= 0.018 && t < 0.03) env = 0.9;
        else if (t >= 0.036 && t < 0.05) env = 0.95;
        else if (t >= 0.05) env = Math.exp(-(t - 0.05) * 3.8);
        const nL = rand();
        const nR = rand();
        bpL = bpL * 0.72 + nL * 0.28;
        bpR = bpR * 0.72 + nR * 0.28;
        L[i] = (nL - bpL * 0.4) * env * 0.82;
        R[i] = (nR - bpR * 0.4) * env * 0.82;
      }
      return buf;
    }

    case "crash": {
      const dur = 2.1;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const freqs = [312, 468, 631, 895, 1340, 2110];
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 2.1);
        let metal = 0;
        for (let k = 0; k < freqs.length; k++) {
          metal += Math.sign(Math.sin(2 * Math.PI * freqs[k] * t)) * 0.12;
        }
        const nL = rand() * 0.65 + metal * 0.35;
        const nR = rand() * 0.65 + metal * 0.35;
        L[i] = nL * env * 0.75;
        R[i] = nR * env * 0.75;
      }
      return buf;
    }

    case "hornstab": {
      const dur = 0.85;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      // Iconic rave minor 9th chord stab
      const notes = [220, 261.63, 329.63, 392, 493.88];
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 4.2);
        let sL = 0;
        let sR = 0;
        for (let n = 0; n < notes.length; n++) {
          const f = notes[n];
          const sawL = ((t * f) % 1) * 2 - 1;
          const sawR = ((t * (f * 1.006)) % 1) * 2 - 1;
          sL += sawL * 0.22;
          sR += sawR * 0.22;
        }
        L[i] = Math.tanh(sL * 1.4) * env * 0.82;
        R[i] = Math.tanh(sR * 1.4) * env * 0.82;
      }
      return buf;
    }

    case "vocalhey": {
      const dur = 0.52;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      // Formant-like energetic "HEY!" crowd burst
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.02) * Math.exp(-t * 5.2);
        const f0 = 210 * (1 + 0.14 * Math.exp(-t * 14));
        const glottal = Math.sin(2 * Math.PI * f0 * t) + 0.5 * Math.sin(4 * Math.PI * f0 * t);
        const f1 = Math.sin(2 * Math.PI * 680 * t) * 0.5;
        const f2 = Math.sin(2 * Math.PI * 1920 * t) * 0.35;
        const breath = rand() * 0.35 * Math.exp(-t * 8);
        const val = Math.tanh((glottal * (0.6 + f1 + f2) + breath) * 1.3) * env * 0.8;
        L[i] = val;
        R[i] = val * 0.95;
      }
      return buf;
    }

    case "rewind": {
      const dur = 1.05;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const p = t / dur;
        // Rapidly accelerating backward pitch spin + vinyl zip
        const freq = 220 + 2600 * Math.pow(p, 1.8);
        phase += (2 * Math.PI * freq) / sr;
        const wobble = 0.65 + 0.35 * Math.sin(2 * Math.PI * (12 + 30 * p) * t);
        const env = Math.min(1, t / 0.02) * (1 - Math.pow(p, 3));
        const val = (Math.sin(phase) * 0.6 + Math.sin(phase * 1.5) * 0.3 + rand() * 0.2) * wobble * env * 0.8;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "boom": {
      const dur = 1.6;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const freq = 95 * Math.exp(-t * 5.5) + 34;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.min(1, t / 0.003) * Math.exp(-t * 2.2);
        const crunch = rand() * Math.exp(-t * 18) * 0.55;
        const val = Math.tanh((Math.sin(phase) * 1.7 + crunch) * env) * 0.92;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "alarm": {
      const dur = 1.8;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const cycle = (t * 4) % 1;
        const freq = cycle < 0.5 ? 880 : 660;
        phase += (2 * Math.PI * freq) / sr;
        const gate = cycle < 0.42 || (cycle >= 0.5 && cycle < 0.92) ? 1 : 0.1;
        const val = Math.tanh(Math.sin(phase) * 2.2) * gate * 0.72;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "sweepdown": {
      const dur = 2.4;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let lp = 0;
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const p = 1 - t / dur;
        const alpha = 0.015 + p * p * 0.55;
        const n = rand();
        lp = lp + alpha * (n - lp);
        phase += (2 * Math.PI * (120 + 1100 * p * p)) / sr;
        const env = Math.min(1, t / 0.02) * Math.pow(p, 1.2);
        const val = (lp * 0.7 + Math.sin(phase) * 0.25) * env * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "wobble": {
      const dur = 1.1;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const lfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * 6 * t);
        const freq = 55;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 1.8);
        const mod = Math.sin(phase + 4.5 * lfo * Math.sin(2 * phase));
        const val = Math.tanh(mod * (1 + lfo * 1.8)) * env * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "chime": {
      const dur = 1.6;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const freqs = [1046.5, 1318.5, 1568, 2093, 2637];
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        let sL = 0;
        let sR = 0;
        for (let k = 0; k < freqs.length; k++) {
          const delay = k * 0.055;
          if (t >= delay) {
            const dt = t - delay;
            const e = Math.exp(-dt * 3.2);
            const v = Math.sin(2 * Math.PI * freqs[k] * dt) * e * 0.26;
            sL += v * (k % 2 === 0 ? 1 : 0.6);
            sR += v * (k % 2 === 0 ? 0.6 : 1);
          }
        }
        L[i] = sL;
        R[i] = sR;
      }
      return buf;
    }

    // BANK B — DRUMS & SYNTHS
    case "kick909": {
      const dur = 0.45;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const freq = 180 * Math.exp(-t * 38) + 48;
        phase += (2 * Math.PI * freq) / sr;
        const env = Math.exp(-t * 8.5);
        const click = t < 0.008 ? rand() * (1 - t / 0.008) * 0.35 : 0;
        const val = Math.tanh((Math.sin(phase) * 1.45 + click) * env) * 0.95;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "snare909": {
      const dur = 0.35;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const body = Math.sin(2 * Math.PI * (210 * Math.exp(-t * 18) + 145) * t) * Math.exp(-t * 16);
        const snap = rand() * Math.exp(-t * 12);
        const val = Math.tanh((body * 0.7 + snap * 0.75) * 1.2) * 0.88;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "clap808": {
      const dur = 0.38;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const env =
          (t < 0.008 ? 1 : 0) +
          (t >= 0.011 && t < 0.019 ? 0.9 : 0) +
          (t >= 0.022 && t < 0.03 ? 0.95 : 0) +
          (t >= 0.03 ? Math.exp(-(t - 0.03) * 13) : 0);
        const val = rand() * Math.min(1, env) * 0.8;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "hatclosed": {
      const dur = 0.1;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let prev = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const n = rand();
        const hp = n - prev * 0.88;
        prev = n;
        const val = hp * Math.exp(-t * 48) * 0.72;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "hatopen": {
      const dur = 0.45;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let prev = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const n = rand();
        const hp = n - prev * 0.85;
        prev = n;
        const val = hp * Math.exp(-t * 8.5) * 0.65;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "rimshot": {
      const dur = 0.12;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const s = (Math.sin(2 * Math.PI * 1680 * t) * 0.6 + Math.sin(2 * Math.PI * 480 * t) * 0.5) * Math.exp(-t * 45);
        L[i] = Math.tanh(s * 1.8) * 0.8;
        R[i] = L[i];
      }
      return buf;
    }

    case "cowbell": {
      const dur = 0.32;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const sq1 = Math.sign(Math.sin(2 * Math.PI * 545 * t));
        const sq2 = Math.sign(Math.sin(2 * Math.PI * 815 * t));
        const val = (sq1 + sq2) * 0.32 * Math.exp(-t * 14);
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "tomlow": {
      const dur = 0.42;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        phase += (2 * Math.PI * (140 * Math.exp(-t * 10) + 82)) / sr;
        const val = Math.sin(phase) * Math.exp(-t * 7.5) * 0.9;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "conga": {
      const dur = 0.3;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let phase = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        phase += (2 * Math.PI * (340 * Math.exp(-t * 18) + 215)) / sr;
        const val = Math.sin(phase) * Math.exp(-t * 11) * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "shaker": {
      const dur = 0.14;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let prev = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const n = rand();
        const hp = n - prev * 0.9;
        prev = n;
        const env = Math.sin(Math.PI * (t / dur)) * Math.exp(-t * 12);
        L[i] = hp * env * 0.7;
        R[i] = hp * env * 0.7;
      }
      return buf;
    }

    case "bassstab": {
      const dur = 0.45;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const f = 110;
        const env = Math.min(1, t / 0.005) * Math.exp(-t * 7.5);
        // Classic M1 organ house bass harmonics (1, 2, 3, 4)
        const sig =
          Math.sin(2 * Math.PI * f * t) +
          0.65 * Math.sin(2 * Math.PI * f * 2 * t) +
          0.45 * Math.sin(2 * Math.PI * f * 3 * t) +
          0.25 * Math.sin(2 * Math.PI * f * 4 * t);
        const val = Math.tanh(sig * 0.9) * env * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "acid303": {
      const dur = 0.4;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let y1 = 0;
      let y2 = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const saw = ((t * 110) % 1) * 2 - 1;
        const cutoff = 0.06 + 0.55 * Math.exp(-t * 12);
        const fb = 0.65;
        y1 += cutoff * (saw - y1 + fb * (y1 - y2));
        y2 += cutoff * (y1 - y2);
        const env = Math.exp(-t * 6.5);
        const val = Math.tanh(y2 * 2.2) * env * 0.85;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "chordhouse": {
      const dur = 0.9;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const notes = [261.63, 311.13, 392, 466.16]; // C minor 7
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.012) * Math.exp(-t * 3.8);
        let sL = 0;
        let sR = 0;
        for (let k = 0; k < notes.length; k++) {
          sL += Math.sin(2 * Math.PI * notes[k] * t) * 0.25;
          sR += Math.sin(2 * Math.PI * notes[k] * 1.004 * t) * 0.25;
        }
        L[i] = sL * env * 0.9;
        R[i] = sR * env * 0.9;
      }
      return buf;
    }

    case "snareroll": {
      const dur = 1.875; // 1 bar at 128 BPM
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const stepDur = dur / 16;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const progress = t / dur;
        const subdiv = progress > 0.75 ? stepDur / 2 : stepDur;
        const localT = t % subdiv;
        const env = Math.exp(-localT * 32) * (0.35 + 0.65 * progress);
        const body = Math.sin(2 * Math.PI * (200 + 80 * progress) * localT) * 0.4;
        const val = (body + rand() * 0.7) * env * 0.82;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }

    case "loop128": {
      // 2-bar crisp percussion top loop at 128 BPM
      const beatSec = 60 / 128;
      const dur = beatSec * 8;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let prev = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const beatPos = (t / beatSec) % 4;
        const stepPos = (t / (beatSec / 4)) % 16;
        const stepLocal = (t % (beatSec / 4));
        const n = rand();
        const hp = n - prev * 0.88;
        prev = n;

        // Offbeat open hat on every .5 beat
        const offHatDist = ((beatPos + 0.5) % 1) * beatSec;
        const openHat = hp * Math.exp(-offHatDist * 14) * 0.42;

        // 16th shaker groove
        const shakerAmp = Math.floor(stepPos) % 2 === 0 ? 0.22 : 0.14;
        const shaker = hp * Math.exp(-stepLocal * 42) * shakerAmp;

        // Clap on beats 1 and 3
        let clap = 0;
        const clapBeat = (beatPos - 1 + 4) % 2;
        if (clapBeat < 0.35) {
          clap = rand() * Math.exp(-(clapBeat * beatSec) * 18) * 0.45;
        }

        L[i] = Math.tanh((openHat + shaker + clap) * 1.1) * 0.82;
        R[i] = Math.tanh((openHat * 0.92 + shaker * 1.08 + clap) * 1.1) * 0.82;
      }
      return buf;
    }

    case "kickloop128":
    default: {
      // 2-bar punchy 128 BPM house beat loop
      const beatSec = 60 / 128;
      const dur = beatSec * 8;
      const buf = makeBuffer(dur);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      let prev = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const beatLocal = t % beatSec;
        const beatIdx = Math.floor(t / beatSec) % 4;
        // Kick
        const kickFreq = 165 * Math.exp(-beatLocal * 36) + 50;
        const kick = Math.sin(2 * Math.PI * kickFreq * beatLocal) * Math.exp(-beatLocal * 9) * 0.8;
        // Offbeat hat
        const offLocal = (t + beatSec / 2) % beatSec;
        const n = rand();
        const hp = n - prev * 0.88;
        prev = n;
        const hat = hp * Math.exp(-offLocal * 18) * 0.32;
        // Clap on 2 and 4
        const clap = (beatIdx === 1 || beatIdx === 3) ? rand() * Math.exp(-beatLocal * 16) * 0.4 : 0;
        const val = Math.tanh((kick + hat + clap) * 1.15) * 0.86;
        L[i] = val;
        R[i] = val;
      }
      return buf;
    }
  }
}

/** Synthesize a full multi-bar club demo track so decks work out-of-the-box */
export function synthesizeDemoTrack(
  ctx: BaseAudioContext,
  presetId: string
): AudioBuffer {
  const preset = DEMO_TRACK_PRESETS.find((p) => p.id === presetId) ?? DEMO_TRACK_PRESETS[0];
  const sr = ctx.sampleRate;
  const beatSec = 60 / preset.bpm;
  const totalBeats = preset.bars * 4;
  const dur = totalBeats * beatSec;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);
  const rand = createNoise(preset.bpm * 31);

  const isUrban = presetId === "urban-dembow-100";
  const isTechno = presetId === "peak-techno-132";
  const isDeep = presetId === "deep-melodic-124";

  // Musical bass/chord progressions in Hz
  const bassNotes = isUrban
    ? [65.41, 65.41, 77.78, 58.27] // C2, C2, Eb2, Bb1
    : isTechno
      ? [55, 55, 65.41, 61.74] // A1, A1, C2, B1
      : isDeep
        ? [73.42, 65.41, 58.27, 65.41] // D2, C2, Bb1, C2
        : [55, 55, 73.42, 65.41]; // A1, A1, D2, C2

  const arpNotes = isUrban
    ? [261.63, 311.13, 392, 349.23, 311.13, 261.63, 233.08, 261.63]
    : isDeep
      ? [293.66, 349.23, 440, 523.25, 440, 349.23, 329.63, 293.66]
      : [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];

  let prevNoise = 0;
  let bassPhase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const beatFloat = t / beatSec;
    const barIdx = Math.floor(beatFloat / 4);
    const beatInBar = Math.floor(beatFloat) % 4;
    const beatLocal = (beatFloat % 1) * beatSec;
    const stepFloat = beatFloat * 4; // 16th notes
    const stepInBar = Math.floor(stepFloat) % 16;
    const stepLocal = ((stepFloat % 1) * beatSec) / 4;

    // Arrangement sections for dynamic waveform energy (intro -> build -> drop -> break -> drop)
    const sectionEnergy =
      barIdx < 2 ? 0.65 :
      barIdx < 4 ? 0.85 :
      barIdx < 8 ? 1.0 :
      barIdx < 10 ? 0.55 : // breakdown
      1.0;

    const hasKick = barIdx !== 8 && barIdx !== 9;
    const hasLead = barIdx >= 4;

    // 1. Kick
    let kick = 0;
    if (hasKick) {
      if (isUrban) {
        // Dembow 4-on-floor kick
        const kFreq = 155 * Math.exp(-beatLocal * 35) + 52;
        kick = Math.sin(2 * Math.PI * kFreq * beatLocal) * Math.exp(-beatLocal * 9.5) * 0.78;
      } else {
        const kFreq = (isTechno ? 210 : 165) * Math.exp(-beatLocal * 40) + (isTechno ? 46 : 50);
        kick = Math.sin(2 * Math.PI * kFreq * beatLocal) * Math.exp(-beatLocal * (isTechno ? 8 : 9.5)) * 0.82;
      }
    }

    // 2. Snare / Clap
    const n = rand();
    const hp = n - prevNoise * 0.86;
    prevNoise = n;
    let snare = 0;
    if (isUrban) {
      // Classic Dembow snare on steps 3, 6, 11, 14
      if (stepInBar === 3 || stepInBar === 6 || stepInBar === 11 || stepInBar === 14) {
        const body = Math.sin(2 * Math.PI * 210 * stepLocal) * Math.exp(-stepLocal * 22);
        snare = (body * 0.6 + n * Math.exp(-stepLocal * 18) * 0.5) * 0.65;
      }
    } else if (beatInBar === 1 || beatInBar === 3) {
      snare = n * Math.exp(-beatLocal * 17) * (barIdx >= 2 ? 0.42 : 0.2);
    }

    // 3. Hi-Hats
    let hat = 0;
    const offLocal = ((beatFloat + 0.5) % 1) * beatSec;
    hat += hp * Math.exp(-offLocal * (isTechno ? 14 : 18)) * 0.28 * sectionEnergy;
    if (stepInBar % 2 === 1) {
      hat += hp * Math.exp(-stepLocal * 48) * 0.14;
    }

    // 4. Rolling Sub/Synth Bassline (sidechained to kick)
    const sidechain = hasKick ? Math.min(1, beatLocal / (beatSec * 0.28)) : 1;
    const bassFreq = bassNotes[barIdx % bassNotes.length] * (stepInBar % 4 === 3 && !isUrban ? 1.5 : 1);
    bassPhase += (2 * Math.PI * bassFreq) / sr;
    const bassWave = isTechno
      ? Math.tanh(Math.sin(bassPhase) * 2.2)
      : Math.sin(bassPhase) * 0.75 + Math.sin(bassPhase * 2) * 0.25;
    const bassGate = isUrban
      ? (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14 ? Math.exp(-stepLocal * 5) : 0.25)
      : (stepInBar % 2 === 0 ? 0.9 : 0.45);
    const bass = bassWave * bassGate * sidechain * 0.44 * sectionEnergy;

    // 5. Melodic Arp / Synth Stabs
    let leadL = 0;
    let leadR = 0;
    if (hasLead) {
      const noteFreq = arpNotes[stepInBar % arpNotes.length] * (barIdx % 4 === 3 ? 1.12246 : 1);
      const env = Math.exp(-stepLocal * (isDeep ? 9 : 14));
      const detune = isDeep ? 1.005 : 1.003;
      const toneL = Math.sin(2 * Math.PI * noteFreq * t) + 0.35 * Math.sin(4 * Math.PI * noteFreq * t);
      const toneR = Math.sin(2 * Math.PI * noteFreq * detune * t) + 0.35 * Math.sin(4 * Math.PI * noteFreq * detune * t);
      const pan = Math.sin(beatFloat * 0.75) * 0.35;
      const gain = isDeep ? 0.24 : 0.18;
      leadL = toneL * env * gain * (1 - pan);
      leadR = toneR * env * gain * (1 + pan);
    }

    // 6. Pad / Breakdown Atmosphere
    let padL = 0;
    let padR = 0;
    if (barIdx >= 8 && barIdx < 12) {
      const padFreq = bassNotes[barIdx % bassNotes.length] * 4;
      const swell = 0.5 + 0.5 * Math.sin(Math.PI * ((barIdx - 8 + (beatFloat % 4) / 4) / 4));
      padL = (Math.sin(2 * Math.PI * padFreq * t) + 0.5 * Math.sin(2 * Math.PI * padFreq * 1.2 * t)) * 0.16 * swell;
      padR = (Math.sin(2 * Math.PI * padFreq * 1.004 * t) + 0.5 * Math.sin(2 * Math.PI * padFreq * 1.5 * t)) * 0.16 * swell;
    }

    // Master soft-clipper for club loudness
    L[i] = Math.tanh((kick + snare + hat * 0.95 + bass + leadL + padL) * 1.05) * 0.88;
    R[i] = Math.tanh((kick + snare + hat * 1.05 + bass + leadR + padR) * 1.05) * 0.88;
  }

  return buf;
}

/**
 * Analyze an AudioBuffer into 3-band RGB waveform data (Pioneer CDJ-3000 style)
 * Fast single-pass time-domain 1-pole filter split so even 10-minute MP3s analyze in <40ms.
 */
export function analyzeWaveform(buffer: AudioBuffer, numBins = 900): WaveformData {
  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
  const totalSamples = ch0.length;
  const samplesPerBin = Math.max(1, Math.floor(totalSamples / numBins));

  const peaks = new Float32Array(numBins);
  const lows = new Float32Array(numBins);
  const mids = new Float32Array(numBins);
  const highs = new Float32Array(numBins);

  // Sample stride inside each bin so huge tracks stay instant
  const stride = Math.max(1, Math.floor(samplesPerBin / 128));
  let lp = 0;
  let lp2 = 0;

  let maxPeak = 0.001;
  let maxLow = 0.001;
  let maxMid = 0.001;
  let maxHigh = 0.001;

  for (let b = 0; b < numBins; b++) {
    const start = b * samplesPerBin;
    const end = Math.min(totalSamples, start + samplesPerBin);
    let peak = 0;
    let lowSum = 0;
    let midSum = 0;
    let highSum = 0;
    let count = 0;

    for (let i = start; i < end; i += stride) {
      const s = (ch0[i] + ch1[i]) * 0.5;
      const abs = Math.abs(s);
      if (abs > peak) peak = abs;

      // Lightweight 3-band crossover approximation
      lp += 0.08 * (s - lp);
      lp2 += 0.35 * (s - lp2);
      const low = lp;
      const mid = lp2 - lp;
      const high = s - lp2;

      lowSum += Math.abs(low);
      midSum += Math.abs(mid);
      highSum += Math.abs(high);
      count++;
    }

    const inv = count > 0 ? 1 / count : 1;
    peaks[b] = peak;
    lows[b] = lowSum * inv;
    mids[b] = midSum * inv;
    highs[b] = highSum * inv;

    if (peak > maxPeak) maxPeak = peak;
    if (lows[b] > maxLow) maxLow = lows[b];
    if (mids[b] > maxMid) maxMid = mids[b];
    if (highs[b] > maxHigh) maxHigh = highs[b];
  }

  for (let b = 0; b < numBins; b++) {
    peaks[b] = Math.min(1, peaks[b] / maxPeak);
    lows[b] = Math.min(1, lows[b] / maxLow);
    mids[b] = Math.min(1, mids[b] / maxMid);
    highs[b] = Math.min(1, highs[b] / maxHigh);
  }

  return { peaks, lows, mids, highs, length: numBins };
}

/**
 * Lightweight BPM estimator for user-uploaded audio files (85..170 BPM range)
 */
export function estimateBpm(buffer: AudioBuffer): number {
  try {
    const sr = buffer.sampleRate;
    const data = buffer.getChannelData(0);
    // Analyze up to 35 seconds from the middle of the track for reliable beat detection
    const maxSamples = Math.min(data.length, sr * 35);
    const startOffset = data.length > sr * 45 ? Math.floor((data.length - maxSamples) * 0.35) : 0;

    const frameSize = 1024;
    const numFrames = Math.floor(maxSamples / frameSize);
    if (numFrames < 60) return 124;

    const energies = new Float32Array(numFrames);
    for (let f = 0; f < numFrames; f++) {
      let sum = 0;
      const offset = startOffset + f * frameSize;
      for (let i = 0; i < frameSize; i += 4) {
        const s = data[offset + i];
        sum += s * s;
      }
      energies[f] = Math.sqrt(sum / (frameSize / 4));
    }

    // Half-wave rectified onset envelope
    const onsets = new Float32Array(numFrames);
    for (let f = 1; f < numFrames; f++) {
      onsets[f] = Math.max(0, energies[f] - energies[f - 1]);
    }

    const framesPerSec = sr / frameSize;
    let bestBpm = 124;
    let bestScore = -1;

    for (let bpm = 85; bpm <= 165; bpm++) {
      const lag = Math.round((60 / bpm) * framesPerSec);
      if (lag <= 0 || lag >= numFrames) continue;
      let score = 0;
      const limit = numFrames - lag;
      for (let i = 0; i < limit; i++) {
        score += onsets[i] * onsets[i + lag];
      }
      if (score > bestScore) {
        bestScore = score;
        bestBpm = bpm;
      }
    }

    // Fold double-time if > 155
    if (bestBpm > 155) bestBpm = Math.round(bestBpm / 2);
    return bestBpm;
  } catch {
    return 124;
  }
}
