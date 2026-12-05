import {
  analyzeWaveform,
  estimateBpm,
  synthesizeDemoTrack,
  synthesizePadSound,
} from "./synthesizer";
import type {
  CrossfaderCurve,
  DeckFxType,
  DeckId,
  MeterLevels,
  PadPlaybackStatus,
  PadTriggerMode,
  TrackItem,
} from "./types";

interface DeckAudioGraph {
  buffer: AudioBuffer | null;
  source: AudioBufferSourceNode | null;
  trimGain: GainNode;
  lowFilter: BiquadFilterNode;
  midFilter: BiquadFilterNode;
  highFilter: BiquadFilterNode;
  colorFilter: BiquadFilterNode;
  dryGain: GainNode;
  wetGain: GainNode;
  delayNode: DelayNode;
  delayFeedback: GainNode;
  flangerDelay: DelayNode;
  flangerLfo: OscillatorNode;
  flangerDepth: GainNode;
  fxMixInput: GainNode;
  channelFader: GainNode;
  crossfaderGain: GainNode;
  analyser: AnalyserNode;
  analyserData: Float32Array<ArrayBuffer>;

  // Timing & Transport state
  isPlaying: boolean;
  position: number; // seconds inside buffer
  lastAudioTime: number;
  playbackRate: number;
  jogBendRate: number;
  loopActive: boolean;
  loopStart: number;
  loopEnd: number;
  fxType: DeckFxType;
  fxEnabled: boolean;
  fxWet: number;
  baseBpm: number;
}

interface ActivePadVoice {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  startedAt: number;
  startOffset: number;
  duration: number;
  isLoop: boolean;
  mode: PadTriggerMode;
  volume: number;
}

interface PausedPadVoice {
  offset: number;
  duration: number;
  isLoop: boolean;
  mode: PadTriggerMode;
  volume: number;
}

export class DJAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private masterSplitter: ChannelSplitterNode | null = null;
  private masterAnalyserL: AnalyserNode | null = null;
  private masterAnalyserR: AnalyserNode | null = null;
  private masterDataL: Float32Array<ArrayBuffer> = new Float32Array(256);
  private masterDataR: Float32Array<ArrayBuffer> = new Float32Array(256);

  // Sampler bus
  private samplerFilter: BiquadFilterNode | null = null;
  private samplerMasterGain: GainNode | null = null;
  private samplerAnalyser: AnalyserNode | null = null;
  private samplerData: Float32Array<ArrayBuffer> = new Float32Array(256);

  // Live Recorder
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private recordStartTime = 0;

  // Decks
  private decks: Record<DeckId, DeckAudioGraph | null> = { A: null, B: null };
  private crossfaderValue = 0;
  private crossfaderCurve: CrossfaderCurve = "smooth";

  // Sampler buffers & active/paused voices
  private padBuffers: Map<string, AudioBuffer> = new Map();
  private activePadVoices: Map<string, ActivePadVoice> = new Map();
  private pausedPadVoices: Map<string, PausedPadVoice> = new Map();

  // Track buffer cache for demo presets
  private demoTrackCache: Map<string, { buffer: AudioBuffer; track: Partial<TrackItem> }> = new Map();

  // Callbacks
  public onDeckEnded?: (deckId: DeckId) => void;

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx({ latencyHint: "interactive" });
      this.buildMasterGraph(this.ctx);
      this.decks.A = this.buildDeckGraph(this.ctx);
      this.decks.B = this.buildDeckGraph(this.ctx);
      this.applyCrossfader();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isAudioReady(): boolean {
    return this.ctx !== null && this.ctx.state === "running";
  }

  private buildMasterGraph(ctx: AudioContext) {
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.9;

    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -2.0;
    this.limiter.knee.value = 6.0;
    this.limiter.ratio.value = 12.0;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.12;

    this.masterSplitter = ctx.createChannelSplitter(2);
    this.masterAnalyserL = ctx.createAnalyser();
    this.masterAnalyserL.fftSize = 256;
    this.masterAnalyserR = ctx.createAnalyser();
    this.masterAnalyserR.fftSize = 256;

    this.recordDest = ctx.createMediaStreamDestination();

    this.masterGain.connect(this.limiter);
    this.limiter.connect(ctx.destination);
    this.limiter.connect(this.recordDest);
    this.limiter.connect(this.masterSplitter);
    this.masterSplitter.connect(this.masterAnalyserL, 0);
    this.masterSplitter.connect(this.masterAnalyserR, 1);

    // Sampler Bus
    this.samplerFilter = ctx.createBiquadFilter();
    this.samplerFilter.type = "allpass";
    this.samplerMasterGain = ctx.createGain();
    this.samplerMasterGain.gain.value = 0.95;
    this.samplerAnalyser = ctx.createAnalyser();
    this.samplerAnalyser.fftSize = 256;

    this.samplerFilter.connect(this.samplerMasterGain);
    this.samplerMasterGain.connect(this.samplerAnalyser);
    this.samplerAnalyser.connect(this.masterGain);
  }

  private buildDeckGraph(ctx: AudioContext): DeckAudioGraph {
    const trimGain = ctx.createGain();
    trimGain.gain.value = 1.0;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = "lowshelf";
    lowFilter.frequency.value = 250;
    lowFilter.gain.value = 0;

    const midFilter = ctx.createBiquadFilter();
    midFilter.type = "peaking";
    midFilter.frequency.value = 1000;
    midFilter.Q.value = 1.0;
    midFilter.gain.value = 0;

    const highFilter = ctx.createBiquadFilter();
    highFilter.type = "highshelf";
    highFilter.frequency.value = 4000;
    highFilter.gain.value = 0;

    const colorFilter = ctx.createBiquadFilter();
    colorFilter.type = "allpass";
    colorFilter.frequency.value = 1000;
    colorFilter.Q.value = 3.2;

    // Parallel Dry / FX path
    const dryGain = ctx.createGain();
    dryGain.gain.value = 1.0;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.0;

    const fxMixInput = ctx.createGain();
    fxMixInput.gain.value = 1.0;

    // Tempo-synced Echo Delay
    const delayNode = ctx.createDelay(2.0);
    delayNode.delayTime.value = 0.35;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.48;

    delayNode.connect(delayFeedback);
    delayFeedback.connect(delayNode);

    // Flanger modulated short delay
    const flangerDelay = ctx.createDelay(0.05);
    flangerDelay.delayTime.value = 0.005;
    const flangerLfo = ctx.createOscillator();
    flangerLfo.type = "sine";
    flangerLfo.frequency.value = 0.45;
    const flangerDepth = ctx.createGain();
    flangerDepth.gain.value = 0.003;
    flangerLfo.connect(flangerDepth);
    flangerDepth.connect(flangerDelay.delayTime);
    flangerLfo.start();

    const channelFader = ctx.createGain();
    channelFader.gain.value = 0.9;

    const crossfaderGain = ctx.createGain();
    crossfaderGain.gain.value = 1.0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;

    // Wire chain
    trimGain.connect(lowFilter);
    lowFilter.connect(midFilter);
    midFilter.connect(highFilter);
    highFilter.connect(colorFilter);

    colorFilter.connect(dryGain);
    colorFilter.connect(fxMixInput);
    fxMixInput.connect(delayNode);
    delayNode.connect(wetGain);

    dryGain.connect(channelFader);
    wetGain.connect(channelFader);

    channelFader.connect(crossfaderGain);
    crossfaderGain.connect(analyser);
    if (this.masterGain) {
      analyser.connect(this.masterGain);
    }

    return {
      buffer: null,
      source: null,
      trimGain,
      lowFilter,
      midFilter,
      highFilter,
      colorFilter,
      dryGain,
      wetGain,
      delayNode,
      delayFeedback,
      flangerDelay,
      flangerLfo,
      flangerDepth,
      fxMixInput,
      channelFader,
      crossfaderGain,
      analyser,
      analyserData: new Float32Array(256),
      isPlaying: false,
      position: 0,
      lastAudioTime: 0,
      playbackRate: 1.0,
      jogBendRate: 1.0,
      loopActive: false,
      loopStart: 0,
      loopEnd: 4,
      fxType: "echo",
      fxEnabled: false,
      fxWet: 0.45,
      baseBpm: 128,
    };
  }

  /** Load a TrackItem (built-in demo OR user local File) into Deck A or B */
  public async loadTrackToDeck(
    deckId: DeckId,
    track: TrackItem
  ): Promise<{ buffer: AudioBuffer; waveform: ReturnType<typeof analyzeWaveform>; bpm: number; duration: number }> {
    const ctx = this.ensureContext();
    const deck = this.decks[deckId]!;

    // Stop current playback cleanly
    this.stopSourceNode(deck);
    deck.isPlaying = false;
    deck.position = 0;
    deck.loopActive = false;

    let buffer: AudioBuffer;
    let bpm = track.bpm;

    if (track.buffer) {
      buffer = track.buffer;
    } else if (track.isDemo && track.demoPresetId) {
      const cached = this.demoTrackCache.get(track.demoPresetId);
      if (cached) {
        buffer = cached.buffer;
      } else {
        buffer = synthesizeDemoTrack(ctx, track.demoPresetId);
        this.demoTrackCache.set(track.demoPresetId, { buffer, track });
      }
    } else if (track.file) {
      const arrayBuf = await track.file.arrayBuffer();
      buffer = await ctx.decodeAudioData(arrayBuf.slice(0));
      if (!bpm || bpm <= 0) {
        bpm = estimateBpm(buffer);
      }
    } else {
      throw new Error("Track has no audio source");
    }

    const waveform = track.waveform ?? analyzeWaveform(buffer, 900);
    deck.buffer = buffer;
    deck.baseBpm = bpm || 124;
    deck.position = 0;
    this.syncDeckDelayToBpm(deck);

    return {
      buffer,
      waveform,
      bpm: deck.baseBpm,
      duration: buffer.duration,
    };
  }

  private stopSourceNode(deck: DeckAudioGraph) {
    if (deck.source) {
      try {
        deck.source.onended = null;
        deck.source.stop();
        deck.source.disconnect();
      } catch {
        // already stopped
      }
      deck.source = null;
    }
  }

  private syncPosition(deck: DeckAudioGraph): number {
    if (!this.ctx || !deck.buffer) return deck.position;
    if (deck.isPlaying) {
      const now = this.ctx.currentTime;
      const elapsed = (now - deck.lastAudioTime) * (deck.playbackRate * deck.jogBendRate);
      let nextPos = deck.position + elapsed;

      if (deck.loopActive && deck.loopEnd > deck.loopStart + 0.05) {
        const loopLen = deck.loopEnd - deck.loopStart;
        if (nextPos >= deck.loopEnd) {
          nextPos = deck.loopStart + ((nextPos - deck.loopStart) % loopLen);
        }
      } else if (nextPos >= deck.buffer.duration) {
        nextPos = deck.buffer.duration;
      }

      deck.position = Math.max(0, nextPos);
      deck.lastAudioTime = now;
    }
    return deck.position;
  }

  public getDeckPosition(deckId: DeckId): number {
    const deck = this.decks[deckId];
    if (!deck) return 0;
    return this.syncPosition(deck);
  }

  public playDeck(deckId: DeckId, fromTime?: number) {
    const ctx = this.ensureContext();
    const deck = this.decks[deckId]!;
    if (!deck.buffer) return;

    if (typeof fromTime === "number") {
      deck.position = Math.max(0, Math.min(deck.buffer.duration - 0.01, fromTime));
    } else {
      this.syncPosition(deck);
      if (deck.position >= deck.buffer.duration - 0.02) {
        deck.position = 0;
      }
    }

    this.stopSourceNode(deck);

    const src = ctx.createBufferSource();
    src.buffer = deck.buffer;
    src.playbackRate.value = Math.max(0.25, deck.playbackRate * deck.jogBendRate);

    if (deck.loopActive && deck.loopEnd > deck.loopStart + 0.05) {
      src.loop = true;
      src.loopStart = deck.loopStart;
      src.loopEnd = deck.loopEnd;
    }

    src.connect(deck.trimGain);
    src.onended = () => {
      if (deck.source === src && !deck.loopActive) {
        deck.isPlaying = false;
        deck.position = deck.buffer ? deck.buffer.duration : 0;
        deck.source = null;
        this.onDeckEnded?.(deckId);
      }
    };

    src.start(0, deck.position);
    deck.source = src;
    deck.isPlaying = true;
    deck.lastAudioTime = ctx.currentTime;
  }

  public pauseDeck(deckId: DeckId) {
    const deck = this.decks[deckId];
    if (!deck) return;
    this.syncPosition(deck);
    this.stopSourceNode(deck);
    deck.isPlaying = false;
  }

  public seekDeck(deckId: DeckId, targetTime: number) {
    const deck = this.decks[deckId];
    if (!deck || !deck.buffer) return;
    const clamped = Math.max(0, Math.min(deck.buffer.duration - 0.01, targetTime));
    const wasPlaying = deck.isPlaying;
    deck.position = clamped;
    if (wasPlaying) {
      this.playDeck(deckId, clamped);
    }
  }

  public setDeckPitchPercent(deckId: DeckId, pitchPercent: number) {
    const deck = this.decks[deckId];
    if (!deck) return;
    this.syncPosition(deck);
    deck.playbackRate = Math.max(0.5, 1 + pitchPercent / 100);
    if (deck.source && this.ctx) {
      deck.source.playbackRate.setTargetAtTime(
        Math.max(0.25, deck.playbackRate * deck.jogBendRate),
        this.ctx.currentTime,
        0.012
      );
    }
    this.syncDeckDelayToBpm(deck);
  }

  public setDeckJogBend(deckId: DeckId, bendMultiplier: number) {
    const deck = this.decks[deckId];
    if (!deck) return;
    this.syncPosition(deck);
    deck.jogBendRate = Math.max(0.5, Math.min(1.6, bendMultiplier));
    if (deck.source && this.ctx) {
      deck.source.playbackRate.setTargetAtTime(
        Math.max(0.25, deck.playbackRate * deck.jogBendRate),
        this.ctx.currentTime,
        0.015
      );
    }
  }

  public setDeckLoop(deckId: DeckId, active: boolean, start: number, end: number) {
    const deck = this.decks[deckId];
    if (!deck || !deck.buffer) return;
    deck.loopActive = active;
    deck.loopStart = Math.max(0, Math.min(deck.buffer.duration - 0.1, start));
    deck.loopEnd = Math.max(deck.loopStart + 0.08, Math.min(deck.buffer.duration, end));

    if (deck.source) {
      deck.source.loop = active;
      if (active) {
        deck.source.loopStart = deck.loopStart;
        deck.source.loopEnd = deck.loopEnd;
      }
    }
  }

  // --- DECK MIXER PARAMETERS ---

  public setDeckGain(deckId: DeckId, value: number) {
    const deck = this.decks[deckId];
    if (!deck || !this.ctx) return;
    deck.trimGain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.015);
  }

  public setDeckEq(
    deckId: DeckId,
    band: "low" | "mid" | "high",
    normalizedValue: number,
    killed: boolean
  ) {
    const deck = this.decks[deckId];
    if (!deck || !this.ctx) return;
    // Map -1..1 -> -26dB..+12dB; killed -> -36dB isolator cut
    const db = killed
      ? -36
      : normalizedValue >= 0
        ? normalizedValue * 12
        : normalizedValue * 26;
    const node =
      band === "low" ? deck.lowFilter : band === "mid" ? deck.midFilter : deck.highFilter;
    node.gain.setTargetAtTime(db, this.ctx.currentTime, 0.015);
  }

  public setDeckFilter(deckId: DeckId, value: number) {
    const deck = this.decks[deckId];
    if (!deck || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (Math.abs(value) < 0.03) {
      deck.colorFilter.type = "allpass";
      deck.colorFilter.Q.setTargetAtTime(0.7, t, 0.02);
    } else if (value < 0) {
      // Resonant Low-Pass Filter sweep 18000Hz -> 130Hz
      deck.colorFilter.type = "lowpass";
      const amt = Math.min(1, Math.abs(value));
      const freq = 18000 * Math.pow(130 / 18000, amt);
      deck.colorFilter.frequency.setTargetAtTime(freq, t, 0.018);
      deck.colorFilter.Q.setTargetAtTime(1.2 + amt * 4.5, t, 0.02);
    } else {
      // Resonant High-Pass Filter sweep 35Hz -> 6200Hz
      deck.colorFilter.type = "highpass";
      const amt = Math.min(1, value);
      const freq = 35 * Math.pow(6200 / 35, amt);
      deck.colorFilter.frequency.setTargetAtTime(freq, t, 0.018);
      deck.colorFilter.Q.setTargetAtTime(1.2 + amt * 4.5, t, 0.02);
    }
  }

  public setDeckVolume(deckId: DeckId, value: number) {
    const deck = this.decks[deckId];
    if (!deck || !this.ctx) return;
    // Smooth logarithmic fader curve
    const curved = Math.pow(Math.max(0, Math.min(1, value)), 1.45);
    deck.channelFader.gain.setTargetAtTime(curved, this.ctx.currentTime, 0.012);
  }

  public setDeckFx(deckId: DeckId, fxType: DeckFxType, enabled: boolean, wet: number) {
    const deck = this.decks[deckId];
    if (!deck || !this.ctx) return;

    const changedType = deck.fxType !== fxType;
    deck.fxType = fxType;
    deck.fxEnabled = enabled;
    deck.fxWet = wet;

    if (changedType) {
      deck.fxMixInput.disconnect();
      deck.delayNode.disconnect();
      deck.flangerDelay.disconnect();
      deck.delayNode.connect(deck.delayFeedback);

      if (fxType === "echo") {
        deck.fxMixInput.connect(deck.delayNode);
        deck.delayNode.connect(deck.wetGain);
      } else if (fxType === "flanger") {
        deck.fxMixInput.connect(deck.flangerDelay);
        deck.flangerDelay.connect(deck.wetGain);
      } else {
        // filterSweep -> fast slapback resonant echo
        deck.fxMixInput.connect(deck.delayNode);
        deck.delayNode.connect(deck.wetGain);
      }
    }

    this.syncDeckDelayToBpm(deck);

    const t = this.ctx.currentTime;
    const effectiveWet = enabled ? Math.max(0, Math.min(1, wet)) : 0;
    deck.wetGain.gain.setTargetAtTime(effectiveWet * 0.85, t, 0.02);
    deck.dryGain.gain.setTargetAtTime(1 - effectiveWet * 0.25, t, 0.02);
  }

  private syncDeckDelayToBpm(deck: DeckAudioGraph) {
    if (!this.ctx) return;
    const effectiveBpm = Math.max(60, deck.baseBpm * deck.playbackRate);
    const beatSec = 60 / effectiveBpm;
    const t = this.ctx.currentTime;
    if (deck.fxType === "echo") {
      // 3/4 dotted eighth / beat echo
      deck.delayNode.delayTime.setTargetAtTime(Math.min(1.8, beatSec * 0.75), t, 0.03);
      deck.delayFeedback.gain.setTargetAtTime(0.42 + deck.fxWet * 0.35, t, 0.03);
    } else if (deck.fxType === "filterSweep") {
      // 1/4 beat dubby roll
      deck.delayNode.delayTime.setTargetAtTime(Math.min(1.5, beatSec * 0.25), t, 0.03);
      deck.delayFeedback.gain.setTargetAtTime(0.55 + deck.fxWet * 0.25, t, 0.03);
    } else {
      deck.flangerLfo.frequency.setTargetAtTime(0.25 + deck.fxWet * 1.4, t, 0.03);
      deck.flangerDepth.gain.setTargetAtTime(0.0015 + deck.fxWet * 0.004, t, 0.03);
    }
  }

  // --- MASTER & CROSSFADER ---

  public setCrossfader(value: number, curve?: CrossfaderCurve) {
    this.crossfaderValue = Math.max(-1, Math.min(1, value));
    if (curve) this.crossfaderCurve = curve;
    this.applyCrossfader();
  }

  private applyCrossfader() {
    if (!this.ctx || !this.decks.A || !this.decks.B) return;
    const x = (this.crossfaderValue + 1) * 0.5; // 0 (Full A) .. 0.5 (Center) .. 1 (Full B)
    let gainA = 1;
    let gainB = 1;

    if (this.crossfaderCurve === "smooth") {
      // Equal-power DJ cosine curve
      gainA = Math.cos(x * Math.PI * 0.5);
      gainB = Math.cos((1 - x) * Math.PI * 0.5);
    } else {
      // Sharp scratch/cut curve (full volume until near edge)
      gainA = x > 0.85 ? (1 - x) / 0.15 : 1;
      gainB = x < 0.15 ? x / 0.15 : 1;
    }

    const t = this.ctx.currentTime;
    this.decks.A.crossfaderGain.gain.setTargetAtTime(gainA, t, 0.01);
    this.decks.B.crossfaderGain.gain.setTargetAtTime(gainB, t, 0.01);
  }

  public setMasterVolume(value: number) {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1.4, value)), this.ctx.currentTime, 0.015);
  }

  public setSamplerVolume(value: number) {
    if (!this.samplerMasterGain || !this.ctx) return;
    this.samplerMasterGain.gain.setTargetAtTime(Math.max(0, Math.min(1.4, value)), this.ctx.currentTime, 0.015);
  }

  public setSamplerFilter(value: number) {
    if (!this.samplerFilter || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (Math.abs(value) < 0.03) {
      this.samplerFilter.type = "allpass";
    } else if (value < 0) {
      this.samplerFilter.type = "lowpass";
      const amt = Math.min(1, Math.abs(value));
      this.samplerFilter.frequency.setTargetAtTime(16000 * Math.pow(180 / 16000, amt), t, 0.02);
      this.samplerFilter.Q.setTargetAtTime(2.5, t, 0.02);
    } else {
      this.samplerFilter.type = "highpass";
      const amt = Math.min(1, value);
      this.samplerFilter.frequency.setTargetAtTime(45 * Math.pow(5200 / 45, amt), t, 0.02);
      this.samplerFilter.Q.setTargetAtTime(2.5, t, 0.02);
    }
  }

  // --- SOUNDBOARD / BOTONERA ENGINE ---

  public ensurePresetPadBuffer(padId: string, presetId: string): number {
    const ctx = this.ensureContext();
    let buf = this.padBuffers.get(padId);
    if (!buf) {
      buf = synthesizePadSound(ctx, presetId);
      this.padBuffers.set(padId, buf);
    }
    return buf.duration;
  }

  public async loadCustomPadAudio(padId: string, arrayBuffer: ArrayBuffer): Promise<number> {
    const ctx = this.ensureContext();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    this.padBuffers.set(padId, decoded);
    return decoded.duration;
  }

  public clearPadAudio(padId: string) {
    this.stopPad(padId);
    this.padBuffers.delete(padId);
  }

  private startPadFromOffset(
    padId: string,
    buf: AudioBuffer,
    options: { mode: PadTriggerMode; volume: number },
    offset: number
  ): boolean {
    const ctx = this.ensureContext();
    if (!this.samplerFilter) return false;

    const safeOffset = buf.duration > 0 ? Math.max(0, Math.min(buf.duration - 0.01, offset)) : 0;

    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = options.mode === "loop" || options.mode === "gate";

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(Math.max(0, Math.min(1.8, options.volume)), ctx.currentTime);

    source.connect(gainNode);
    gainNode.connect(this.samplerFilter);

    const startedAt = ctx.currentTime;
    source.start(0, safeOffset);

    const voice: ActivePadVoice = {
      source,
      gainNode,
      startedAt,
      startOffset: safeOffset,
      duration: buf.duration,
      isLoop: source.loop,
      mode: options.mode,
      volume: options.volume,
    };
    this.activePadVoices.set(padId, voice);
    this.pausedPadVoices.delete(padId);

    source.onended = () => {
      if (this.activePadVoices.get(padId) === voice) {
        this.activePadVoices.delete(padId);
      }
    };

    return true;
  }

  public triggerPad(
    padId: string,
    options: { mode: PadTriggerMode; volume: number; presetId?: string }
  ): boolean {
    const ctx = this.ensureContext();
    let buf = this.padBuffers.get(padId);
    if (!buf && options.presetId) {
      buf = synthesizePadSound(ctx, options.presetId);
      this.padBuffers.set(padId, buf);
    }
    if (!buf || !this.samplerFilter) return false;

    const existing = this.activePadVoices.get(padId);

    // Toggle off if already looping
    if (options.mode === "loop" && existing) {
      this.stopPad(padId);
      return false;
    }

    // Re-trigger cleanly from start
    if (existing) {
      this.stopPad(padId);
    }
    this.pausedPadVoices.delete(padId);

    return this.startPadFromOffset(padId, buf, options, 0);
  }

  public pausePad(padId: string): boolean {
    const voice = this.activePadVoices.get(padId);
    if (!voice || !this.ctx) return false;

    const elapsed = Math.max(0, this.ctx.currentTime - voice.startedAt);
    const rawPos = voice.startOffset + elapsed;
    const offset =
      voice.duration > 0
        ? voice.isLoop
          ? rawPos % voice.duration
          : Math.min(voice.duration - 0.02, rawPos)
        : 0;

    this.pausedPadVoices.set(padId, {
      offset,
      duration: voice.duration,
      isLoop: voice.isLoop,
      mode: voice.mode,
      volume: voice.volume,
    });

    this.activePadVoices.delete(padId);
    try {
      const now = this.ctx.currentTime;
      voice.source.onended = null;
      voice.gainNode.gain.cancelScheduledValues(now);
      voice.gainNode.gain.setTargetAtTime(0.0001, now, 0.012);
      voice.source.stop(now + 0.045);
    } catch {
      // ignore
    }
    return true;
  }

  public resumePad(padId: string): boolean {
    const paused = this.pausedPadVoices.get(padId);
    const buf = this.padBuffers.get(padId);
    if (!paused || !buf) return false;
    return this.startPadFromOffset(
      padId,
      buf,
      { mode: paused.mode, volume: paused.volume },
      paused.offset
    );
  }

  public togglePausePad(padId: string): "paused" | "resumed" | "none" {
    if (this.activePadVoices.has(padId)) {
      this.pausePad(padId);
      return "paused";
    }
    if (this.pausedPadVoices.has(padId)) {
      this.resumePad(padId);
      return "resumed";
    }
    return "none";
  }

  public togglePauseAllPads(): "paused" | "resumed" | "none" {
    if (this.activePadVoices.size > 0) {
      for (const padId of Array.from(this.activePadVoices.keys())) {
        this.pausePad(padId);
      }
      return "paused";
    }
    if (this.pausedPadVoices.size > 0) {
      for (const padId of Array.from(this.pausedPadVoices.keys())) {
        this.resumePad(padId);
      }
      return "resumed";
    }
    return "none";
  }

  public releaseGatePad(padId: string) {
    const voice = this.activePadVoices.get(padId);
    if (voice && voice.mode === "gate") {
      this.stopPad(padId);
    }
  }

  public stopPad(padId: string) {
    this.pausedPadVoices.delete(padId);
    const voice = this.activePadVoices.get(padId);
    if (!voice || !this.ctx) return;
    this.activePadVoices.delete(padId);
    try {
      const now = this.ctx.currentTime;
      voice.source.onended = null;
      voice.gainNode.gain.cancelScheduledValues(now);
      voice.gainNode.gain.setTargetAtTime(0.0001, now, 0.015);
      voice.source.stop(now + 0.06);
    } catch {
      // ignore
    }
  }

  public stopAllPads() {
    this.pausedPadVoices.clear();
    for (const padId of Array.from(this.activePadVoices.keys())) {
      this.stopPad(padId);
    }
  }

  public getPadPlaybackStatuses(): Record<string, PadPlaybackStatus> {
    const result: Record<string, PadPlaybackStatus> = {};
    if (!this.ctx) return result;
    const now = this.ctx.currentTime;

    for (const [padId, voice] of this.activePadVoices.entries()) {
      const elapsed = Math.max(0, now - voice.startedAt);
      const total = voice.startOffset + elapsed;
      const progress = voice.duration > 0 ? (total % voice.duration) / voice.duration : 0;
      result[padId] = {
        isPlaying: true,
        isPaused: false,
        progress: voice.isLoop ? progress : Math.min(1, total / Math.max(0.01, voice.duration)),
        startedAt: voice.startedAt,
      };
    }

    for (const [padId, paused] of this.pausedPadVoices.entries()) {
      if (result[padId]) continue;
      result[padId] = {
        isPlaying: false,
        isPaused: true,
        progress: paused.duration > 0 ? Math.min(1, paused.offset / paused.duration) : 0,
        startedAt: 0,
      };
    }

    return result;
  }

  // --- METERS (60fps VU READOUTS) ---

  private computeRmsLevel(analyser: AnalyserNode | null, data: Float32Array<ArrayBuffer>): number {
    if (!analyser) return 0;
    analyser.getFloatTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i] * data[i];
    }
    const rms = Math.sqrt(sum / data.length);
    // Boost visually for pro DJ VU feel
    return Math.min(1, Math.pow(rms * 2.4, 0.72));
  }

  public getMeterLevels(): MeterLevels {
    return {
      deckA: this.decks.A ? this.computeRmsLevel(this.decks.A.analyser, this.decks.A.analyserData) : 0,
      deckB: this.decks.B ? this.computeRmsLevel(this.decks.B.analyser, this.decks.B.analyserData) : 0,
      masterL: this.computeRmsLevel(this.masterAnalyserL, this.masterDataL),
      masterR: this.computeRmsLevel(this.masterAnalyserR, this.masterDataR),
      sampler: this.computeRmsLevel(this.samplerAnalyser, this.samplerData),
    };
  }

  // --- LIVE MIX RECORDER ---

  public startRecording(): boolean {
    this.ensureContext();
    if (!this.recordDest || typeof MediaRecorder === "undefined") return false;
    this.recordedChunks = [];
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
    this.mediaRecorder = mimeType
      ? new MediaRecorder(this.recordDest.stream, { mimeType })
      : new MediaRecorder(this.recordDest.stream);

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };
    this.mediaRecorder.start(250);
    this.recordStartTime = Date.now();
    return true;
  }

  public stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === "inactive") {
        resolve(null);
        return;
      }
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, {
          type: this.mediaRecorder?.mimeType || "audio/webm",
        });
        this.recordedChunks = [];
        resolve(blob);
      };
      this.mediaRecorder.stop();
    });
  }

  public getRecordingDuration(): number {
    if (!this.mediaRecorder || this.mediaRecorder.state !== "recording") return 0;
    return (Date.now() - this.recordStartTime) / 1000;
  }
}

export const djEngine = new DJAudioEngine();
