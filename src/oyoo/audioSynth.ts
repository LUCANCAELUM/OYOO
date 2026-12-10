/**
 * Web Audio API ambient harmonic synthesizer for the Cosmic Engine.
 * Maps Cosmos simulation parameters (creation energy, mesh sync, node count,
 * and average stability) to oscillators and a resonant low-pass filter.
 */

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
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume), ctx.currentTime + 0.6);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.Q.setValueAtTime(1.8, ctx.currentTime);

    const oscRoot = ctx.createOscillator();
    oscRoot.type = "sine";
    oscRoot.frequency.setValueAtTime(baseHz, ctx.currentTime);

    const oscFifth = ctx.createOscillator();
    oscFifth.type = "triangle";
    oscFifth.frequency.setValueAtTime(baseHz * 1.5, ctx.currentTime);

    const fifthGain = ctx.createGain();
    fifthGain.gain.setValueAtTime(0.28, ctx.currentTime);

    const oscOctave = ctx.createOscillator();
    oscOctave.type = "sine";
    oscOctave.frequency.setValueAtTime(baseHz * 2, ctx.currentTime);

    const octaveGain = ctx.createGain();
    octaveGain.gain.setValueAtTime(0.16, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);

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

  setBaseFrequency(hz: number): void {
    this._baseHz = hz;
    if (!this.ctx || !this._isPlaying) return;
    const now = this.ctx.currentTime;
    this.oscRoot?.frequency.setTargetAtTime(hz, now, 0.12);
    this.oscFifth?.frequency.setTargetAtTime(hz * 1.5, now, 0.12);
    this.oscOctave?.frequency.setTargetAtTime(hz * 2, now, 0.12);
  }

  setVolume(vol: number): void {
    this._volume = Math.max(0, Math.min(0.6, vol));
    if (!this.ctx || !this.masterGain || !this._isPlaying) return;
    this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this._volume), this.ctx.currentTime, 0.08);
  }

  updateFromCosmos(params: {
    creationEnergy: number;
    meshSync: number;
    activeNodes: number;
    avgStability: number;
  }): SynthTelemetry {
    const cutoffHz = Math.round(280 + (params.creationEnergy / 100) * 900 + (params.avgStability / 100) * 240);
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
