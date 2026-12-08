import type { AudioSettings } from '../types/game';

// ============================================================================
// HỆ THỐNG ÂM THANH THUẦN WEB AUDIO API (0 KB FILE NGOÀI, TỰ MỞ KHÓA TRÊN MOBILE)
// BGM Acoustic Bossa-Nova ấm cúng + 8 hiệu ứng SFX chuẩn quán ăn Zing Me
// ============================================================================

export type SfxId =
  | 'cook_start'
  | 'dish_ready'
  | 'coin_gain'
  | 'place_item'
  | 'sweep_trash'
  | 'stomp_roach'
  | 'eat_taste'
  | 'fanfare';

// Hợp âm Bossa-Nova êm dịu (Fmaj7 -> G7 -> Em7 -> Am7 -> Dm7 -> G13 -> Cmaj9 -> C6)
const BOSSA_CHORDS: readonly (readonly number[])[] = [
  [174.61, 261.63, 329.63, 440.0],
  [196.0, 293.66, 349.23, 493.88],
  [164.81, 246.94, 329.63, 392.0],
  [220.0, 261.63, 329.63, 440.0],
  [146.83, 261.63, 349.23, 440.0],
  [196.0, 293.66, 349.23, 440.0],
  [130.81, 246.94, 329.63, 392.0],
  [130.81, 220.0, 329.63, 392.0],
];

const MELODY_NOTES: readonly number[] = [
  523.25, 0, 587.33, 659.25, 0, 587.33, 523.25, 440.0,
  493.88, 0, 587.33, 659.25, 587.33, 0, 493.88, 392.0,
  523.25, 587.33, 659.25, 0, 783.99, 659.25, 587.33, 0,
  523.25, 0, 440.0, 493.88, 523.25, 0, 392.0, 0,
];

class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
  };
  private bgmTimerId: number | null = null;
  private stepIdx = 0;
  private unlocked = false;

  public constructor() {
    if (typeof window !== 'undefined') {
      const unlockHandler = () => this.unlock();
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
      window.addEventListener('keydown', unlockHandler, { passive: true });
    }
  }

  public syncSettings(next: AudioSettings): void {
    this.settings = next;
    if (!next.bgmEnabled) {
      this.stopBgmLoop();
    } else if (this.unlocked) {
      this.startBgmLoop();
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.settings.bgmEnabled) {
      this.startBgmLoop();
    }
  }

  private startBgmLoop(): void {
    if (this.bgmTimerId !== null || !this.settings.bgmEnabled) return;
    // Nhịp 96 BPM -> mỗi nốt móc đơn ~312ms
    this.bgmTimerId = window.setInterval(() => {
      this.playBgmStep();
    }, 312);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private playBgmStep(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.settings.bgmEnabled) return;
    const vol = this.settings.bgmVolume * 0.16;
    if (vol <= 0.002) return;

    const now = this.ctx.currentTime;
    const chord = BOSSA_CHORDS[Math.floor(this.stepIdx / 4) % BOSSA_CHORDS.length];
    const beatInBar = this.stepIdx % 4;

    // Tiếng bass guitar mộc ở phách 0 và phách 2.5 kiểu Bossa-Nova
    if (beatInBar === 0 || beatInBar === 2) {
      this.pluckTone(chord[0], now, 0.36, vol * 1.15, 'triangle');
    }

    // Rải hợp âm guitar nylon ấm ở phách nghịch
    if (beatInBar === 1 || beatInBar === 3) {
      this.pluckTone(chord[1], now, 0.24, vol * 0.62, 'sine');
      this.pluckTone(chord[2], now + 0.02, 0.24, vol * 0.56, 'triangle');
      this.pluckTone(chord[3], now + 0.04, 0.22, vol * 0.48, 'sine');
    }

    // Giai điệu chính nhẹ nhàng
    const mel = MELODY_NOTES[this.stepIdx % MELODY_NOTES.length];
    if (mel > 0) {
      this.pluckTone(mel, now, 0.32, vol * 0.72, 'triangle');
    }

    this.stepIdx = (this.stepIdx + 1) % 32;
  }

  private pluckTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1550, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playSfx(id: SfxId): void {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0.01) return;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const v = this.settings.sfxVolume * 0.24;

    switch (id) {
      case 'coin_gain':
        this.pluckTone(987.77, now, 0.11, v, 'sine');
        this.pluckTone(1318.51, now + 0.075, 0.22, v * 1.1, 'sine');
        break;

      case 'dish_ready':
        this.pluckTone(1318.51, now, 0.35, v * 1.1, 'sine');
        this.pluckTone(2637.02, now + 0.01, 0.25, v * 0.55, 'triangle');
        break;

      case 'cook_start':
        this.playNoiseBurst(now, 0.24, 1400, v * 0.65);
        this.pluckTone(220, now, 0.12, v * 0.8, 'triangle');
        break;

      case 'place_item':
        this.pluckTone(277.18, now, 0.09, v * 0.85, 'triangle');
        this.pluckTone(415.3, now + 0.05, 0.12, v * 0.9, 'triangle');
        break;

      case 'sweep_trash':
        this.playNoiseBurst(now, 0.18, 850, v * 0.75);
        this.playNoiseBurst(now + 0.11, 0.14, 1100, v * 0.55);
        break;

      case 'stomp_roach': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.11);
        gain.gain.setValueAtTime(v * 1.2, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      }

      case 'eat_taste':
        this.pluckTone(523.25, now, 0.1, v * 0.85, 'triangle');
        this.pluckTone(659.25, now + 0.08, 0.1, v * 0.85, 'triangle');
        this.pluckTone(783.99, now + 0.16, 0.18, v * 0.95, 'triangle');
        break;

      case 'fanfare':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          this.pluckTone(freq, now + idx * 0.085, 0.32, v * 1.05, 'triangle');
        });
        break;
    }
  }

  private playNoiseBurst(startTime: number, duration: number, centerFreq: number, peakGain: number): void {
    if (!this.ctx) return;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.8, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
  }
}

export const soundEngine = new WebAudioEngine();
