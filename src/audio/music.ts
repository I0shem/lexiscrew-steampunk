import type { ThemeId } from '../data/types';

const MASTER_MAX_GAIN = 0.14;
const TEMPO_SCALE = 1.42;

/**
 * Pure Web Audio API lookahead background music scheduler.
 * Zero external audio files, gentle ambient mix adapted to the selected theme:
 * - christmas: Soft music-box arrangement inspired by Ukrainian "Щедрик" (G minor)
 * - dark: Mellow Victorian clockwork waltz (D minor, 3/4)
 * - light: Calm sunny salon harp melody (C major, 4/4)
 */
const NOTE: Record<string, number> = {
  G2: 98.0, F2: 87.31, Eb2: 77.78, D2: 73.42, Bb2: 116.54, C3: 130.81, D3: 146.83, Eb3: 155.56,
  F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63,
  F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88, C5: 523.25, Cs5: 554.37,
  D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33,
};

interface NoteEvent {
  mel?: string;
  bass?: string;
  dur: number;
  bell?: boolean;
  tick?: boolean;
}

// Christmas — gentle "Щедрик" (Carol of the Bells) motif in G minor with breathing pauses
const CHRISTMAS_SEQ: NoteEvent[] = [
  { mel: 'Bb4', bass: 'G2', dur: 0.24, bell: true }, { mel: 'A4', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'G4', dur: 0.24 },
  { mel: 'Bb4', bass: 'G2', dur: 0.24 }, { mel: 'A4', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'G4', dur: 0.24 },
  { dur: 0.48 },
  { mel: 'Bb4', bass: 'F2', dur: 0.24, bell: true }, { mel: 'A4', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'G4', dur: 0.24 },
  { mel: 'Bb4', bass: 'Eb2', dur: 0.24 }, { mel: 'A4', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'G4', dur: 0.24 },
  { dur: 0.48 },

  { mel: 'D5', bass: 'G2', dur: 0.24, bell: true }, { mel: 'C5', dur: 0.16 }, { mel: 'D5', dur: 0.16 }, { mel: 'Bb4', dur: 0.24 },
  { mel: 'D5', bass: 'F2', dur: 0.24 }, { mel: 'C5', dur: 0.16 }, { mel: 'D5', dur: 0.16 }, { mel: 'Bb4', dur: 0.24 },
  { dur: 0.48 },
  { mel: 'G5', bass: 'Eb2', dur: 0.24, bell: true }, { mel: 'G5', dur: 0.16 }, { mel: 'G5', dur: 0.16 }, { mel: 'F5', dur: 0.16 }, { mel: 'Eb5', dur: 0.16 },
  { mel: 'D5', bass: 'D2', dur: 0.24, bell: true }, { mel: 'D5', dur: 0.16 }, { mel: 'D5', dur: 0.16 }, { mel: 'C5', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 },
  { dur: 0.48 },

  { mel: 'C5', bass: 'C3', dur: 0.24 }, { mel: 'C5', dur: 0.16 }, { mel: 'C5', dur: 0.16 }, { mel: 'D5', dur: 0.16 }, { mel: 'C5', dur: 0.16 },
  { mel: 'G4', bass: 'D2', dur: 0.24, bell: true }, { mel: 'A4', dur: 0.16 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'A4', dur: 0.24 },
  { dur: 0.48 },
  { mel: 'D4', bass: 'D2', dur: 0.20 }, { mel: 'E4', dur: 0.16 }, { mel: 'Fs4', dur: 0.16 }, { mel: 'G4', dur: 0.20 },
  { mel: 'A4', bass: 'D2', dur: 0.20 }, { mel: 'Bb4', dur: 0.16 }, { mel: 'C5', dur: 0.20 }, { mel: 'D5', dur: 0.28, bell: true },
  { dur: 0.48 },
];

// Dark — mellow Victorian Clockwork Waltz in D minor (3/4 feel)
const DARK_SEQ: NoteEvent[] = [
  { mel: 'A4', bass: 'D3', dur: 0.36, tick: true }, { mel: 'F4', dur: 0.28 }, { mel: 'D4', dur: 0.28, tick: true },
  { mel: 'Bb4', bass: 'Bb2', dur: 0.36, tick: true }, { mel: 'F4', dur: 0.28 }, { mel: 'D4', dur: 0.28, tick: true },
  { dur: 0.48 },
  { mel: 'G4', bass: 'G3', dur: 0.36, tick: true }, { mel: 'Bb4', dur: 0.28 }, { mel: 'D5', dur: 0.28, tick: true },
  { mel: 'Cs5', bass: 'A3', dur: 0.36, tick: true }, { mel: 'A4', dur: 0.28 }, { mel: 'E4', dur: 0.28, tick: true },
  { dur: 0.48 },

  { mel: 'F5', bass: 'D3', dur: 0.36, tick: true }, { mel: 'E5', dur: 0.28 }, { mel: 'D5', dur: 0.28, tick: true },
  { mel: 'C5', bass: 'C3', dur: 0.36, tick: true }, { mel: 'Bb4', dur: 0.28 }, { mel: 'A4', dur: 0.28, tick: true },
  { dur: 0.48 },
  { mel: 'G4', bass: 'Bb2', dur: 0.36, tick: true }, { mel: 'F4', dur: 0.28 }, { mel: 'G4', dur: 0.28, tick: true },
  { mel: 'A4', bass: 'A3', dur: 0.42, tick: true }, { mel: 'E4', dur: 0.28 }, { mel: 'A4', dur: 0.28 },
  { dur: 0.48 },
];

// Light — calm Victorian Salon Harp in C major
const LIGHT_SEQ: NoteEvent[] = [
  { mel: 'E5', bass: 'C3', dur: 0.28 }, { mel: 'C5', dur: 0.24 }, { mel: 'G4', dur: 0.24 }, { mel: 'C5', dur: 0.28 },
  { mel: 'D5', bass: 'G3', dur: 0.28 }, { mel: 'B4', dur: 0.24 }, { mel: 'G4', dur: 0.24 }, { mel: 'B4', dur: 0.28 },
  { dur: 0.48 },
  { mel: 'C5', bass: 'A3', dur: 0.28 }, { mel: 'E5', dur: 0.24 }, { mel: 'A4', dur: 0.24 }, { mel: 'E5', dur: 0.28 },
  { mel: 'F5', bass: 'F3', dur: 0.28 }, { mel: 'C5', dur: 0.24 }, { mel: 'A4', dur: 0.24 }, { mel: 'C5', dur: 0.28 },
  { dur: 0.48 },

  { mel: 'G5', bass: 'C3', dur: 0.28 }, { mel: 'E5', dur: 0.24 }, { mel: 'C5', dur: 0.24 }, { mel: 'E5', dur: 0.28 },
  { mel: 'F5', bass: 'D3', dur: 0.28 }, { mel: 'D5', dur: 0.24 }, { mel: 'A4', dur: 0.24 }, { mel: 'D5', dur: 0.28 },
  { dur: 0.48 },
  { mel: 'E5', bass: 'G3', dur: 0.28 }, { mel: 'D5', dur: 0.24 }, { mel: 'C5', dur: 0.24 }, { mel: 'B4', dur: 0.28 },
  { mel: 'C5', bass: 'C3', dur: 0.56 }, { mel: 'G4', dur: 0.42 },
  { dur: 0.48 },
];

export class ThemeMusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private enabled = true;
  private started = false;
  private theme: ThemeId = 'christmas';
  private volume = 0.32;
  private stepIndex = 0;
  private nextNoteTime = 0;

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? MASTER_MAX_GAIN * this.volume : 0, this.ctx.currentTime, 0.06);
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(enabled ? MASTER_MAX_GAIN * this.volume : 0.0, this.ctx.currentTime, 0.09);
    }
    if (enabled && this.started) {
      this.ensureContext();
      this.startScheduler();
    } else if (!enabled) {
      this.stopScheduler();
    }
  }

  public setTheme(theme: ThemeId): void {
    if (this.theme === theme) return;
    this.theme = theme;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextNoteTime = Math.max(this.nextNoteTime, this.ctx.currentTime + 0.05);
    }
  }

  public unlockAndStart(): void {
    this.started = true;
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.startScheduler();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1650;
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? MASTER_MAX_GAIN * this.volume : 0;
        this.master.connect(lp);
        lp.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private startScheduler(): void {
    if (this.timer !== null || !this.ctx) return;
    this.nextNoteTime = Math.max(this.nextNoteTime, this.ctx.currentTime + 0.06);
    this.timer = window.setInterval(() => {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
      const seq = this.theme === 'christmas' ? CHRISTMAS_SEQ : this.theme === 'dark' ? DARK_SEQ : LIGHT_SEQ;
      while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
        const ev = seq[this.stepIndex % seq.length];
        this.scheduleEvent(ev, this.nextNoteTime);
        this.nextNoteTime += ev.dur * TEMPO_SCALE;
        this.stepIndex = (this.stepIndex + 1) % seq.length;
      }
    }, 100);
  }

  private stopScheduler(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private scheduleEvent(ev: NoteEvent, time: number): void {
    if (!this.ctx || !this.master) return;
    const melFreq = ev.mel ? NOTE[ev.mel] : undefined;
    if (melFreq) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.theme === 'dark' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(melFreq, time);
      const peak = this.theme === 'light' ? 0.10 : 0.115;
      const decay = (this.theme === 'christmas' ? ev.dur * 2.1 : ev.dur * 1.85) * TEMPO_SCALE;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.032);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + decay);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + decay + 0.03);

      // Gentle music-box overtone for Christmas & Light
      if (this.theme !== 'dark') {
        const ov = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        ov.type = 'sine';
        ov.frequency.setValueAtTime(melFreq * 2, time);
        og.gain.setValueAtTime(0.0001, time);
        og.gain.linearRampToValueAtTime(this.theme === 'christmas' ? 0.018 : 0.012, time + 0.024);
        og.gain.exponentialRampToValueAtTime(0.0006, time + decay * 0.65);
        ov.connect(og);
        og.connect(this.master);
        ov.start(time);
        ov.stop(time + decay + 0.03);
      }
    }

    const bassFreq = ev.bass ? NOTE[ev.bass] : undefined;
    if (bassFreq) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.105, time + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.78);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.85);
    }

    if (ev.bell && this.theme === 'christmas') {
      const len = Math.floor(this.ctx.sampleRate * 0.06);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.setValueAtTime(6200, time);
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.015, time);
      bg.gain.exponentialRampToValueAtTime(0.0008, time + 0.06);
      src.connect(bp);
      bp.connect(bg);
      bg.connect(this.master);
      src.start(time);
    }

    if (ev.tick && this.theme === 'dark') {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(980, time);
      o.frequency.exponentialRampToValueAtTime(420, time + 0.025);
      g.gain.setValueAtTime(0.008, time);
      g.gain.exponentialRampToValueAtTime(0.0006, time + 0.028);
      o.connect(g);
      g.connect(this.master);
      o.start(time);
      o.stop(time + 0.032);
    }
  }
}

export const music = new ThemeMusicEngine();
