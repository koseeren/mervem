/**
 * Harici dosya gerektirmeyen, Web Audio API tabanlı akustik ses motoru.
 * iOS Safari uyumluluğu için AudioContext yalnızca ilk kullanıcı dokunuşunda oluşturulur ve açılır.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Sessizce geç (tarayıcı politikası)
      });
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const duration = 1.6;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Yumuşak pembe-beyaz karışımı gürültü (saten & kağıt için daha doğal)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.55;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    attack = 0.015
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 4.5, 5200), startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  public unlock(): void {
    if (this.muted) return;
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Asma kilide dokunulduğunda zarif pirinç dokunma sesi.
   */
  public playLockClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 1380, now, 0.14, 0.032, 'triangle', 0.004);
    this.playTone(ctx, 2120, now + 0.015, 0.12, 0.018, 'sine', 0.004);
  }

  /**
   * Yanlış cevapta kısa pirinç kilit tıngırtısı.
   */
  public playLockShake(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 420, now, 0.12, 0.04, 'triangle', 0.004);
    this.playTone(ctx, 360, now + 0.08, 0.14, 0.036, 'triangle', 0.004);
    this.playTone(ctx, 640, now + 0.04, 0.10, 0.018, 'sine', 0.004);
  }

  /**
   * Doğru cevapta ("11"): pirinç mekanizma klik sesi + altın çan akoru (A5 - C#6 - E6).
   */
  public playLockUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Mekanik pirinç kilit dili açılma sesi
    this.playTone(ctx, 1200, now, 0.09, 0.055, 'triangle', 0.002);
    this.playTone(ctx, 1850, now + 0.045, 0.12, 0.048, 'triangle', 0.002);

    // Altın çan akoru (A5 - C#6 - E6)
    const chord = [880.0, 1108.73, 1318.51];
    chord.forEach((freq, i) => {
      const t = now + 0.14 + i * 0.065;
      this.playTone(ctx, freq, t, 1.45, 0.038, 'sine', 0.01);
      this.playTone(ctx, freq * 2.0, t, 0.65, 0.009, 'triangle', 0.008);
    });
  }

  /**
   * Lüks kadife hediye kutusu açılış sesi: yumuşak hava süzülüşü + sıcak Lydian arp glissando.
   */
  public playBoxOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Kadife kapak açılma hava hışırtısı
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(450, now);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 0.65);
    bp.Q.setValueAtTime(1.1, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.09, now + 0.14);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.76);

    // 2. Sıcak yükselen Lydian arp glissando (F4 - A4 - C5 - E5 - G5 - B5 - C6)
    const lydian = [349.23, 440.0, 523.25, 659.25, 783.99, 987.77, 1046.5];
    lydian.forEach((freq, i) => {
      const t = now + 0.18 + i * 0.085;
      this.playTone(ctx, freq, t, 1.9, 0.040 - i * 0.003, 'triangle', 0.015);
      this.playTone(ctx, freq * 2.0, t, 0.85, 0.009, 'sine', 0.01);
    });
  }

  /**
   * Yumuşak saten kurdele kayma sesi + ince F#5–A#5–C#6 kristal tını.
   */
  public playRibbonUntie(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Saten kayma hışırtısı
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1600, now);
    bandpass.frequency.exponentialRampToValueAtTime(3400, now + 0.35);
    bandpass.frequency.exponentialRampToValueAtTime(1100, now + 0.92);
    bandpass.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.095, now + 0.12);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

    src.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.96);

    // 2. İnce kristal çan (F#5 - A#5 - C#6)
    const notes = [739.99, 932.33, 1108.73];
    notes.forEach((freq, i) => {
      const t = now + 0.18 + i * 0.11;
      this.playTone(ctx, freq, t, 1.35, 0.042, 'sine', 0.012);
      this.playTone(ctx, freq * 2.0, t, 0.65, 0.01, 'triangle', 0.008);
    });
  }

  /**
   * Çift katmanlı kağıt açılma hışırtısı + sıcak Cmaj9 arp arpeji.
   */
  public playPaperUnwrap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. İki katmanlı yumuşak Kore kağıdı hışırtısı
    for (let layer = 0; layer < 2; layer++) {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);

      const offset = layer * 0.22;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(layer === 0 ? 780 : 1450, now + offset);
      bp.frequency.exponentialRampToValueAtTime(layer === 0 ? 1550 : 2400, now + offset + 0.36);
      bp.frequency.exponentialRampToValueAtTime(620, now + offset + 0.95);
      bp.Q.setValueAtTime(0.95, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(layer === 0 ? 0.13 : 0.075, now + offset + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 1.0);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + offset);
      src.stop(now + offset + 1.05);
    }

    // 2. Sıcak Cmaj9 arp arpeji
    const arpeggio = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    arpeggio.forEach((freq, i) => {
      const t = now + 0.28 + i * 0.125;
      this.playTone(ctx, freq, t, 2.0, 0.044 - i * 0.003, 'triangle', 0.018);
      this.playTone(ctx, freq * 2.0, t, 0.9, 0.009, 'sine', 0.01);
    });
  }

  /**
   * Pamuk kağıt zarf açılışı + yumuşak sıcak piyano benzeri akor (Fmaj7).
   */
  public playNoteOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Hafif kağıt çevirme tınısı
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(2100, now + 0.24);
    bp.Q.setValueAtTime(1.4, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.42);

    // Sıcak Fmaj7 akoru (F4 - A4 - C5 - E5)
    const chord = [349.23, 440.0, 523.25, 659.25];
    chord.forEach((freq, i) => {
      const t = now + 0.05 + i * 0.055;
      this.playTone(ctx, freq, t, 1.85, 0.036, 'sine', 0.025);
      this.playTone(ctx, freq * 0.5, t, 1.2, 0.014, 'triangle', 0.03);
    });
  }

  /**
   * Şakayığa dokununca pentatonik gamdan çok hafif, tatlı bir nota.
   */
  public playPetalTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];

    this.playTone(ctx, freq, now, 0.95, 0.038, 'sine', 0.008);
    this.playTone(ctx, freq * 2.0, now, 0.42, 0.009, 'triangle', 0.005);
  }

  /**
   * Tekrar paketle için yumuşak inen iki notalı çan.
   */
  public playRepack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playTone(ctx, 587.33, now, 0.75, 0.028, 'sine', 0.02);
    this.playTone(ctx, 440.0, now + 0.14, 0.95, 0.026, 'sine', 0.02);
  }
}

export const soundEngine = new SoundEngine();
