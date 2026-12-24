// Procedural Web Audio API sound effects for the Indika Marvel Universe page.
// Zero external audio files required — crisp, instantaneous, and toggleable.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playPageFlip(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 0.085;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.35;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(3400, now + duration);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

export function playOrchestralSlam(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Deep cinematic sub impact
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(110, now);
  sub.frequency.exponentialRampToValueAtTime(36, now + 0.9);
  subGain.gain.setValueAtTime(0.32, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 1.15);

  // Heroic brass-like fifth chord (D2, A2, D3, F#3)
  const notes = [73.42, 110.0, 146.83, 185.0, 293.66];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = idx < 2 ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(600, now + 1.6);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.7);
  });
}

export function playPackRip(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 0.42;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    const crackle = Math.sin(i * 0.14) > 0.3 ? 1 : 0.35;
    const env = Math.pow(Math.sin(t * Math.PI), 0.6);
    data[i] = (Math.random() * 2 - 1) * env * crackle * 0.5;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.linearRampToValueAtTime(4200, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

export function playCardWhoosh(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

export function playHoloReveal(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Radiant rising shimmer arpeggio
  const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  freqs.forEach((f, i) => {
    const start = now + i * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.7);
  });
}

export function playThanosSnap(enabled: boolean, snapped: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Sharp metallic finger snap transient
  const snapDur = 0.09;
  const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * snapDur), ctx.sampleRate);
  const d = snapBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const env = Math.exp((-i / d.length) * 14);
    d[i] = (Math.random() * 2 - 1) * env;
  }
  const snapSrc = ctx.createBufferSource();
  snapSrc.buffer = snapBuf;
  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = "bandpass";
  snapFilter.frequency.setValueAtTime(2800, now);
  snapFilter.Q.value = 2.5;
  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.55, now);
  snapSrc.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(ctx.destination);
  snapSrc.start(now);

  // 2. Cavernous sub boom
  const boom = ctx.createOscillator();
  const boomGain = ctx.createGain();
  boom.type = "sine";
  boom.frequency.setValueAtTime(130, now);
  boom.frequency.exponentialRampToValueAtTime(28, now + 1.2);
  boomGain.gain.setValueAtTime(0.35, now);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
  boom.connect(boomGain);
  boomGain.connect(ctx.destination);
  boom.start(now);
  boom.stop(now + 1.35);

  if (snapped) {
    // Ghostly ash wind hiss
    const windDur = 1.6;
    const windBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * windDur), ctx.sampleRate);
    const wd = windBuf.getChannelData(0);
    for (let i = 0; i < wd.length; i++) {
      const env = Math.sin((i / wd.length) * Math.PI);
      wd[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = windBuf;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.setValueAtTime(900, now + 0.15);
    windFilter.frequency.exponentialRampToValueAtTime(320, now + 1.6);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.22, now + 0.15);
    windGain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    windSrc.start(now + 0.15);
  } else {
    // Golden survivor chime
    [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + 0.12 + idx * 0.05);
      gain.gain.setValueAtTime(0.001, now + 0.12 + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.18 + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.12 + idx * 0.05);
      osc.stop(now + 1.2);
    });
  }
}

export function playTimeStoneRewind(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [1174.66, 987.77, 783.99, 587.33].forEach((f, i) => {
    const start = now + i * 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, start);
    gain.gain.setValueAtTime(0.07, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.28);
  });
}
