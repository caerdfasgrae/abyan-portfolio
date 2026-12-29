export type SpatialAudioFocus = "overview" | "workspace" | "lofi" | "window";
export type AudioVibe = "rhodes" | "rain" | "morning";
export type DeskPropSfx = "lamp" | "paper" | "photo" | "lantern" | "click";

export interface DeskLofiAudioController {
  start: () => Promise<boolean>;
  stop: () => void;
  setMode: (isDark: boolean) => void;
  setVibe: (vibe: AudioVibe) => void;
  setVolumes: (volumes: { music?: number; ambience?: number }) => void;
  setSpatialFocus: (focus: SpatialAudioFocus) => void;
  isPlaying: () => boolean;
  playRetroBlip: () => void;
  playKeyThock: () => void;
  playPropSfx: (kind: DeskPropSfx) => void;
  dispose: () => void;
}

type AudioContextCtor = typeof AudioContext;
type NoiseMode = "rain" | "breeze" | "vinyl";
type ChordVoicing = readonly [bass: number, notes: readonly number[]];
interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  rainGain: GainNode;
  rainLowpass: BiquadFilterNode;
  breezeGain: GainNode;
  pianoGain: GainNode;
  pianoPan: StereoPannerNode | null;
  rainPan: StereoPannerNode | null;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

// 8-bar Japanese jazz-lofi: Cmaj9 -> A7b13/Am9 -> Dm9 -> G13 -> Em9 -> Am9 -> Fmaj9 -> G6/9
const CHORD_LOOP: readonly ChordVoicing[] = [
  [130.81, [196.0, 246.94, 293.66, 329.63]], [110.0, [196.0, 246.94, 277.18, 349.23]],
  [146.83, [174.61, 220.0, 261.63, 329.63]], [98.0, [174.61, 220.0, 246.94, 329.63]],
  [164.81, [196.0, 246.94, 293.66, 369.99]], [110.0, [196.0, 246.94, 261.63, 329.63]],
  [174.61, [220.0, 261.63, 329.63, 392.0]], [98.0, [220.0, 246.94, 293.66, 329.63]],
];
// Japanese glass furin wind-chime pentatonic tones: E6 / G6 / B6 / D7
const FURIN_NOTES: readonly number[] = [1318.51, 1567.98, 1975.53, 2349.32];
const CFG = {
  chordMs: 3200, chimeMinMs: 7000, chimeSpanMs: 5000, fadeSec: 0.35, xfadeSec: 0.8,
  master: 0.24, piano: 0.66, rain: 0.15, rainDarkHz: 560, rainLightHz: 420,
  breeze: 0.11, vinyl: 0.045, silent: 0.0001,
} as const;

const drop = (nodes: readonly AudioNode[]) => nodes.forEach((n) => n.disconnect());
const getAudioContextCtor = (): AudioContextCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as Window & { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
};
const chain = (...nodes: AudioNode[]): void => {
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const a = nodes[i], b = nodes[i + 1];
    if (a && b) a.connect(b);
  }
};
const ramp = (param: AudioParam, target: number, now: number, sec: number, exp = false): void => {
  param.cancelScheduledValues(now);
  param.setValueAtTime(Math.max(CFG.silent, param.value), now);
  if (exp) param.exponentialRampToValueAtTime(Math.max(CFG.silent, target), now + sec);
  else param.linearRampToValueAtTime(target, now + sec);
};
const makeGain = (ctx: AudioContext, value: number, now: number): GainNode => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(value, now);
  return g;
};
const makeEnv = (ctx: AudioContext, t: number, atk: number, peak: number, dur: number, mid?: readonly [number, number]): GainNode => {
  const g = makeGain(ctx, CFG.silent, t);
  g.gain.linearRampToValueAtTime(peak, t + atk);
  if (mid) g.gain.exponentialRampToValueAtTime(mid[1], t + mid[0]);
  g.gain.exponentialRampToValueAtTime(CFG.silent, t + dur);
  return g;
};
const makeFilter = (ctx: AudioContext, type: BiquadFilterType, hz: number, q: number, now: number, endHz?: number, dur?: number): BiquadFilterNode => {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(hz, now);
  f.Q.setValueAtTime(q, now);
  if (endHz && dur) f.frequency.exponentialRampToValueAtTime(endHz, now + dur);
  return f;
};
const spawnOsc = (ctx: AudioContext, type: OscillatorType, hz: number, t: number, stopAt: number, dest: AudioNode, detune = 0): OscillatorNode => {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t);
  if (detune) osc.detune.setValueAtTime(detune, t);
  osc.connect(dest);
  osc.start(t);
  osc.stop(stopAt);
  return osc;
};

function startNoiseLoop(ctx: AudioContext, mode: NoiseMode, now: number, dest: AudioNode): AudioBufferSourceNode {
  const len = Math.floor(ctx.sampleRate * 4);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, burst = 0;
  for (let i = 0; i < len; i += 1) {
    const w = Math.random() * 2 - 1;
    if (mode === "vinyl") {
      b0 = 0.94 * b0 + w * 0.012;
      if (Math.random() < 0.00055) burst = (Math.random() > 0.5 ? 1 : -1) * (0.18 + Math.random() * 0.36);
      ch[i] = Math.max(-1, Math.min(1, b0 + burst));
      burst *= 0.72;
    } else {
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.95 * b2 + w * 0.048;
      if (mode === "rain" && Math.random() < 0.00085) burst = 0.09 + Math.random() * 0.14;
      ch[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.11) * 0.44 + (burst > 0.001 ? w * burst : 0)));
      burst *= 0.91;
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.connect(dest);
  src.start(now);
  return src;
}

export function createDeskLofiAudio(initialDark = true): DeskLofiAudioController {
  let graph: AudioGraph | null = null;
  let chordTimer: number | null = null, chimeTimer: number | null = null;
  let chordIndex = 0, darkMode = initialDark, playing = false, disposed = false;
  let vibe: AudioVibe = "rhodes";
  let musicLevel = 0.85;
  let ambienceLevel = 0.7;
  let rainFocusBoost = 1.0;

  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

  const clearTimers = (chords = true, chimes = true) => {
    if (typeof window === "undefined") return;
    if (chords && chordTimer !== null) { window.clearInterval(chordTimer); chordTimer = null; }
    if (chimes && chimeTimer !== null) { window.clearTimeout(chimeTimer); chimeTimer = null; }
  };

  const applyAmbience = (active: AudioGraph, sec: number) => {
    const now = active.ctx.currentTime;
    const isRainOnly = vibe === "rain";
    const isMorning = vibe === "morning";
    const wantRain = isRainOnly || (!isMorning && darkMode);
    const wantBreeze = isMorning || (!isRainOnly && !darkMode);
    const targetRain = wantRain ? CFG.rain * ambienceLevel * rainFocusBoost * (isRainOnly ? 1.45 : 1.0) : CFG.silent;
    const targetBreeze = wantBreeze ? CFG.breeze * ambienceLevel * (isMorning ? 1.2 : 1.0) : CFG.silent;
    const targetPiano = isRainOnly ? CFG.silent : CFG.piano * musicLevel;
    ramp(active.rainGain.gain, Math.max(CFG.silent, targetRain), now, sec);
    ramp(active.rainLowpass.frequency, isRainOnly ? 740 : darkMode ? CFG.rainDarkHz : CFG.rainLightHz, now, sec, true);
    ramp(active.breezeGain.gain, Math.max(CFG.silent, targetBreeze), now, sec);
    ramp(active.pianoGain.gain, Math.max(CFG.silent, targetPiano), now, sec);
  };

  const ensureGraph = (): AudioGraph | null => {
    if (disposed || graph) return disposed ? null : graph;
    const AudioCtx = getAudioContextCtor();
    if (!AudioCtx) return null;
    try {
      const ctx = new AudioCtx(), now = ctx.currentTime;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, now); comp.knee.setValueAtTime(18, now); comp.ratio.setValueAtTime(3.5, now);
      comp.attack.setValueAtTime(0.015, now); comp.release.setValueAtTime(0.24, now);
      const masterGain = makeGain(ctx, CFG.silent, now);
      chain(masterGain, comp, ctx.destination);

      // Midnight rain patter on window glass (subtle stereo pan toward window)
      const rainHp = makeFilter(ctx, "highpass", 140, 0.6, now);
      const rainLowpass = makeFilter(ctx, "lowpass", darkMode ? CFG.rainDarkHz : CFG.rainLightHz, 0.7, now);
      const rainGain = makeGain(ctx, darkMode ? CFG.rain : CFG.silent, now);
      const rainPan = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
      if (rainPan) {
        rainPan.pan.setValueAtTime(0.08, now);
        chain(rainHp, rainLowpass, rainGain, rainPan, masterGain);
      } else {
        chain(rainHp, rainLowpass, rainGain, masterGain);
      }
      const rainSrc = startNoiseLoop(ctx, "rain", now, rainHp);

      // Morning mist gentle breathing breeze
      const breezeBp = makeFilter(ctx, "bandpass", 540, 1.35, now);
      const breezeGain = makeGain(ctx, darkMode ? CFG.silent : CFG.breeze, now);
      const breezeLfo = ctx.createOscillator(), breezeLfoG = makeGain(ctx, 130, now);
      breezeLfo.frequency.setValueAtTime(0.13, now);
      breezeLfo.connect(breezeLfoG); breezeLfoG.connect(breezeBp.frequency);
      chain(breezeBp, breezeGain, masterGain);
      const breezeSrc = startNoiseLoop(ctx, "breeze", now, breezeBp);
      breezeLfo.start(now);

      // Subtle vintage vinyl dust/crackle (~0.045 gain, 2400 Hz bandpass)
      const vinylBp = makeFilter(ctx, "bandpass", 2400, 1.1, now);
      const vinylGain = makeGain(ctx, CFG.vinyl, now);
      const pianoPan = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
      const pianoGain = makeGain(ctx, CFG.piano, now);
      if (pianoPan) {
        pianoPan.pan.setValueAtTime(-0.18, now);
        chain(vinylBp, vinylGain, pianoPan);
        chain(pianoGain, pianoPan, masterGain);
      } else {
        chain(vinylBp, vinylGain, masterGain);
        pianoGain.connect(masterGain);
      }
      const vinylSrc = startNoiseLoop(ctx, "vinyl", now, vinylBp);

      graph = {
        ctx, masterGain, rainGain, rainLowpass, breezeGain, pianoGain, pianoPan, rainPan,
        sources: [rainSrc, breezeSrc, breezeLfo, vinylSrc],
        nodes: [
          rainSrc, rainHp, rainLowpass, rainGain, breezeSrc, breezeBp, breezeLfo,
          breezeLfoG, breezeGain, vinylSrc, vinylBp, vinylGain, pianoGain, masterGain, comp,
          ...(pianoPan ? [pianoPan] : []),
          ...(rainPan ? [rainPan] : []),
        ],
      };
      return graph;
    } catch { return null; }
  };

  const triggerChord = () => {
    if (!graph || !playing || disposed || vibe === "rain" || musicLevel <= 0.01) return;
    const voicing = CHORD_LOOP[chordIndex % CHORD_LOOP.length];
    if (!voicing) return;
    chordIndex = (chordIndex + 1) % CHORD_LOOP.length;

    const [bassHz, notes] = voicing;
    const { ctx, pianoGain } = graph;
    const t0 = ctx.currentTime + 0.03, dur = 3.05;

    // Gentle warm bass root note
    const bFilt = makeFilter(ctx, "lowpass", 380, 0.7, t0, 200, dur);
    const bEnv = makeEnv(ctx, t0, 0.06, 0.18, dur, [0.72, 0.095]);
    const bHarmG = makeGain(ctx, 0.12, t0);
    chain(bFilt, bEnv, pianoGain); bHarmG.connect(bFilt);
    const bOsc = spawnOsc(ctx, "sine", bassHz, t0, t0 + dur + 0.06, bFilt);
    const bHarm = spawnOsc(ctx, "triangle", bassHz * 2, t0, t0 + dur + 0.06, bHarmG);
    bOsc.onended = () => drop([bOsc, bHarm, bHarmG, bFilt, bEnv]);

    // Warm Rhodes chord notes: bell-tine attack, low-pass sweep & organic strum
    const peak = 0.24 / Math.max(1, notes.length * 0.48), cutoff = vibe === "morning" ? 1680 : darkMode ? 1240 : 1480;
    notes.forEach((hz, idx) => {
      const t = t0 + idx * 0.036 + Math.random() * 0.016;
      const filt = makeFilter(ctx, "lowpass", cutoff, 0.85, t, 450, dur);
      const env = makeEnv(ctx, t, 0.045, peak, dur, [0.6, peak * 0.46]);
      const bodyG = makeGain(ctx, 0.13, t), tineG = makeEnv(ctx, t, 0.008, 0.085, 0.18);
      chain(filt, env, pianoGain); bodyG.connect(filt); tineG.connect(filt);
      const detune = (idx % 2 ? 2.4 : -2.4) + (Math.random() - 0.5) * 2;
      const main = spawnOsc(ctx, "sine", hz, t, t + dur + 0.06, filt, detune);
      const body = spawnOsc(ctx, "triangle", hz * 2, t, t + dur + 0.06, bodyG, idx % 2 ? -3.2 : 3.2);
      const tine = spawnOsc(ctx, "sine", hz * (hz < 260 ? 4 : 3), t, t + 0.24, tineG);
      main.onended = () => drop([main, body, bodyG, tine, tineG, filt, env]);
    });
  };

  const triggerFurinChime = () => {
    const chimesAllowed = vibe === "morning" || (vibe === "rhodes" && !darkMode);
    if (!graph || !playing || !chimesAllowed || disposed) return;
    const hz = FURIN_NOTES[Math.floor(Math.random() * FURIN_NOTES.length)];
    if (hz === undefined) return;
    const { ctx, masterGain } = graph;
    const t = ctx.currentTime + 0.02;
    const env = makeEnv(ctx, t, 0.008, 0.028, 2.2), rimG = makeGain(ctx, 0.14, t);
    rimG.gain.exponentialRampToValueAtTime(CFG.silent, t + 0.45);
    chain(rimG, env, masterGain);
    const osc = spawnOsc(ctx, "sine", hz, t, t + 2.25, env);
    const rim = spawnOsc(ctx, "sine", hz * 2.756, t, t + 0.5, rimG);
    osc.onended = () => drop([osc, rim, rimG, env]);
  };

  const scheduleNextChime = () => {
    clearTimers(false, true);
    const chimesAllowed = vibe === "morning" || (vibe === "rhodes" && !darkMode);
    if (!playing || !chimesAllowed || disposed || typeof window === "undefined") return;
    chimeTimer = window.setTimeout(() => {
      chimeTimer = null;
      triggerFurinChime();
      scheduleNextChime();
    }, CFG.chimeMinMs + Math.random() * CFG.chimeSpanMs);
  };

  const start = async (): Promise<boolean> => {
    const active = disposed ? null : ensureGraph();
    if (!active) return false;
    try {
      if (active.ctx.state === "suspended") {
        // Call resume() synchronously to preserve user-gesture activation, but never hang indefinitely on autoplay blocks.
        const resumePromise = active.ctx.resume().catch(() => {});
        await Promise.race([
          resumePromise,
          new Promise<void>((resolve) => {
            if (typeof window !== "undefined") window.setTimeout(resolve, 180);
            else resolve();
          }),
        ]);
      }
      const running = !disposed && graph === active && active.ctx.state === "running";
      if (!running) {
        playing = false;
        return false;
      }
      ramp(active.masterGain.gain, CFG.master, active.ctx.currentTime, CFG.fadeSec);
      applyAmbience(active, CFG.fadeSec);
      if (!playing) {
        playing = true;
        clearTimers(true, false);
        triggerChord();
        chordTimer = window.setInterval(triggerChord, CFG.chordMs);
        if (!darkMode) scheduleNextChime();
      }
      return true;
    } catch { playing = false; return false; }
  };

  const stop = () => {
    playing = false; clearTimers();
    if (graph) { try { ramp(graph.masterGain.gain, CFG.silent, graph.ctx.currentTime, CFG.fadeSec); } catch {} }
  };

  const setMode = (isDark: boolean) => {
    if (disposed || darkMode === isDark) return;
    darkMode = isDark;
    if (graph) { try { applyAmbience(graph, CFG.xfadeSec); } catch {} }
    if (playing) scheduleNextChime();
  };

  const setVibe = (nextVibe: AudioVibe) => {
    if (disposed || vibe === nextVibe) return;
    vibe = nextVibe;
    if (graph) { try { applyAmbience(graph, 0.45); } catch {} }
    if (playing) {
      scheduleNextChime();
      if (vibe !== "rain") triggerChord();
    }
  };

  const setVolumes = (volumes: { music?: number; ambience?: number }) => {
    if (disposed) return;
    if (typeof volumes.music === "number") musicLevel = clamp01(volumes.music);
    if (typeof volumes.ambience === "number") ambienceLevel = clamp01(volumes.ambience);
    if (graph) { try { applyAmbience(graph, 0.14); } catch {} }
  };

  const playRetroBlip = () => {
    if (!graph || !playing || disposed || graph.ctx.state !== "running") return;
    try {
      const { ctx, masterGain } = graph;
      const t = ctx.currentTime + 0.005;
      const filt = makeFilter(ctx, "lowpass", 1850, 0.9, t);
      const env = makeEnv(ctx, t, 0.006, 0.055, 0.11);
      chain(filt, env, masterGain);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, t);
      osc.frequency.setValueAtTime(783.99, t + 0.045);
      osc.connect(filt);
      osc.start(t);
      osc.stop(t + 0.125);
      osc.onended = () => drop([osc, filt, env]);
    } catch {
      // Ignore Web Audio scheduling errors safely
    }
  };

  const setSpatialFocus = (focus: SpatialAudioFocus) => {
    rainFocusBoost = focus === "window" ? 1.12 : focus === "lofi" ? 0.85 : 1.0;
    if (!graph || disposed) return;
    const now = graph.ctx.currentTime;
    const pianoPanTarget = focus === "lofi" ? 0.0 : focus === "window" ? -0.35 : -0.18;
    const rainPanTarget = focus === "lofi" ? 0.32 : focus === "window" ? 0.0 : 0.08;
    try {
      if (graph.pianoPan) ramp(graph.pianoPan.pan, pianoPanTarget, now, 0.5);
      if (graph.rainPan) ramp(graph.rainPan.pan, rainPanTarget, now, 0.5);
      applyAmbience(graph, 0.5);
    } catch {
      // Ignore spatial scheduling errors
    }
  };

  const playPropSfx = (kind: DeskPropSfx) => {
    if (!graph || !playing || disposed || graph.ctx.state !== "running") return;
    try {
      const { ctx, masterGain } = graph;
      const t = ctx.currentTime + 0.004;
      if (kind === "lamp") {
        [0, 0.022].forEach((offset, idx) => {
          const ts = t + offset;
          const filt = makeFilter(ctx, "bandpass", idx === 0 ? 1900 : 1200, 2.4, ts);
          const env = makeEnv(ctx, ts, 0.002, idx === 0 ? 0.08 : 0.055, 0.022);
          chain(filt, env, masterGain);
          const osc = spawnOsc(ctx, "triangle", idx === 0 ? 740 : 420, ts, ts + 0.028, filt);
          osc.onended = () => drop([osc, filt, env]);
        });
      } else if (kind === "paper") {
        const len = Math.max(1, Math.floor(ctx.sampleRate * 0.09));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filt = makeFilter(ctx, "bandpass", 1600, 1.4, t);
        const env = makeEnv(ctx, t, 0.01, 0.095, 0.095);
        chain(src, filt, env, masterGain);
        src.start(t);
        src.stop(t + 0.1);
        src.onended = () => drop([src, filt, env]);
      } else if (kind === "photo") {
        [0, 0.028].forEach((offset, idx) => {
          const ts = t + offset;
          const env = makeEnv(ctx, ts, 0.002, idx === 0 ? 0.055 : 0.04, 0.032);
          env.connect(masterGain);
          const osc = spawnOsc(ctx, "sine", idx === 0 ? 1180 : 880, ts, ts + 0.038, env);
          osc.onended = () => drop([osc, env]);
        });
      } else if (kind === "lantern") {
        const env = makeEnv(ctx, t, 0.006, 0.06, 0.18);
        env.connect(masterGain);
        const osc = spawnOsc(ctx, "sine", 660, t, t + 0.19, env);
        osc.onended = () => drop([osc, env]);
      } else {
        const env = makeEnv(ctx, t, 0.003, 0.05, 0.045);
        env.connect(masterGain);
        const osc = spawnOsc(ctx, "triangle", 320, t, t + 0.05, env);
        osc.onended = () => drop([osc, env]);
      }
    } catch {
      // Ignore SFX scheduling errors safely
    }
  };

  const playKeyThock = () => {
    if (!graph || !playing || disposed || graph.ctx.state !== "running") return;
    try {
      const { ctx, masterGain } = graph;
      const t = ctx.currentTime + 0.004;
      const filt = makeFilter(ctx, "bandpass", 520, 1.6, t);
      const env = makeEnv(ctx, t, 0.003, 0.09, 0.055);
      chain(filt, env, masterGain);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240 + Math.random() * 28, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.045);
      osc.connect(filt);
      osc.start(t);
      osc.stop(t + 0.06);
      osc.onended = () => drop([osc, filt, env]);
    } catch {
      // Ignore scheduling errors
    }
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true; playing = false; clearTimers();
    const active = graph; graph = null;
    if (!active) return;
    for (const src of active.sources) { try { src.stop(); } catch {} }
    drop(active.nodes);
    if (active.ctx.state !== "closed") void active.ctx.close().catch(() => {});
  };

  return { start, stop, setMode, setVibe, setVolumes, setSpatialFocus, isPlaying: () => playing, playRetroBlip, playKeyThock, playPropSfx, dispose };
}
