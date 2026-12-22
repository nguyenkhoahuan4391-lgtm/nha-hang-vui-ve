// ============================================================================
// ÂM THANH MƯA TỰ NHIÊN BẰNG WEB AUDIO (PINK/BROWN NOISE LỌC BĂNG THÔNG MỀM)
// Tự động biến thiên mượt theo cường độ mưa & đồng bộ nút âm lượng/tắt tiếng Cài đặt
// ============================================================================

class ProceduralRainAudio {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private masterGain: GainNode | null = null;
  private patterFilter: BiquadFilterNode | null = null;
  private started = false;
  private enabled = true;
  private volume = 0.65;
  private currentIntensity = 0;

  public syncMasterAudio(sfxEnabled: boolean, sfxVolume: number): void {
    this.enabled = sfxEnabled;
    this.volume = Math.max(0, Math.min(1, sfxVolume));
    this.applyGain();
  }

  public unlockWithContext(audioCtx: AudioContext | null): void {
    if (!audioCtx || this.ctx === audioCtx) return;
    this.ctx = audioCtx;
    this.ensureGraph();
    this.applyGain();
  }

  public updateIntensity(rainIntensity: number): void {
    const clamped = Math.max(0, Math.min(1, rainIntensity));
    if (Math.abs(clamped - this.currentIntensity) < 0.008) return;
    this.currentIntensity = clamped;
    this.applyGain();
  }

  private ensureGraph(): void {
    if (!this.ctx || this.started) return;
    try {
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);

      // Bộ lọc Voss-McCartney 7 tầng sinh Pink/Brown noise mượt tự nhiên như tiếng mưa rơi mái ngói
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1850;
      lowpass.Q.value = 0.7;

      const highpass = this.ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 260;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();

      this.source = src;
      this.patterFilter = lowpass;
      this.masterGain = gain;
      this.started = true;
    } catch {
      // Bỏ qua nếu Web Audio chưa mở khóa
    }
  }

  private applyGain(): void {
    if (!this.ctx || !this.masterGain || !this.patterFilter) return;
    if (this.ctx.state !== 'running') return;
    const isHidden = typeof document !== 'undefined' && document.hidden;
    const active = this.enabled && !isHidden && this.currentIntensity > 0.01;
    // Giữ tiếng mưa dịu nhẹ êm tai (tối đa ~0.22 để không lấn nhạc Hàng Rong & SFX)
    const targetGain = active ? this.currentIntensity * this.volume * 0.22 : 0;
    const targetCutoff = 950 + this.currentIntensity * 1450;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.28);
    this.patterFilter.frequency.setTargetAtTime(targetCutoff, now, 0.35);
  }

  public dispose(): void {
    try {
      this.source?.stop();
    } catch {
      // noop
    }
    this.source = null;
    this.masterGain = null;
    this.patterFilter = null;
    this.started = false;
  }
}

export const rainAudioEngine = new ProceduralRainAudio();
