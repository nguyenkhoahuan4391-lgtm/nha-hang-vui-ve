import type { AudioSettings, SeasonId } from '../types/game';
import { type BgmThemePattern, DEFAULT_BOSSA_BGM, SEASON_BGM_MAP } from './audioThemes';

// ============================================================================
// HỆ THỐNG ÂM THANH WEB AUDIO API V2.1: 7 GIAI ĐIỆU MÙA LỄ HỘI + SFX QUAY HÒM CS2
// ============================================================================

export type SfxId =
  | 'cook_start'
  | 'dish_ready'
  | 'coin_gain'
  | 'place_item'
  | 'sweep_trash'
  | 'stomp_roach'
  | 'eat_taste'
  | 'fanfare'
  | 'gacha_tick'
  | 'gacha_win';

class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
  };
  private currentSeason: SeasonId | null = null;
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

  public setSeasonTheme(seasonId: SeasonId | null): void {
    if (this.currentSeason === seasonId) return;
    this.currentSeason = seasonId;
    this.stepIdx = 0;
    if (this.bgmTimerId !== null) {
      this.stopBgmLoop();
      if (this.settings.bgmEnabled && this.unlocked) {
        this.startBgmLoop();
      }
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
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

  private getActivePattern(): BgmThemePattern {
    return this.currentSeason ? SEASON_BGM_MAP[this.currentSeason] : DEFAULT_BOSSA_BGM;
  }

  private startBgmLoop(): void {
    if (this.bgmTimerId !== null || !this.settings.bgmEnabled) return;
    const pat = this.getActivePattern();
    this.bgmTimerId = window.setInterval(() => {
      this.playBgmStep();
    }, pat.tempoMs);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private playBgmStep(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.settings.bgmEnabled) return;
    const vol = this.settings.bgmVolume * 0.15;
    if (vol <= 0.002) return;

    const pat = this.getActivePattern();
    const now = this.ctx.currentTime;
    const chord = pat.chords[Math.floor(this.stepIdx / 4) % pat.chords.length];
    const beatInBar = this.stepIdx % 4;

    if (beatInBar === 0 || beatInBar === 2) {
      this.pluckTone(chord[0], now, 0.34, vol * 1.1, 'triangle');
    }
    if (beatInBar === 1 || beatInBar === 3) {
      this.pluckTone(chord[1], now, 0.22, vol * 0.56, 'sine');
      this.pluckTone(chord[2], now + 0.02, 0.22, vol * 0.52, 'triangle');
    }

    const mel = pat.melody[this.stepIdx % pat.melody.length];
    if (mel > 0) {
      this.pluckTone(mel, now, 0.3, vol * 0.72, pat.wave);
    }

    this.stepIdx = (this.stepIdx + 1) % pat.melody.length;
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
    filter.frequency.setValueAtTime(1600, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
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
        this.playNoiseBurst(now, 0.22, 1400, v * 0.65);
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
      case 'stomp_roach':
        this.pluckTone(165, now, 0.11, v, 'sine');
        break;
      case 'eat_taste':
        this.pluckTone(523.25, now, 0.1, v * 0.85, 'triangle');
        this.pluckTone(659.25, now + 0.08, 0.1, v * 0.85, 'triangle');
        break;
      case 'fanfare':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          this.pluckTone(freq, now + idx * 0.085, 0.32, v * 1.05, 'triangle');
        });
        break;
      case 'gacha_tick':
        this.pluckTone(920, now, 0.032, v * 0.55, 'square');
        break;
      case 'gacha_win':
        [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((freq, idx) => {
          this.pluckTone(freq, now + idx * 0.07, 0.36, v * 1.15, 'triangle');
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
