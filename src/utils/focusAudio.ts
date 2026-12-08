export type FocusTrackId = 'rain_campus' | 'midnight_code' | 'emerald_synth';

export interface FocusTrack {
  id: FocusTrackId;
  title: string;
  bpmLabel: string;
  baseFreq: number;
  chordRatios: number[];
}

export const FOCUS_TRACKS: FocusTrack[] = [
  {
    id: 'rain_campus',
    title: 'Hujan Kampus Lo-Fi',
    bpmLabel: '72 BPM',
    baseFreq: 196.0, // G3
    chordRatios: [1, 1.25, 1.5, 1.875],
  },
  {
    id: 'midnight_code',
    title: 'Coding Tengah Malam',
    bpmLabel: '68 BPM',
    baseFreq: 174.61, // F3
    chordRatios: [1, 1.189, 1.498, 1.782],
  },
  {
    id: 'emerald_synth',
    title: 'Ambient Ketenangan',
    bpmLabel: '60 BPM',
    baseFreq: 220.0, // A3
    chordRatios: [1, 1.2, 1.5, 1.8],
  },
];

/**
 * Pure Web Audio API warm lo-fi ambient synthesizer (zero external MP3 dependencies).
 */
class FocusAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private intervalId: number | null = null;
  private playing = false;
  private volume = 0.35;
  private trackId: FocusTrackId = 'rain_campus';

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.18, this.ctx.currentTime, 0.08);
    }
  }

  public start(trackId: FocusTrackId): boolean {
    this.trackId = trackId;
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    this.stop();

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, this.volume * 0.18),
      ctx.currentTime + 0.6
    );
    masterGain.connect(ctx.destination);

    // Warm soft low-pass filter for lo-fi comfort
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;
    filter.connect(masterGain);

    // Subtle rain/vinyl texture
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 1.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.18;
    noise.connect(noiseGain);
    noiseGain.connect(filter);
    noise.start();

    const track = FOCUS_TRACKS.find((t) => t.id === trackId) ?? FOCUS_TRACKS[0];
    const oscs: OscillatorNode[] = [];
    track.chordRatios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = track.baseFreq * ratio;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.24 : 0.12;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      oscs.push(osc);
    });

    // Gentle chord progression shift every 4 seconds
    let step = 0;
    const shifts = [1, 0.8909, 0.9438, 1.0594];
    const intervalId = window.setInterval(() => {
      if (!this.ctx || !this.playing) return;
      step = (step + 1) % shifts.length;
      const mult = shifts[step];
      oscs.forEach((osc, i) => {
        const target = track.baseFreq * track.chordRatios[i] * mult;
        osc.frequency.setTargetAtTime(target, this.ctx!.currentTime, 0.45);
      });
    }, 4200);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.noiseNode = noise;
    this.oscNodes = oscs;
    this.intervalId = intervalId;
    this.playing = true;
    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.oscNodes.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore already stopped
      }
    });
    this.oscNodes = [];
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch {
        // ignore
      }
      this.noiseNode = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
    this.masterGain = null;
  }

  public getTrackId(): FocusTrackId {
    return this.trackId;
  }
}

export const focusAudio = new FocusAmbientEngine();
