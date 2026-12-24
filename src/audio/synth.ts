// Procedural Web Audio synthesizer - zero external audio files

type SfxName = 'card_hover' | 'card_draw' | 'hit_physical' | 'hit_fire' | 'hit_cold' | 'hit_lightning' | 'hit_chaos' | 'socket_click' | 'orb_craft' | 'vaal_corrupt' | 'victory' | 'defeat';

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOscillators: OscillatorNode[] = [];
  private initialized = false;

  masterVolume = 0.7;
  sfxVolume = 0.8;
  ambientVolume = 0.3;
  muted = false;

  init(): void {
    if (this.initialized) return;
    try {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.masterGain.gain.value = this.masterVolume;
      this.sfxGain.gain.value = this.sfxVolume;
      this.ambientGain.gain.value = this.ambientVolume;

      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
      this.loadSettings();
    } catch {
      // Audio not available
    }
  }

  private loadSettings(): void {
    try {
      const saved = localStorage.getItem('wraeclast_audio');
      if (saved) {
        const s = JSON.parse(saved);
        this.masterVolume = s.masterVolume ?? 0.7;
        this.sfxVolume = s.sfxVolume ?? 0.8;
        this.ambientVolume = s.ambientVolume ?? 0.3;
        this.muted = s.muted ?? false;
        this.applyVolumes();
      }
    } catch { /* ignore */ }
  }

  saveSettings(): void {
    try {
      localStorage.setItem('wraeclast_audio', JSON.stringify({
        masterVolume: this.masterVolume,
        sfxVolume: this.sfxVolume,
        ambientVolume: this.ambientVolume,
        muted: this.muted,
      }));
    } catch { /* ignore */ }
  }

  applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.ambientGain) return;
    this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    this.sfxGain.gain.value = this.sfxVolume;
    this.ambientGain.gain.value = this.ambientVolume;
  }

  private noiseBuffer(duration: number): AudioBuffer {
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playSfx(name: SfxName): void {
    if (!this.initialized || !this.ctx || !this.sfxGain || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    switch (name) {
      case 'card_hover':
      case 'card_draw': {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(0.035);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(600, now + 0.035);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.035);
        src.connect(filter).connect(gain).connect(this.sfxGain);
        src.start(now);
        break;
      }
      case 'hit_physical': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.18);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.connect(gain).connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case 'hit_fire': {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer(0.26);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        filter.frequency.linearRampToValueAtTime(1200, now + 0.13);
        filter.frequency.linearRampToValueAtTime(200, now + 0.26);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
        src.connect(filter).connect(gain).connect(this.sfxGain);
        src.start(now);
        break;
      }
      case 'hit_cold': {
        [2600, 3400, 4500].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const gain = ctx.createGain();
          const start = now + i * 0.03;
          gain.gain.setValueAtTime(0.2, start);
          gain.gain.exponentialRampToValueAtTime(0.01, start + 0.14);
          osc.connect(gain).connect(this.sfxGain!);
          osc.start(start);
          osc.stop(start + 0.14);
        });
        break;
      }
      case 'hit_lightning': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 800;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        // 60Hz amplitude gating
        for (let i = 0; i < 10; i++) {
          gain.gain.linearRampToValueAtTime(i % 2 === 0 ? 0.3 : 0.05, now + i * 0.016);
        }
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;
        osc.connect(filter).connect(gain).connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }
      case 'hit_chaos': {
        [185, 191].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.24);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
          osc.connect(gain).connect(this.sfxGain!);
          osc.start(now);
          osc.stop(now + 0.24);
        });
        break;
      }
      case 'socket_click': {
        [880, 1320].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.065);
          osc.connect(gain).connect(this.sfxGain!);
          osc.start(now);
          osc.stop(now + 0.065);
        });
        break;
      }
      case 'orb_craft': {
        [523, 659, 784].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const gain = ctx.createGain();
          const start = now + i * 0.08;
          gain.gain.setValueAtTime(0.25, start);
          gain.gain.exponentialRampToValueAtTime(0.01, start + 0.2);
          osc.connect(gain).connect(this.sfxGain!);
          osc.start(start);
          osc.stop(start + 0.2);
        });
        break;
      }
      case 'vaal_corrupt': {
        [65, 92].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.4, now + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          osc.connect(gain).connect(this.sfxGain!);
          osc.start(now);
          osc.stop(now + 0.5);
        });
        break;
      }
      case 'victory': {
        [262, 330, 392, 523].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 2000;
          const gain = ctx.createGain();
          const start = now + i * 0.15;
          gain.gain.setValueAtTime(0.2, start);
          gain.gain.exponentialRampToValueAtTime(0.01, start + 0.4);
          osc.connect(filter).connect(gain).connect(this.sfxGain!);
          osc.start(start);
          osc.stop(start + 0.4);
        });
        break;
      }
      case 'defeat': {
        [196, 185, 147, 110].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 500;
          const gain = ctx.createGain();
          const start = now + i * 0.25;
          gain.gain.setValueAtTime(0.25, start);
          gain.gain.exponentialRampToValueAtTime(0.01, start + 0.5);
          osc.connect(filter).connect(gain).connect(this.sfxGain!);
          osc.start(start);
          osc.stop(start + 0.5);
        });
        break;
      }
    }
  }

  startAmbient(act: 1 | 2 | 3): void {
    if (!this.initialized || !this.ctx || !this.ambientGain) return;
    this.stopAmbient();
    const ctx = this.ctx;

    // Base frequencies per act
    const baseFreq = act === 1 ? 146.83 : act === 2 ? 130.81 : 110.0; // D3, C3, A2

    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseFreq * (i === 0 ? 1 : 1.005); // detuned
      const gain = ctx.createGain();
      gain.gain.value = 0.05;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      // Slow LFO on filter
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 200;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();

      osc.connect(filter).connect(gain).connect(this.ambientGain);
      osc.start();
      this.ambientOscillators.push(osc, lfo);
    }
  }

  stopAmbient(): void {
    for (const osc of this.ambientOscillators) {
      try { osc.stop(); } catch { /* already stopped */ }
    }
    this.ambientOscillators = [];
  }
}

export const audioSynth = new AudioSynthesizer();
