// Pure Web Audio API dreamy midnight music-box & warm pad engine.
// Zero external MP3 dependencies, works offline and inside iframes.

class MidnightSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private volume = 0.42;
  private stepIndex = 0;

  // Nostalgic late-night progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 523.25], // Fmaj7
    [164.81, 196.0, 246.94, 293.66, 493.88], // Em7
    [146.83, 174.61, 220.0, 261.63, 440.0],  // Dm7
    [130.81, 164.81, 196.0, 246.94, 392.0],  // Cmaj7
  ];

  // Sparkling celesta melody notes woven softly over chords
  private readonly melodies: number[][] = [
    [659.25, 523.25, 698.46, 587.33, 523.25, 440.0, 523.25, 659.25],
    [587.33, 493.88, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33],
    [523.25, 440.0, 587.33, 523.25, 440.0, 349.23, 440.0, 523.25],
    [493.88, 392.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0],
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playPadChord(freqs: number[], durationSec: number) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const now = ctx.currentTime;

    freqs.slice(0, 4).forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.linearRampToValueAtTime(980, now + durationSec * 0.45);
      filter.frequency.linearRampToValueAtTime(420, now + durationSec);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042 / (idx * 0.45 + 1), now + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      osc.start(now);
      osc.stop(now + durationSec + 0.6);
    });
  }

  private playCelestaNote(freq: number, delaySec = 0, peak = 0.065, dur = 1.9) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const start = ctx.currentTime + delaySec;

    // Fundamental + soft octave shimmer
    [1, 2].forEach((mult, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mult, start);

      const amp = i === 0 ? peak : peak * 0.24;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(amp, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur / (i + 1));

      osc.connect(gain);
      gain.connect(master);

      osc.start(start);
      osc.stop(start + dur + 0.1);
    });
  }

  private scheduleBar = () => {
    if (!this.isPlaying) return;
    const chordIdx = this.stepIndex % this.chords.length;
    const chord = this.chords[chordIdx];
    const melody = this.melodies[chordIdx];

    // Play lush 4.6-second warm pad
    this.playPadChord(chord, 4.6);

    // Gentle music-box arpeggio notes across the bar
    melody.forEach((noteFreq, i) => {
      this.playCelestaNote(noteFreq, i * 0.54, i % 2 === 0 ? 0.052 : 0.032, 1.85);
    });

    // Subtle echo shimmer on beat 6
    this.playCelestaNote(chord[4] * 2, 2.7, 0.02, 2.4);

    this.stepIndex += 1;
    this.loopTimer = window.setTimeout(this.scheduleBar, 4350);
  };

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.scheduleBar();
    return true;
  }

  public stop() {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  // Soft interactive chimes (only play when AudioContext is initialized by user gesture)
  public playStarChime() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playCelestaNote(783.99, 0, 0.06, 1.2);
    this.playCelestaNote(1046.5, 0.07, 0.045, 1.5);
  }

  public playEnvelopeOpen() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      this.playCelestaNote(n, idx * 0.085, 0.055, 2.2);
    });
  }

  public playWishChime() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [659.25, 880, 1174.66, 1567.98].forEach((n, idx) => {
      this.playCelestaNote(n, idx * 0.07, 0.048, 1.8);
    });
  }
}

export const soundEngine = new MidnightSoundEngine();
