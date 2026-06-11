'use client';

class ChalkAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private soundEnabled: boolean = true;
  private soundVolume: number = 0.6;

  // Cached noise buffers to prevent garbage collection pauses
  private cachedWhiteNoiseBuffer: AudioBuffer | null = null;
  private cachedBrownNoiseBuffer: AudioBuffer | null = null;

  // Active draw nodes
  private scratchGain: GainNode | null = null;
  private scratchBPF: BiquadFilterNode | null = null;
  private scratchRumble: OscillatorNode | null = null;
  private scratchRumbleGain: GainNode | null = null;
  private scratchNoiseSource: AudioBufferSourceNode | null = null;

  // Active erase nodes
  private eraseGain: GainNode | null = null;
  private eraseLPF: BiquadFilterNode | null = null;
  private eraseNoiseSource: AudioBufferSourceNode | null = null;

  // Current drawing/erasing status for visualizer meters
  public isSynthesizing: boolean = false;
  public currentLevel: number = 0;

  constructor() {
    // Lazy initialize on first interaction to comply with browser autoplay security policies.
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterVolume = this.ctx.createGain();
      this.masterVolume.gain.setValueAtTime(this.soundVolume, this.ctx.currentTime);
      this.masterVolume.connect(this.ctx.destination);

      // Pre-allocate noise buffers on main thread initialization
      this.cachedWhiteNoiseBuffer = this.createWhiteNoiseBuffer();
      this.cachedBrownNoiseBuffer = this.createBrownNoiseBuffer();
    } catch (e) {
      console.error("Failed to initialize AudioContext", e);
    }
  }

  public setVolume(vol: number) {
    this.soundVolume = vol;
    if (this.masterVolume && this.ctx) {
      this.masterVolume.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  public setEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (this.ctx && !enabled) {
      this.stopScratch();
      this.stopErase();
    }
  }

  private createWhiteNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error("No context");
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds loop
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createBrownNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error("No context");
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Gain compensation
    }
    return buffer;
  }

  public startScratch() {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.masterVolume) return;

    if (this.scratchNoiseSource) return;
    this.isSynthesizing = true;

    try {
      const t = this.ctx.currentTime;
      // White noise generator (using cached buffer if available)
      this.scratchNoiseSource = this.ctx.createBufferSource();
      this.scratchNoiseSource.buffer = this.cachedWhiteNoiseBuffer || this.createWhiteNoiseBuffer();
      this.scratchNoiseSource.loop = true;

      // Bandpass filter (Q = 18 for calcium carbonate squeak)
      this.scratchBPF = this.ctx.createBiquadFilter();
      this.scratchBPF.type = "bandpass";
      this.scratchBPF.Q.setValueAtTime(18.0, t);
      this.scratchBPF.frequency.setValueAtTime(1100, t);

      // Scratch gain
      this.scratchGain = this.ctx.createGain();
      this.scratchGain.gain.setValueAtTime(0, t);

      // Triangle oscillator for low-frequency board rumble (82Hz)
      this.scratchRumble = this.ctx.createOscillator();
      this.scratchRumble.type = "triangle";
      this.scratchRumble.frequency.setValueAtTime(82, t);

      this.scratchRumbleGain = this.ctx.createGain();
      this.scratchRumbleGain.gain.setValueAtTime(0, t);

      // Subtle LFO modulation to simulate hand friction pressure fluctuations
      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(2.0, t); // 2Hz
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(15, t); // +/- 15Hz

      lfo.connect(lfoGain);
      lfoGain.connect(this.scratchBPF.frequency);
      
      // Connections
      this.scratchNoiseSource.connect(this.scratchBPF);
      this.scratchBPF.connect(this.scratchGain);
      this.scratchGain.connect(this.masterVolume);

      this.scratchRumble.connect(this.scratchRumbleGain);
      this.scratchRumbleGain.connect(this.masterVolume);

      // Start nodes
      lfo.start(t);
      this.scratchNoiseSource.start(t);
      this.scratchRumble.start(t);

      // Reference the LFO so we can clean it up
      (this as any).scratchLfoNode = lfo;
      (this as any).scratchLfoGainNode = lfoGain;
    } catch (e) {
      console.error("Error in startScratch", e);
    }
  }

  public updateScratch(velocity: number) {
    if (!this.ctx || !this.soundEnabled || !this.scratchGain || !this.scratchBPF || !this.scratchRumbleGain) return;
    const t = this.ctx.currentTime;

    if (velocity < 0.5) {
      this.scratchGain.gain.setTargetAtTime(0, t, 0.03);
      this.scratchRumbleGain.gain.setTargetAtTime(0, t, 0.03);
      this.currentLevel = 0;
      return;
    }

    // Fc = 1100Hz + min(v * 8.5Hz, 1400Hz)
    const fc = 1100 + Math.min(velocity * 8.5, 1400);
    this.scratchBPF.frequency.setTargetAtTime(fc, t, 0.06);

    // Scratch volume linked to speed
    const vol = Math.min(0.01 + (velocity * 0.006), 0.18);
    this.scratchGain.gain.setTargetAtTime(vol, t, 0.04);

    // Rumble volume linked to velocity, maxing at 0.08
    const rumbleVol = Math.min(velocity * 0.003, 0.08);
    this.scratchRumbleGain.gain.setTargetAtTime(rumbleVol, t, 0.04);

    this.currentLevel = vol * 4.5; // scale up for meter
  }

  public stopScratch() {
    this.isSynthesizing = false;
    this.currentLevel = 0;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const gain = this.scratchGain;
    const rumbleGain = this.scratchRumbleGain;
    const noiseSource = this.scratchNoiseSource;
    const rumble = this.scratchRumble;
    const bpf = this.scratchBPF;
    const lfo = (this as any).scratchLfoNode;
    const lfoGain = (this as any).scratchLfoGainNode;

    if (gain) gain.gain.setTargetAtTime(0, t, 0.03);
    if (rumbleGain) rumbleGain.gain.setTargetAtTime(0, t, 0.03);

    // Nullify references immediately to avoid double-stops and race conditions
    this.scratchNoiseSource = null;
    this.scratchRumble = null;
    this.scratchBPF = null;
    this.scratchGain = null;
    this.scratchRumbleGain = null;
    (this as any).scratchLfoNode = null;
    (this as any).scratchLfoGainNode = null;

    setTimeout(() => {
      try {
        if (noiseSource) {
          noiseSource.stop();
          noiseSource.disconnect();
        }
        if (rumble) {
          rumble.stop();
          rumble.disconnect();
        }
        if (bpf) {
          bpf.disconnect();
        }
        if (gain) {
          gain.disconnect();
        }
        if (rumbleGain) {
          rumbleGain.disconnect();
        }
        if (lfo) {
          lfo.stop();
          lfo.disconnect();
        }
        if (lfoGain) {
          lfoGain.disconnect();
        }
      } catch (e) {}
    }, 60);
  }

  // Wooden dry contact staccato click
  public chalkTap() {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.masterVolume) return;

    try {
      const t = this.ctx.currentTime;
      const clickGain = this.ctx.createGain();
      clickGain.gain.setValueAtTime(0.18, t);
      // Extremely rapid decay: 15ms
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

      // Filters to emulate wood board resonances
      const filterA = this.ctx.createBiquadFilter();
      filterA.type = "bandpass";
      filterA.frequency.setValueAtTime(1320, t);
      filterA.Q.setValueAtTime(28, t);

      const filterB = this.ctx.createBiquadFilter();
      filterB.type = "bandpass";
      filterB.frequency.setValueAtTime(2840, t);
      filterB.Q.setValueAtTime(32, t);

      const oscA = this.ctx.createOscillator();
      oscA.type = "sine";
      oscA.frequency.setValueAtTime(1320, t);

      const oscB = this.ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.setValueAtTime(2840, t);

      oscA.connect(filterA);
      filterA.connect(clickGain);

      oscB.connect(filterB);
      filterB.connect(clickGain);

      clickGain.connect(this.masterVolume);

      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + 0.02);
      oscB.stop(t + 0.02);

      setTimeout(() => {
        try {
          oscA.disconnect();
          oscB.disconnect();
          filterA.disconnect();
          filterB.disconnect();
          clickGain.disconnect();
        } catch (e) {}
      }, 60);
    } catch (e) {
      console.error("Error in chalkTap", e);
    }
  }

  // Eraser low-frequency felt wiping
  public startErase() {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.masterVolume) return;

    if (this.eraseNoiseSource) return;
    this.isSynthesizing = true;

    try {
      const t = this.ctx.currentTime;
      this.eraseNoiseSource = this.ctx.createBufferSource();
      this.eraseNoiseSource.buffer = this.cachedBrownNoiseBuffer || this.createBrownNoiseBuffer();
      this.eraseNoiseSource.loop = true;

      // Lowpass filter
      this.eraseLPF = this.ctx.createBiquadFilter();
      this.eraseLPF.type = "lowpass";
      this.eraseLPF.Q.setValueAtTime(0.8, t);
      this.eraseLPF.frequency.setValueAtTime(280, t);

      // Gain node
      this.eraseGain = this.ctx.createGain();
      this.eraseGain.gain.setValueAtTime(0, t);

      // Low-frequency felt friction rumble (52Hz)
      const eraseRumble = this.ctx.createOscillator();
      eraseRumble.type = "sine";
      eraseRumble.frequency.setValueAtTime(52, t);

      const eraseRumbleGain = this.ctx.createGain();
      eraseRumbleGain.gain.setValueAtTime(0.018, t);

      // Connect
      this.eraseNoiseSource.connect(this.eraseLPF);
      this.eraseLPF.connect(this.eraseGain);
      this.eraseGain.connect(this.masterVolume);

      eraseRumble.connect(eraseRumbleGain);
      eraseRumbleGain.connect(this.masterVolume);

      this.eraseNoiseSource.start(t);
      eraseRumble.start(t);

      (this as any).eraseRumbleNode = eraseRumble;
      (this as any).eraseRumbleGainNode = eraseRumbleGain;
    } catch (e) {
      console.error("Error in startErase", e);
    }
  }

  public updateErase(velocity: number) {
    if (!this.ctx || !this.soundEnabled || !this.eraseGain || !this.eraseLPF) return;
    const t = this.ctx.currentTime;

    if (velocity < 0.5) {
      this.eraseGain.gain.setTargetAtTime(0, t, 0.03);
      this.currentLevel = 0;
      return;
    }

    // Cutoff: Fl = 280Hz + min(v * 2.2Hz, 350Hz)
    const fl = 280 + Math.min(velocity * 2.2, 350);
    this.eraseLPF.frequency.setTargetAtTime(fl, t, 0.05);

    // Volume mapped to velocity
    const vol = Math.min(velocity * 0.015, 0.28);
    this.eraseGain.gain.setTargetAtTime(vol, t, 0.04);

    this.currentLevel = vol * 3.0; // scale up for meter
  }

  public stopErase() {
    this.isSynthesizing = false;
    this.currentLevel = 0;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const gain = this.eraseGain;
    const noiseSource = this.eraseNoiseSource;
    const lpf = this.eraseLPF;
    const rumble = (this as any).eraseRumbleNode;
    const rumbleGain = (this as any).eraseRumbleGainNode;

    if (gain) gain.gain.setTargetAtTime(0, t, 0.03);

    // Nullify references immediately to prevent double-stops and race conditions
    this.eraseNoiseSource = null;
    this.eraseLPF = null;
    this.eraseGain = null;
    (this as any).eraseRumbleNode = null;
    (this as any).eraseRumbleGainNode = null;

    setTimeout(() => {
      try {
        if (noiseSource) {
          noiseSource.stop();
          noiseSource.disconnect();
        }
        if (lpf) {
          lpf.disconnect();
        }
        if (gain) {
          gain.disconnect();
        }
        if (rumble) {
          rumble.stop();
          rumble.disconnect();
        }
        if (rumbleGain) {
          rumbleGain.disconnect();
        }
      } catch (e) {}
    }, 60);
  }

  // Wooden blackboard frame thumping sound when cleaning dust
  public thump() {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.masterVolume) return;

    try {
      const t = this.ctx.currentTime;
      const thumpGain = this.ctx.createGain();
      thumpGain.gain.setValueAtTime(0.25, t);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(90, t);

      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(60, t); // deep 60Hz felt hit

      osc.connect(filter);
      filter.connect(thumpGain);
      thumpGain.connect(this.masterVolume);

      osc.start(t);
      osc.stop(t + 0.22);

      setTimeout(() => {
        try {
          osc.disconnect();
          filter.disconnect();
          thumpGain.disconnect();
        } catch (e) {}
      }, 250);
    } catch (e) {
      console.error("Error in thump", e);
    }
  }
}

export const chalkAudio = new ChalkAudioSynthesizer();
