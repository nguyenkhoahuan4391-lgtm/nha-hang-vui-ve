import type { AudioSettings, SeasonId } from '../types/game';
import { rainAudioEngine } from './weather/rainAudio';

// ============================================================================
// HỆ THỐNG ÂM THANH V2.2.3: NHẠC NỀN MP3 HÀNG RONG + SFX WEB AUDIO SẮC NÉT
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

const BGM_FADE_DURATION_MS = 600;
const BGM_FADE_STEPS = 15;

function resolveHangRongBgmUrl(): string {
  return './audio/bgm-hang-rong.mp3';
}

class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private fadeTimerId: number | null = null;
  private settings: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
  };
  private unlocked = false;
  private pausedByVisibility = false;

  public constructor() {
    if (typeof window !== 'undefined') {
      const unlockHandler = () => this.unlock();
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
      window.addEventListener('keydown', unlockHandler, { passive: true });
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined' || !this.bgmAudio) return;
    if (document.hidden) {
      if (!this.bgmAudio.paused) {
        this.pausedByVisibility = true;
        this.clearFadeTimer();
        this.bgmAudio.pause();
      }
    } else if (this.pausedByVisibility) {
      this.pausedByVisibility = false;
      if (this.settings.bgmEnabled && this.unlocked) {
        this.startBgmWithFade();
      }
    }
  };

  private ensureBgmElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.bgmAudio) {
      const el = new Audio(resolveHangRongBgmUrl());
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.bgmAudio = el;
    }
    return this.bgmAudio;
  }

  private getTargetBgmVolume(): number {
    return Math.min(0.45, Math.max(0, Number((this.settings.bgmVolume * 0.9).toFixed(3))));
  }

  private clearFadeTimer(): void {
    if (this.fadeTimerId !== null) {
      window.clearInterval(this.fadeTimerId);
      this.fadeTimerId = null;
    }
  }

  // Giữ tương thích chữ ký với call-site đổi mùa lễ hội (nhạc nền thống nhất bài Hàng Rong MP3)
  public setSeasonTheme(_seasonId: SeasonId | null): void {
    void _seasonId;
  }

  public syncSettings(next: AudioSettings): void {
    this.settings = next;
    rainAudioEngine.syncMasterAudio(next.sfxEnabled, next.sfxVolume);
    if (!next.bgmEnabled || this.getTargetBgmVolume() <= 0.002) {
      this.stopBgmLoop();
      return;
    }
    if (this.unlocked) {
      if (this.bgmAudio && !this.bgmAudio.paused) {
        this.clearFadeTimer();
        this.bgmAudio.volume = this.getTargetBgmVolume();
      } else if (typeof document === 'undefined' || !document.hidden) {
        this.startBgmWithFade();
      }
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      rainAudioEngine.unlockWithContext(this.ctx);
      rainAudioEngine.syncMasterAudio(this.settings.sfxEnabled, this.settings.sfxVolume);
    }
    this.unlocked = true;
    if (this.settings.bgmEnabled && (typeof document === 'undefined' || !document.hidden)) {
      this.startBgmWithFade();
    }
  }

  public getBgmDiagnostics(): {
    src: string;
    paused: boolean;
    duration: number;
    volume: number;
    readyState: number;
  } {
    const el = this.ensureBgmElement();
    return {
      src: el?.src ?? resolveHangRongBgmUrl(),
      paused: el ? el.paused : true,
      duration: el && Number.isFinite(el.duration) ? el.duration : 0,
      volume: el ? el.volume : 0,
      readyState: el ? el.readyState : 0,
    };
  }

  private startBgmWithFade(): void {
    if (!this.settings.bgmEnabled) return;
    const targetVol = this.getTargetBgmVolume();
    if (targetVol <= 0.002) return;
    const el = this.ensureBgmElement();
    if (!el) return;
    if (!el.paused) {
      el.volume = targetVol;
      return;
    }

    this.clearFadeTimer();
    el.volume = 0;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.runFadeIn(el, targetVol);
        })
        .catch(() => {
          // Chặn autoplay hợp lệ trước khi có user gesture — không ném lỗi Console
        });
    } else {
      this.runFadeIn(el, targetVol);
    }
  }

  private runFadeIn(el: HTMLAudioElement, targetVol: number): void {
    this.clearFadeTimer();
    let step = 0;
    const stepMs = Math.max(20, Math.round(BGM_FADE_DURATION_MS / BGM_FADE_STEPS));
    this.fadeTimerId = window.setInterval(() => {
      if (!this.settings.bgmEnabled || el.paused) {
        this.clearFadeTimer();
        return;
      }
      step += 1;
      const ratio = Math.min(1, step / BGM_FADE_STEPS);
      el.volume = Number((targetVol * ratio).toFixed(3));
      if (ratio >= 1) {
        this.clearFadeTimer();
      }
    }, stepMs);
  }

  private stopBgmLoop(): void {
    this.clearFadeTimer();
    this.pausedByVisibility = false;
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this.bgmAudio.pause();
    }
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
