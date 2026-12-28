export interface DeskLofiAudioController {
  start: () => Promise<boolean>;
  stop: () => void;
  isPlaying: () => boolean;
  dispose: () => void;
}

type AudioContextConstructor = typeof AudioContext;

interface ChordVoicing {
  notes: number[];
}

// Cozy Japanese Lo-Fi progression: Cmaj9 -> Am9 -> Fmaj7 -> G6
const CHORD_LOOP: readonly ChordVoicing[] = [
  { notes: [261.63, 329.63, 392.0, 493.88, 587.33] },
  { notes: [220.0, 261.63, 329.63, 392.0, 493.88] },
  { notes: [174.61, 220.0, 261.63, 329.63, 392.0] },
  { notes: [196.0, 246.94, 293.66, 329.63, 392.0] },
];

const CHORD_INTERVAL_MS = 3200;
const FADE_SECONDS = 0.35;
const MASTER_TARGET_GAIN = 0.22;
const RAIN_TARGET_GAIN = 0.34;
const PIANO_TARGET_GAIN = 0.42;

function getAudioContextCtor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function createRainNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 3;
  const frameCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  // Soft pink-ish rain texture using a gentle running average filter
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < frameCount; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const sample = (b0 + b1 + b2 + white * 0.12) * 0.45;
    channel[i] = Math.max(-1, Math.min(1, sample));
  }
  return buffer;
}

export function createDeskLofiAudio(): DeskLofiAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let rainGain: GainNode | null = null;
  let pianoGain: GainNode | null = null;
  let compressor: DynamicsCompressorNode | null = null;
  let rainSource: AudioBufferSourceNode | null = null;
  let rainLowpass: BiquadFilterNode | null = null;
  let rainHighpass: BiquadFilterNode | null = null;
  let chordTimer: number | null = null;
  let chordIndex = 0;
  let playing = false;
  let disposed = false;

  const ensureGraph = (): AudioContext | null => {
    if (disposed) return null;
    if (ctx) return ctx;

    const AudioCtx = getAudioContextCtor();
    if (!AudioCtx) return null;

    try {
      const nextCtx = new AudioCtx();
      const nextCompressor = nextCtx.createDynamicsCompressor();
      nextCompressor.threshold.setValueAtTime(-16, nextCtx.currentTime);
      nextCompressor.knee.setValueAtTime(18, nextCtx.currentTime);
      nextCompressor.ratio.setValueAtTime(3.5, nextCtx.currentTime);
      nextCompressor.attack.setValueAtTime(0.015, nextCtx.currentTime);
      nextCompressor.release.setValueAtTime(0.24, nextCtx.currentTime);

      const nextMaster = nextCtx.createGain();
      nextMaster.gain.setValueAtTime(0.0001, nextCtx.currentTime);
      nextMaster.connect(nextCompressor);
      nextCompressor.connect(nextCtx.destination);

      const nextRainGain = nextCtx.createGain();
      nextRainGain.gain.setValueAtTime(RAIN_TARGET_GAIN, nextCtx.currentTime);
      nextRainGain.connect(nextMaster);

      const nextRainHighpass = nextCtx.createBiquadFilter();
      nextRainHighpass.type = "highpass";
      nextRainHighpass.frequency.setValueAtTime(140, nextCtx.currentTime);
      nextRainHighpass.Q.setValueAtTime(0.6, nextCtx.currentTime);

      const nextRainLowpass = nextCtx.createBiquadFilter();
      nextRainLowpass.type = "lowpass";
      nextRainLowpass.frequency.setValueAtTime(720, nextCtx.currentTime);
      nextRainLowpass.Q.setValueAtTime(0.7, nextCtx.currentTime);

      nextRainHighpass.connect(nextRainLowpass);
      nextRainLowpass.connect(nextRainGain);

      const nextRainSource = nextCtx.createBufferSource();
      nextRainSource.buffer = createRainNoiseBuffer(nextCtx);
      nextRainSource.loop = true;
      nextRainSource.connect(nextRainHighpass);
      nextRainSource.start(nextCtx.currentTime);

      const nextPianoGain = nextCtx.createGain();
      nextPianoGain.gain.setValueAtTime(PIANO_TARGET_GAIN, nextCtx.currentTime);
      nextPianoGain.connect(nextMaster);

      ctx = nextCtx;
      compressor = nextCompressor;
      masterGain = nextMaster;
      rainGain = nextRainGain;
      rainHighpass = nextRainHighpass;
      rainLowpass = nextRainLowpass;
      rainSource = nextRainSource;
      pianoGain = nextPianoGain;

      return nextCtx;
    } catch {
      return null;
    }
  };

  const triggerChord = () => {
    if (!ctx || !pianoGain || !playing || disposed) return;
    const voicing = CHORD_LOOP[chordIndex % CHORD_LOOP.length];
    if (!voicing) return;
    chordIndex = (chordIndex + 1) % CHORD_LOOP.length;

    const baseTime = ctx.currentTime + 0.03;
    const noteGainPeak = 0.16 / Math.max(1, voicing.notes.length * 0.45);

    voicing.notes.forEach((freq, idx) => {
      if (!ctx || !pianoGain) return;
      const startTime = baseTime + idx * 0.034;
      const duration = 2.95;

      const oscFundamental = ctx.createOscillator();
      oscFundamental.type = "sine";
      oscFundamental.frequency.setValueAtTime(freq, startTime);
      oscFundamental.detune.setValueAtTime((idx % 2 === 0 ? -1 : 1) * 2.5, startTime);

      const oscOvertone = ctx.createOscillator();
      oscOvertone.type = "triangle";
      oscOvertone.frequency.setValueAtTime(freq * 2, startTime);
      oscOvertone.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, startTime);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1180, startTime);
      filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);
      filter.Q.setValueAtTime(0.8, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(noteGainPeak, startTime + 0.075);
      env.gain.exponentialRampToValueAtTime(noteGainPeak * 0.48, startTime + 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      oscFundamental.connect(filter);
      oscOvertone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(pianoGain);

      oscFundamental.start(startTime);
      oscOvertone.start(startTime);
      oscFundamental.stop(startTime + duration + 0.08);
      oscOvertone.stop(startTime + duration + 0.08);

      oscFundamental.onended = () => {
        oscFundamental.disconnect();
        oscOvertone.disconnect();
        overtoneGain.disconnect();
        filter.disconnect();
        env.disconnect();
      };
    });
  };

  const clearChordTimer = () => {
    if (chordTimer !== null) {
      window.clearInterval(chordTimer);
      chordTimer = null;
    }
  };

  const start = async (): Promise<boolean> => {
    if (disposed) return false;
    const activeCtx = ensureGraph();
    if (!activeCtx || !masterGain) return false;

    try {
      if (activeCtx.state === "suspended") {
        await activeCtx.resume();
      }
      if (activeCtx.state !== "running") {
        return false;
      }

      const now = activeCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(MASTER_TARGET_GAIN, now + FADE_SECONDS);

      playing = true;
      clearChordTimer();
      triggerChord();
      chordTimer = window.setInterval(triggerChord, CHORD_INTERVAL_MS);
      return true;
    } catch {
      playing = false;
      return false;
    }
  };

  const stop = () => {
    playing = false;
    clearChordTimer();
    if (!ctx || !masterGain) return;
    try {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + FADE_SECONDS);
    } catch {
      // Ignore Web Audio scheduling errors during teardown
    }
  };

  const isPlaying = () => playing;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    playing = false;
    clearChordTimer();

    try {
      rainSource?.stop();
    } catch {
      // Source may already be stopped
    }
    rainSource?.disconnect();
    rainHighpass?.disconnect();
    rainLowpass?.disconnect();
    rainGain?.disconnect();
    pianoGain?.disconnect();
    masterGain?.disconnect();
    compressor?.disconnect();

    const closingCtx = ctx;
    ctx = null;
    masterGain = null;
    rainGain = null;
    pianoGain = null;
    compressor = null;
    rainSource = null;
    rainLowpass = null;
    rainHighpass = null;

    if (closingCtx && closingCtx.state !== "closed") {
      void closingCtx.close().catch(() => {});
    }
  };

  return { start, stop, isPlaying, dispose };
}
