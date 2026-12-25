// Procedural Web Audio synthesizer: zero external audio files.
// Lazy-initializes AudioContext on first user gesture; settings persist to localStorage.

export type SfxName =
  | 'card_hover' | 'card_draw' | 'hit_physical' | 'hit_fire' | 'hit_cold' | 'hit_lightning'
  | 'hit_chaos' | 'socket_click' | 'orb_craft' | 'vaal_corrupt' | 'victory_fanfare' | 'defeat_toll';

export interface SynthSettings {
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  muted: boolean;
}

const SETTINGS_KEY = 'wraeclast_spire_audio_v1';

function loadSettings(): SynthSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { masterVolume: 0.8, sfxVolume: 0.8, ambientVolume: 0.4, muted: false, ...JSON.parse(raw) };
  } catch { /* fresh start */ }
  return { masterVolume: 0.8, sfxVolume: 0.8, ambientVolume: 0.4, muted: false };
}

class ProceduralSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  settings: SynthSettings = loadSettings();

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.settings.muted ? 0 : this.settings.masterVolume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  updateSettings(patch: Partial<SynthSettings>): void {
    this.settings = { ...this.settings, ...patch };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch { /* storage unavailable */ }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.settings.muted ? 0 : this.settings.masterVolume, this.ctx.currentTime, 0.05);
    }
    if (this.ambientNodes.length > 0 && this.ctx) {
      // ambient gain node is always last in ambientNodes
      const ambientGain = this.ambientNodes[this.ambientNodes.length - 1] as GainNode;
      ambientGain.gain.setTargetAtTime(this.settings.muted ? 0 : this.settings.ambientVolume * 0.5, this.ctx.currentTime, 0.1);
    }
  }

  private noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  play(name: SfxName): void {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.settings.muted) return;
    const out = ctx.createGain();
    out.gain.value = this.settings.sfxVolume;
    out.connect(this.master);
    const t = ctx.currentTime;
    switch (name) {
      case 'card_hover':
      case 'card_draw': {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(ctx, 0.05);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800, t);
        filter.frequency.exponentialRampToValueAtTime(600, t + 0.035);
        src.connect(filter).connect(out);
        src.start(t);
        src.stop(t + 0.05);
        break;
      }
      case 'hit_physical': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(130, t);
        osc.frequency.exponentialRampToValueAtTime(36, t + 0.18);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.6, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.2);
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(ctx, 0.04);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 800;
        src.connect(lp).connect(out);
        src.start(t);
        break;
      }
      case 'hit_fire': {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(ctx, 0.26);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.linearRampToValueAtTime(1200, t + 0.1);
        filter.frequency.exponentialRampToValueAtTime(200, t + 0.26);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        src.connect(filter).connect(g).connect(out);
        src.start(t);
        break;
      }
      case 'hit_cold': {
        for (const [i, freq] of [2600, 3400, 4500].entries()) {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          const start = t + i * 0.02;
          g.gain.setValueAtTime(0.25, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
          osc.connect(g).connect(out);
          osc.start(start);
          osc.stop(start + 0.16);
        }
        break;
      }
      case 'hit_lightning': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 90;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.3, t);
        for (let i = 0; i < 6; i++) {
          g.gain.setValueAtTime(i % 2 === 0 ? 0.3 : 0.02, t + i * 0.026);
        }
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.18);
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(ctx, 0.16);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2500;
        src.connect(hp).connect(out);
        src.start(t);
        break;
      }
      case 'hit_chaos': {
        for (const freq of [185, 191]) {
          const osc = ctx.createOscillator();
          osc.type = freq === 185 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.24);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.3, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
          osc.connect(g).connect(out);
          osc.start(t);
          osc.stop(t + 0.26);
        }
        break;
      }
      case 'socket_click': {
        for (const freq of [880, 1320]) {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.3, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
          osc.connect(g).connect(out);
          osc.start(t);
          osc.stop(t + 0.08);
        }
        break;
      }
      case 'orb_craft': {
        [523, 659, 784].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          const start = t + i * 0.09;
          g.gain.setValueAtTime(0.25, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
          osc.connect(g).connect(out);
          osc.start(start);
          osc.stop(start + 0.32);
        });
        break;
      }
      case 'vaal_corrupt': {
        for (const freq of [65, 92]) {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 400;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.4, t + 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
          osc.connect(lp).connect(g).connect(out);
          osc.start(t);
          osc.stop(t + 1);
        }
        break;
      }
      case 'victory_fanfare': {
        [[220, 0], [277, 0.12], [330, 0.24], [440, 0.36]].forEach(([freq, delay]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 1200;
          const g = ctx.createGain();
          const start = t + delay;
          g.gain.setValueAtTime(0.2, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
          osc.connect(lp).connect(g).connect(out);
          osc.start(start);
          osc.stop(start + 0.55);
        });
        break;
      }
      case 'defeat_toll': {
        [[110, 0], [110, 0.7]].forEach(([freq, delay]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          const start = t + delay;
          g.gain.setValueAtTime(0.35, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + 1.2);
          osc.connect(g).connect(out);
          osc.start(start);
          osc.stop(start + 1.3);
        });
        break;
      }
    }
  }

  startAmbient(act: 1 | 2 | 3): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    this.stopAmbient();
    // Biome drone: 2 detuned oscillators + slow LFO filter sweep + wind noise
    const base = act === 1 ? 73.42 : act === 2 ? 65.41 : 55;
    const gain = ctx.createGain();
    gain.gain.value = this.settings.muted ? 0 : this.settings.ambientVolume * 0.5;
    gain.connect(this.master);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    filter.connect(gain);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 250;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
    for (const detune of [0, 3]) {
      const osc = ctx.createOscillator();
      osc.type = act === 2 ? 'sawtooth' : 'sine';
      osc.frequency.value = base;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start();
      this.ambientNodes.push(osc);
    }
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer(ctx, 2);
    wind.loop = true;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.04;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 300;
    wind.connect(windFilter).connect(windGain).connect(gain);
    wind.start();
    this.ambientNodes.push(wind, lfo, gain);
  }

  stopAmbient(): void {
    for (const node of this.ambientNodes) {
      try {
        (node as OscillatorNode).stop?.();
      } catch { /* already stopped */ }
      try {
        node.disconnect();
      } catch { /* already disconnected */ }
    }
    this.ambientNodes = [];
  }
}

export const synth = new ProceduralSynth();
