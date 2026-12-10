/**
 * Web Audio API ambient harmonic synthesizer for the Cosmic Engine.
 * Maps Cosmos simulation parameters (creation energy, mesh sync, node count,
 * and average stability) to oscillators and a resonant low-pass filter.
 */

export type HarmonicPresetId =
  | "codex_144"
  | "deep_108"
  | "octave_216"
  | "pythagorean_432"
  | "solfeggio_528";

export interface HarmonicPreset {
  id: HarmonicPresetId;
  label: string;
  subtitle: string;
  baseHz: number;
  ratio2: number;
  ratio3: number;
  lfoHz: number;
  resonanceQ: number;
  osc2Type: OscillatorType;
}

export const HARMONIC_PRESETS: HarmonicPreset[] = [
  {
    id: "codex_144",
    label: "144 Hz",
    subtitle: "Codex Fifth (3:2 / 2:1)",
    baseHz: 144,
    ratio2: 1.5,
    ratio3: 2.0,
    lfoHz: 0.18,
    resonanceQ: 1.8,
    osc2Type: "triangle",
  },
  {
    id: "deep_108",
    label: "108 Hz",
    subtitle: "Deep Drone (4:3 / 2:1)",
    baseHz: 108,
    ratio2: 1.333,
    ratio3: 2.0,
    lfoHz: 0.12,
    resonanceQ: 2.4,
    osc2Type: "sine",
  },
  {
    id: "octave_216",
    label: "216 Hz",
    subtitle: "Triad Shimmer (5:4 / 3:2)",
    baseHz: 216,
    ratio2: 1.25,
    ratio3: 1.5,
    lfoHz: 0.28,
    resonanceQ: 2.1,
    osc2Type: "triangle",
  },
  {
    id: "pythagorean_432",
    label: "432 Hz",
    subtitle: "Verdi A4 (3:2 / 2:1)",
    baseHz: 432,
    ratio2: 1.5,
    ratio3: 2.0,
    lfoHz: 0.22,
    resonanceQ: 1.5,
    osc2Type: "sine",
  },
  {
    id: "solfeggio_528",
    label: "528 Hz",
    subtitle: "Bright Harmonic (5:4 / 2:1)",
    baseHz: 528,
    ratio2: 1.25,
    ratio3: 2.0,
    lfoHz: 0.34,
    resonanceQ: 2.8,
    osc2Type: "triangle",
  },
];

export interface SynthTelemetry {
  active: boolean;
  baseHz: number;
  cutoffHz: number;
  detuneCents: number;
}

export class CosmicAudioSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscRoot: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private oscOctave: OscillatorNode | null = null;
  private fifthGain: GainNode | null = null;
  private octaveGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;

  private _isPlaying = false;
  private _baseHz = 144;
  private _ratio2 = 1.5;
  private _ratio3 = 2.0;
  private _lfoHz = 0.18;
  private _resonanceQ = 1.8;
  private _osc2Type: OscillatorType = "triangle";
  private _volume = 0.18;

  get isPlaying(): boolean {
    return this._isPlaying;
  }

  get baseHz(): number {
    return this._baseHz;
  }

  get volume(): number {
    return this._volume;
  }

  start(baseHz = this._baseHz, volume = this._volume): void {
    if (this._isPlaying) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, volume),
      ctx.currentTime + 0.6
    );

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.Q.setValueAtTime(this._resonanceQ, ctx.currentTime);

    const oscRoot = ctx.createOscillator();
    oscRoot.type = "sine";
    oscRoot.frequency.setValueAtTime(baseHz, ctx.currentTime);

    const oscFifth = ctx.createOscillator();
    oscFifth.type = this._osc2Type;
    oscFifth.frequency.setValueAtTime(baseHz * this._ratio2, ctx.currentTime);

    const fifthGain = ctx.createGain();
    fifthGain.gain.setValueAtTime(0.28, ctx.currentTime);

    const oscOctave = ctx.createOscillator();
    oscOctave.type = "sine";
    oscOctave.frequency.setValueAtTime(baseHz * this._ratio3, ctx.currentTime);

    const octaveGain = ctx.createGain();
    octaveGain.gain.setValueAtTime(0.16, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(this._lfoHz, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscRoot.connect(filter);
    oscFifth.connect(fifthGain);
    fifthGain.connect(filter);
    oscOctave.connect(octaveGain);
    octaveGain.connect(filter);

    filter.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(ctx.destination);

    oscRoot.start();
    oscFifth.start();
    oscOctave.start();
    lfo.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.analyser = analyser;
    this.filter = filter;
    this.oscRoot = oscRoot;
    this.oscFifth = oscFifth;
    this.oscOctave = oscOctave;
    this.fifthGain = fifthGain;
    this.octaveGain = octaveGain;
    this.lfo = lfo;
    this.lfoGain = lfoGain;
    this._baseHz = baseHz;
    this._volume = volume;
    this._isPlaying = true;
  }

  getWaveformData(out: Float32Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this._isPlaying) return false;
    this.analyser.getFloatTimeDomainData(out);
    return true;
  }

  applyPreset(preset: HarmonicPreset): void {
    this._baseHz = preset.baseHz;
    this._ratio2 = preset.ratio2;
    this._ratio3 = preset.ratio3;
    this._lfoHz = preset.lfoHz;
    this._resonanceQ = preset.resonanceQ;
    this._osc2Type = preset.osc2Type;

    if (!this.ctx || !this._isPlaying) return;
    const now = this.ctx.currentTime;
    this.oscRoot?.frequency.setTargetAtTime(preset.baseHz, now, 0.12);
    if (this.oscFifth) {
      this.oscFifth.type = preset.osc2Type;
      this.oscFifth.frequency.setTargetAtTime(
        preset.baseHz * preset.ratio2,
        now,
        0.12
      );
    }
    this.oscOctave?.frequency.setTargetAtTime(
      preset.baseHz * preset.ratio3,
      now,
      0.12
    );
    this.lfo?.frequency.setTargetAtTime(preset.lfoHz, now, 0.12);
    this.filter?.Q.setTargetAtTime(preset.resonanceQ, now, 0.12);
  }

  setBaseFrequency(hz: number): void {
    this._baseHz = hz;
    if (!this.ctx || !this._isPlaying) return;
    const now = this.ctx.currentTime;
    this.oscRoot?.frequency.setTargetAtTime(hz, now, 0.12);
    this.oscFifth?.frequency.setTargetAtTime(hz * this._ratio2, now, 0.12);
    this.oscOctave?.frequency.setTargetAtTime(hz * this._ratio3, now, 0.12);
  }

  setHarmonicRatios(ratio2: number, ratio3: number): void {
    this._ratio2 = ratio2;
    this._ratio3 = ratio3;
    if (!this.ctx || !this._isPlaying) return;
    const now = this.ctx.currentTime;
    this.oscFifth?.frequency.setTargetAtTime(this._baseHz * ratio2, now, 0.12);
    this.oscOctave?.frequency.setTargetAtTime(this._baseHz * ratio3, now, 0.12);
  }

  setLfoRate(hz: number): void {
    this._lfoHz = Math.max(0.05, Math.min(2.5, hz));
    if (!this.ctx || !this._isPlaying) return;
    this.lfo?.frequency.setTargetAtTime(this._lfoHz, this.ctx.currentTime, 0.12);
  }

  setFilterQ(q: number): void {
    this._resonanceQ = Math.max(0.5, Math.min(8.0, q));
    if (!this.ctx || !this._isPlaying) return;
    this.filter?.Q.setTargetAtTime(this._resonanceQ, this.ctx.currentTime, 0.12);
  }

  setVolume(vol: number): void {
    this._volume = Math.max(0, Math.min(0.6, vol));
    if (!this.ctx || !this.masterGain || !this._isPlaying) return;
    this.masterGain.gain.setTargetAtTime(
      Math.max(0.0001, this._volume),
      this.ctx.currentTime,
      0.08
    );
  }

  updateFromCosmos(params: {
    creationEnergy: number;
    meshSync: number;
    activeNodes: number;
    avgStability: number;
  }): SynthTelemetry {
    const cutoffHz = Math.round(
      280 +
        (params.creationEnergy / 100) * 900 +
        (params.avgStability / 100) * 240
    );
    const detuneCents = Math.round((100 - params.meshSync) * 0.35);

    if (this.ctx && this._isPlaying) {
      const now = this.ctx.currentTime;
      this.filter?.frequency.setTargetAtTime(cutoffHz, now, 0.15);
      this.oscFifth?.detune.setTargetAtTime(detuneCents, now, 0.15);
      this.oscOctave?.detune.setTargetAtTime(-detuneCents * 0.6, now, 0.15);

      const fifthAmp = 0.12 + (params.creationEnergy / 100) * 0.25;
      const octaveAmp = 0.08 + Math.min(1, params.activeNodes / 36) * 0.18;
      this.fifthGain?.gain.setTargetAtTime(fifthAmp, now, 0.2);
      this.octaveGain?.gain.setTargetAtTime(octaveAmp, now, 0.2);
    }

    return {
      active: this._isPlaying,
      baseHz: this._baseHz,
      cutoffHz,
      detuneCents,
    };
  }

  stop(): void {
    if (!this._isPlaying) return;
    const ctx = this.ctx;
    try {
      this.oscRoot?.stop();
      this.oscFifth?.stop();
      this.oscOctave?.stop();
      this.lfo?.stop();
      ctx?.close();
    } catch {
      // Ignore already-stopped oscillator errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.filter = null;
    this.oscRoot = null;
    this.oscFifth = null;
    this.oscOctave = null;
    this.fifthGain = null;
    this.octaveGain = null;
    this.lfo = null;
    this.lfoGain = null;
    this._isPlaying = false;
  }
}
