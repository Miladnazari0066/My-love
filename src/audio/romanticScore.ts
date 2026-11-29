import { FILM_DURATION_SEC } from '../film/scenes';

interface PianoNoteEvent {
  timeSec: number;
  midi: number;
  durationSec: number;
  velocity: number;
}

interface ViolinPhraseNote {
  timeSec: number;
  midi: number;
  durationSec: number;
  velocity: number;
}

interface PadChordEvent {
  timeSec: number;
  midis: number[];
  durationSec: number;
  velocity: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates an emotional, softly building 34-second romantic chamber score
 * in D Major (Grand Piano arpeggios + Expressive Solo Violin + Warm String Pad),
 * reaching its richest emotional climax in the Final Scene (26s–34s).
 */
function buildRomanticScore(): {
  piano: PianoNoteEvent[];
  violin: ViolinPhraseNote[];
  pads: PadChordEvent[];
} {
  const piano: PianoNoteEvent[] = [];
  const violin: ViolinPhraseNote[] = [];
  const pads: PadChordEvent[] = [];

  // 8-bar romantic chord progression spanning 34 seconds (~4.2s per lush slow phrase)
  // Dmaj9 -> Bm9 -> Gmaj7 -> A6sus4 -> Em9 -> Bm7 -> Gmaj9 -> A7sus4 -> Dmaj9 (climax resolve)
  const chords: Array<{ start: number; dur: number; bass: number; arpeggio: number[]; intensity: number }> = [
    // Scene 1: Opening (delicate, sparse, dreamy)
    { start: 0.0, dur: 4.0, bass: 50, arpeggio: [57, 62, 66, 69, 73, 69, 66, 62], intensity: 0.34 },
    { start: 4.0, dur: 3.8, bass: 47, arpeggio: [54, 59, 62, 66, 73, 66, 62, 59], intensity: 0.4 },
    // Scene 2: First Photo (tender, warm)
    { start: 7.8, dur: 3.8, bass: 43, arpeggio: [50, 55, 59, 62, 66, 62, 59, 55], intensity: 0.48 },
    { start: 11.6, dur: 3.6, bass: 45, arpeggio: [52, 57, 61, 64, 69, 64, 61, 57], intensity: 0.54 },
    // Scene 3: Second Photo (flowing, radiant)
    { start: 15.2, dur: 3.8, bass: 40, arpeggio: [47, 52, 55, 59, 62, 66, 62, 59], intensity: 0.62 },
    { start: 19.0, dur: 3.6, bass: 47, arpeggio: [54, 59, 62, 66, 71, 66, 62, 59], intensity: 0.7 },
    // Scene 4: Third Photo (intimate swelling emotion)
    { start: 22.6, dur: 3.6, bass: 43, arpeggio: [50, 55, 59, 62, 66, 69, 74, 69], intensity: 0.8 },
    // Scene 5: Emotional Ending (full radiant climax -> gentle lingering Dmaj9 resolve)
    { start: 26.2, dur: 3.2, bass: 45, arpeggio: [52, 57, 61, 64, 69, 73, 76, 73], intensity: 0.92 },
    { start: 29.4, dur: 4.6, bass: 38, arpeggio: [50, 57, 62, 66, 69, 73, 74, 78], intensity: 1.0 },
  ];

  for (const ch of chords) {
    // Warm piano bass note (plus low octave from Scene 3 onward for richness)
    piano.push({
      timeSec: ch.start,
      midi: ch.bass,
      durationSec: ch.dur * 0.96,
      velocity: 0.42 * ch.intensity,
    });
    if (ch.intensity >= 0.6) {
      piano.push({
        timeSec: ch.start + 0.03,
        midi: ch.bass - 12,
        durationSec: ch.dur * 0.95,
        velocity: 0.32 * ch.intensity,
      });
    }

    // Flowing rubato arpeggios
    const step = ch.dur / ch.arpeggio.length;
    ch.arpeggio.forEach((midi, i) => {
      const rubato = Math.sin(i * 0.9) * 0.025;
      piano.push({
        timeSec: ch.start + i * step + rubato,
        midi,
        durationSec: Math.min(2.8, step * 3.4),
        velocity: (0.28 + (i % 4 === 0 ? 0.08 : 0)) * ch.intensity,
      });
    });

    // Warm cinematic string pad underneath
    pads.push({
      timeSec: ch.start,
      midis: [ch.bass + 12, ch.arpeggio[1], ch.arpeggio[3], ch.arpeggio[4]],
      durationSec: ch.dur + 0.45,
      velocity: 0.16 + 0.34 * ch.intensity,
    });
  }

  // Final lingering shimmer chord at the very end
  piano.push({ timeSec: 31.8, midi: 74, durationSec: 2.2, velocity: 0.32 });
  piano.push({ timeSec: 32.1, midi: 78, durationSec: 1.9, velocity: 0.28 });
  piano.push({ timeSec: 32.4, midi: 81, durationSec: 1.6, velocity: 0.24 });

  // Expressive solo violin lyrical melody entering delicately in Scene 2 and soaring in Scene 5
  const melody: ViolinPhraseNote[] = [
    // Scene 2: gentle breathy entrance
    { timeSec: 7.4, midi: 74, durationSec: 2.0, velocity: 0.28 },
    { timeSec: 9.4, midi: 73, durationSec: 1.4, velocity: 0.26 },
    { timeSec: 10.8, midi: 71, durationSec: 2.2, velocity: 0.32 },
    // Scene 3: warm singing line
    { timeSec: 13.4, midi: 74, durationSec: 1.8, velocity: 0.38 },
    { timeSec: 15.2, midi: 76, durationSec: 1.9, velocity: 0.44 },
    { timeSec: 17.1, midi: 78, durationSec: 2.1, velocity: 0.48 },
    // Scene 4: intimate rising emotion
    { timeSec: 19.4, midi: 74, durationSec: 1.6, velocity: 0.52 },
    { timeSec: 21.0, midi: 76, durationSec: 1.6, velocity: 0.56 },
    { timeSec: 22.6, midi: 79, durationSec: 2.0, velocity: 0.64 },
    { timeSec: 24.6, midi: 78, durationSec: 1.6, velocity: 0.68 },
    // Scene 5: radiant emotional climax!
    { timeSec: 26.2, midi: 81, durationSec: 2.4, velocity: 0.82 },
    { timeSec: 28.6, midi: 79, durationSec: 1.0, velocity: 0.78 },
    { timeSec: 29.6, midi: 78, durationSec: 1.6, velocity: 0.84 },
    { timeSec: 31.2, midi: 74, durationSec: 2.8, velocity: 0.66 },
  ];
  violin.push(...melody);

  return { piano, violin, pads };
}

function createHallImpulse(ctx: BaseAudioContext, seconds = 2.8, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let seed = ch === 0 ? 1234567 : 7654321;
    for (let i = 0; i < length; i++) {
      seed = (seed * 16807) % 2147483647;
      const white = (seed / 2147483647) * 2 - 1;
      const env = Math.pow(1 - i / length, decay);
      // Warm early reflections + lush low-passed tail feel
      data[i] = white * env * (i < rate * 0.04 ? 0.35 : 0.65);
    }
  }
  return impulse;
}

/**
 * Real-time & export-capable Web Audio romantic piano + violin soundtrack synthesizer.
 */
export class RomanticScoreEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeOscs: OscillatorNode[] = [];
  private score = buildRomanticScore();
  private volume = 0.78;
  private muted = false;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.72;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.46;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = createHallImpulse(this.ctx, 2.7, 2.7);

      const reverbFilter = this.ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 2600;

      this.dryGain.connect(this.masterGain);
      this.reverbSend.connect(this.convolver);
      this.convolver.connect(reverbFilter);
      reverbFilter.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public getExportAudioStream(): MediaStream | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    if (!this.mediaDest) {
      this.mediaDest = ctx.createMediaStreamDestination();
      this.masterGain.connect(this.mediaDest);
    }
    return this.mediaDest.stream;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  public async playFrom(offsetSec: number): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain || !this.reverbSend) return false;

    this.stop();

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state !== 'running') {
      return false;
    }

    this.isPlaying = true;
    const now = ctx.currentTime + 0.04;
    const startOffset = Math.max(0, Math.min(FILM_DURATION_SEC - 0.1, offsetSec));

    // Schedule Grand Piano events
    for (const ev of this.score.piano) {
      const rel = ev.timeSec - startOffset;
      if (rel + ev.durationSec < 0) continue;
      const playAt = now + Math.max(0, rel);
      const dur = rel < 0 ? ev.durationSec + rel : ev.durationSec;
      this.triggerPianoNote(ctx, playAt, ev.midi, Math.max(0.2, dur), ev.velocity);
    }

    // Schedule Expressive Violin phrases
    for (const ev of this.score.violin) {
      const rel = ev.timeSec - startOffset;
      if (rel + ev.durationSec < 0) continue;
      const playAt = now + Math.max(0, rel);
      const dur = rel < 0 ? ev.durationSec + rel : ev.durationSec;
      this.triggerViolinNote(ctx, playAt, ev.midi, Math.max(0.3, dur), ev.velocity);
    }

    // Schedule Cinematic Warm String Pads
    for (const ev of this.score.pads) {
      const rel = ev.timeSec - startOffset;
      if (rel + ev.durationSec < 0) continue;
      const playAt = now + Math.max(0, rel);
      const dur = rel < 0 ? ev.durationSec + rel : ev.durationSec;
      this.triggerPadChord(ctx, playAt, ev.midis, Math.max(0.5, dur), ev.velocity);
    }

    return true;
  }

  private triggerPianoNote(
    ctx: AudioContext,
    startTime: number,
    midi: number,
    duration: number,
    velocity: number
  ): void {
    const freq = midiToFreq(midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Warm grand piano body: fundamental triangle + soft 2nd harmonic sine
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4200, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), startTime + duration);

    const peak = velocity * 0.24;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(peak * 0.34, startTime + Math.min(0.65, duration * 0.45));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.12);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryGain!);
    gain.connect(this.reverbSend!);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.16);
    osc2.stop(startTime + duration + 0.16);

    this.activeOscs.push(osc1, osc2);
    this.activeNodes.push(osc2Gain, filter, gain);
  }

  private triggerViolinNote(
    ctx: AudioContext,
    startTime: number,
    midi: number,
    duration: number,
    velocity: number
  ): void {
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    const oscWarm = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const formant = ctx.createBiquadFilter();
    const soften = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Bowed string timbre with gentle expressive vibrato
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);
    oscWarm.type = 'triangle';
    oscWarm.frequency.setValueAtTime(freq * 1.0018, startTime);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.1, startTime);
    lfoGain.gain.setValueAtTime(0.001, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0085, startTime + Math.min(0.7, duration * 0.45));

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(oscWarm.frequency);

    // Warm wooden violin body formant shaping
    formant.type = 'peaking';
    formant.frequency.setValueAtTime(1100, startTime);
    formant.Q.value = 1.4;
    formant.gain.value = 3.5;

    soften.type = 'lowpass';
    soften.frequency.setValueAtTime(2150, startTime);
    soften.Q.value = 0.7;

    const peak = velocity * 0.135;
    const attack = Math.min(0.48, duration * 0.34);
    const release = Math.min(0.55, duration * 0.36);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + attack);
    gain.gain.setValueAtTime(peak * 0.92, Math.max(startTime + attack, startTime + duration - release));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.14);

    osc.connect(formant);
    oscWarm.connect(formant);
    formant.connect(soften);
    soften.connect(gain);
    gain.connect(this.dryGain!);
    gain.connect(this.reverbSend!);

    osc.start(startTime);
    oscWarm.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.18);
    oscWarm.stop(startTime + duration + 0.18);
    lfo.stop(startTime + duration + 0.18);

    this.activeOscs.push(osc, oscWarm, lfo);
    this.activeNodes.push(lfoGain, formant, soften, gain);
  }

  private triggerPadChord(
    ctx: AudioContext,
    startTime: number,
    midis: number[],
    duration: number,
    velocity: number
  ): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, startTime);

    const gain = ctx.createGain();
    const peak = velocity * 0.048;
    const attack = Math.min(1.1, duration * 0.32);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + attack);
    gain.gain.setValueAtTime(peak * 0.88, Math.max(startTime + attack, startTime + duration - 0.8));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.25);

    filter.connect(gain);
    gain.connect(this.reverbSend!);
    gain.connect(this.dryGain!);

    for (const midi of midis) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.3);
      this.activeOscs.push(osc);
    }

    this.activeNodes.push(filter, gain);
  }

  public stop(): void {
    this.isPlaying = false;
    for (const osc of this.activeOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnected nodes
      }
    }
    this.activeOscs = [];
    this.activeNodes = [];
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
