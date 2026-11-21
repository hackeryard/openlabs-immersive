"use client";

class CutsceneAudioService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;

  private initContext() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime);
    } else if (!muted && this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Deep Sub-Bass Power Surge Swell (Boot Sequence)
   */
  public playPowerSurge() {
    if (this.isMuted || typeof window === "undefined") return;
    try {
      this.initContext();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;

      // Sub-bass oscillator charging from 40Hz to 130Hz
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(42, now);
      osc.frequency.exponentialRampToValueAtTime(128, now + 2.2);

      // Low pass filter
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(80, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 2.2);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 2.5);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Heavy High-Voltage Mechanical Relay Snap ("CLACK")
   */
  public playRelayClick() {
    if (this.isMuted || typeof window === "undefined") return;
    try {
      this.initContext();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {}
  }

  /**
   * High-tech typewriter key sound with subtle randomized pitch jitter
   */
  public playTypewriterClick() {
    if (this.isMuted || typeof window === "undefined") return;
    try {
      this.initContext();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1600 + (Math.random() - 0.5) * 800, now);

      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.026);
    } catch {}
  }

  /**
   * Sci-Fi Ambient Drone Loop (warm analog synth pad)
   */
  public startAmbientDrone() {
    if (this.isMuted || typeof window === "undefined") return;
    try {
      this.initContext();
      if (!this.ctx) return;

      this.stopAmbientDrone();

      const now = this.ctx.currentTime;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 1.5);
      this.ambientGain = gain;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(380, now);

      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(73.42, now); // D2

      const osc2 = this.ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(110.0, now); // A2

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);

      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;
    } catch {}
  }

  public stopAmbientDrone() {
    if (this.ambientGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        setTimeout(() => {
          this.droneOsc1?.stop();
          this.droneOsc2?.stop();
          this.droneOsc1?.disconnect();
          this.droneOsc2?.disconnect();
          this.droneOsc1 = null;
          this.droneOsc2 = null;
        }, 600);
      } catch {
        this.droneOsc1 = null;
        this.droneOsc2 = null;
      }
    }
  }

  /**
   * Harmonious Sci-Fi Major-9th Arrival Chime
   */
  public playWelcomeChime() {
    if (this.isMuted || typeof window === "undefined") return;
    try {
      this.initContext();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;
      // Dmaj9 arpeggio: D4, F#4, A4, C#5, E5
      const freqs = [293.66, 369.99, 440.0, 554.37, 659.25];

      freqs.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.04, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 1.25);
      });
    } catch {}
  }
}

export const cutsceneAudio = new CutsceneAudioService();
