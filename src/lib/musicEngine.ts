import type { TrackItem } from '../types/os';

// Global persistent cassette audio player.
// Uses HTMLAudioElement if the track has a playable URL; otherwise generates
// warm procedural lo-fi electric-piano chords + subtle vinyl beat via Web Audio API
// so the Walkman deck always plays pleasant music out of the box!

class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private isPlaying = false;
  private volume = 0.45;
  private muted = false;
  private currentTrack: TrackItem | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(volume: number, muted: boolean) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume * 0.28,
        this.ctx.currentTime,
        0.04
      );
    }
    if (this.audioEl) {
      this.audioEl.volume = this.muted ? 0 : this.volume;
    }
  }

  public play(track: TrackItem) {
    this.stopInternal();
    this.currentTrack = track;
    this.isPlaying = true;
    this.stepIndex = 0;

    if (track.url && track.url.trim().length > 0) {
      const audio = new Audio(track.url);
      audio.loop = true;
      audio.volume = this.muted ? 0 : this.volume;
      this.audioEl = audio;
      audio.play().catch(() => {
        // Fallback smoothly to procedural lo-fi cassette synth
        this.audioEl = null;
        if (this.isPlaying && this.currentTrack?.id === track.id) {
          this.startSynthLoop(track);
        }
      });
    } else {
      this.startSynthLoop(track);
    }
  }

  public pause() {
    this.isPlaying = false;
    this.stopInternal();
  }

  private stopInternal() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }

  private startSynthLoop(track: TrackItem) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    // 4-bar lo-fi chord intervals (semitones from root)
    const progressions: number[][] = [
      [0, 3, 7, 10], // minor 7
      [-2, 2, 5, 9], // VI maj7
      [-4, 0, 3, 7], // iv7
      [-5, -1, 2, 5], // v7
    ];

    const melodyPattern = [0, 7, 10, 12, 10, 7, 3, 5];
    const stepMs = Math.round((60 / track.bpm / 2) * 1000); // eighth-note pulse

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const bar = Math.floor(this.stepIndex / 8) % progressions.length;
      const beatInBar = this.stepIndex % 8;
      const chord = progressions[bar];

      // Warm Rhodes-like chord on beat 0 of every bar
      if (beatInBar === 0) {
        chord.forEach((semi) => {
          const freq = track.rootNote * Math.pow(2, semi / 12);
          this.triggerWarmTone(freq, now, (stepMs * 7.5) / 1000, 0.22);
        });
      }

      // Soft melodic bell pluck on select steps
      if (beatInBar === 2 || beatInBar === 5 || beatInBar === 7) {
        const semi = melodyPattern[this.stepIndex % melodyPattern.length];
        const freq = track.rootNote * 2 * Math.pow(2, semi / 12);
        this.triggerWarmTone(freq, now, 0.35, 0.14);
      }

      // Gentle lo-fi kick on beats 0 and 4
      if (beatInBar === 0 || beatInBar === 4) {
        this.triggerSoftKick(now);
      }

      // Subtle hi-hat brush on off-beats
      if (beatInBar % 2 === 1) {
        this.triggerSoftHat(now);
      }

      this.stepIndex += 1;
    };

    tick();
    this.stepTimer = window.setInterval(tick, stepMs);
  }

  private triggerWarmTone(
    freq: number,
    startTime: number,
    duration: number,
    amp: number
  ) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(amp, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private triggerSoftKick(startTime: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.12);

    gain.gain.setValueAtTime(0.35, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.15);
  }

  private triggerSoftHat(startTime: number) {
    if (!this.ctx || !this.masterGain) return;
    const size = Math.floor(this.ctx.sampleRate * 0.03);
    const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(startTime);
  }
}

export const musicEngine = new MusicEngine();
