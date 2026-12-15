"use client";

export const SOUND_STORAGE_KEY = "azza_sound_enabled";
export const SOUND_CHANGE_EVENT = "azza:sound-change";

let audioCtx: AudioContext | null = null;

function canUseDom(): boolean {
  return typeof window !== "undefined";
}

export function isSoundEnabled(): boolean {
  if (!canUseDom()) return true;
  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return stored !== "false";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (!canUseDom()) return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or private browsing errors.
  }
  window.dispatchEvent(new CustomEvent(SOUND_CHANGE_EVENT, { detail: { enabled } }));
}

export function toggleSoundEnabled(): boolean {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  return next;
}

function getAudioContext(): AudioContext | null {
  if (!canUseDom() || !isSoundEnabled()) return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Autoplay policies may keep context suspended until a user gesture.
    });
  }

  return audioCtx;
}

interface ToneOptions {
  freqStart: number;
  freqEnd?: number;
  duration: number;
  delay?: number;
  gain?: number;
  type?: OscillatorType;
}

function scheduleTone(ctx: AudioContext, opts: ToneOptions): void {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const duration = Math.max(opts.duration, 0.02);
  const peakGain = opts.gain ?? 0.1;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(opts.freqEnd, 20), now + duration * 0.85);
  }

  // Smooth attack and exponential decay prevents audible pops.
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(peakGain, now + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.01);
}

/** Crisp tactile Duolingo-like pop for buttons, links, and cards. */
export function playTap(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freqStart: 480,
    freqEnd: 760,
    duration: 0.055,
    gain: 0.065,
    type: "triangle",
  });
}

/** Barely-there hover tick for controls that opt in to extra feedback. */
export function playHover(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freqStart: 620,
    freqEnd: 700,
    duration: 0.028,
    gain: 0.018,
    type: "sine",
  });
}

/** Light upward chip blip for template / theme / tab selection. */
export function playPop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freqStart: 587.33,
    freqEnd: 880,
    duration: 0.075,
    gain: 0.08,
    type: "sine",
  });
}

/** Bright two-note confirmation chime for saves, copies, and joins. */
export function playSuccess(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // C5 -> G5 bright ascending interval
  scheduleTone(ctx, {
    freqStart: 523.25,
    duration: 0.12,
    delay: 0,
    gain: 0.1,
    type: "triangle",
  });
  scheduleTone(ctx, {
    freqStart: 783.99,
    duration: 0.22,
    delay: 0.085,
    gain: 0.12,
    type: "triangle",
  });
  scheduleTone(ctx, {
    freqStart: 1567.98,
    duration: 0.18,
    delay: 0.095,
    gain: 0.04,
    type: "sine",
  });
}

/** Joyful festive 4-note arpeggio for gift reveals and award creation. */
export function playCelebrate(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [
    { freq: 523.25, delay: 0, duration: 0.13 }, // C5
    { freq: 659.25, delay: 0.075, duration: 0.13 }, // E5
    { freq: 783.99, delay: 0.15, duration: 0.15 }, // G5
    { freq: 1046.5, delay: 0.23, duration: 0.34 }, // C6
  ];

  for (const note of notes) {
    scheduleTone(ctx, {
      freqStart: note.freq,
      duration: note.duration,
      delay: note.delay,
      gain: 0.11,
      type: "triangle",
    });
    scheduleTone(ctx, {
      freqStart: note.freq * 2,
      duration: note.duration * 0.8,
      delay: note.delay + 0.01,
      gain: 0.035,
      type: "sine",
    });
  }
}

/** Playful double-tap bounce while unwrapping or shaking the gift box. */
export function playUnwrapShake(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freqStart: 320,
    freqEnd: 460,
    duration: 0.08,
    delay: 0,
    gain: 0.08,
    type: "triangle",
  });
  scheduleTone(ctx, {
    freqStart: 390,
    freqEnd: 560,
    duration: 0.09,
    delay: 0.09,
    gain: 0.085,
    type: "triangle",
  });
}

/** Soft rounded descending marimba tone for validation or request errors. */
export function playError(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freqStart: 330,
    freqEnd: 240,
    duration: 0.14,
    delay: 0,
    gain: 0.09,
    type: "sine",
  });
  scheduleTone(ctx, {
    freqStart: 247,
    freqEnd: 185,
    duration: 0.18,
    delay: 0.09,
    gain: 0.08,
    type: "sine",
  });
}
