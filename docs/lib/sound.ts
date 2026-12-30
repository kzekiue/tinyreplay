/**
 * The dashboard's apps/server/src/lib/sound.ts, kept in step by hand.
 *
 * What the instrument sounds like. Every sound is made on the spot from a burst
 * of filtered noise (the plastic) and a short falling tone (the body behind it);
 * there are no audio files. Pitch wanders a little between presses, because two
 * presses of a real key are never identical.
 *
 * Browser-only. Nothing sounds before the first press, which browsers require
 * and good manners would anyway.
 */

type Voice = 'down' | 'up' | 'tick' | 'notch';

interface Recipe {
  noise: number; // Hz, centre of the filtered noise
  q: number;
  level: number;
  ms: number;
  body?: number; // Hz, the falling tone, if the part has any mass
}

const RECIPES: Record<Voice, Recipe> = {
  down: { noise: 2100, q: 1.1, level: 0.16, ms: 22, body: 150 },
  up: { noise: 3300, q: 1.6, level: 0.07, ms: 14 },
  tick: { noise: 5200, q: 3, level: 0.035, ms: 7 },
  notch: { noise: 1500, q: 1.4, level: 0.11, ms: 18, body: 210 },
};

/** The reel can cross many ticks in one frame; the ear only wants one. */
const TICK_GAP_MS = 22;
const WANDER = 0.08;

const STORE_KEY = 'tr_sound';
export const SOUND_EVENT = 'tr:sound';

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastTick = 0;

export function soundOn(): boolean {
  try {
    // A stranger's page starts silent; the dashboard, which is yours, does not.
    return localStorage.getItem(STORE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function setSound(on: boolean): void {
  try {
    localStorage.setItem(STORE_KEY, on ? 'on' : 'off');
  } catch {
    // Storage is blocked: the choice cannot be kept, so stay silent.
  }
  document.documentElement.dispatchEvent(new Event(SOUND_EVENT));
}

function rig(): { ctx: AudioContext; noise: AudioBuffer } {
  ctx ??= new AudioContext({ latencyHint: 'interactive' });
  if (!noise) {
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return { ctx, noise };
}

export function sound(voice: Voice): void {
  if (!soundOn() || typeof AudioContext === 'undefined') return;
  // Without a press behind it the context would stay suspended and complain.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  if (voice === 'tick') {
    const now = performance.now();
    if (now - lastTick < TICK_GAP_MS) return;
    lastTick = now;
  }
  const r = RECIPES[voice];
  const audio = rig();
  const at = audio.ctx.currentTime;
  const end = at + r.ms / 1000;
  const wander = 1 + (Math.random() - 0.5) * WANDER;

  const src = audio.ctx.createBufferSource();
  src.buffer = audio.noise;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = r.noise * wander;
  filter.Q.value = r.q;
  const gain = audio.ctx.createGain();
  gain.gain.setValueAtTime(r.level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  src.connect(filter).connect(gain).connect(audio.ctx.destination);
  src.start(at);
  src.stop(end);

  if (!r.body) return;
  const tone = audio.ctx.createOscillator();
  tone.frequency.setValueAtTime(r.body * wander, at);
  tone.frequency.exponentialRampToValueAtTime(r.body * 0.5, end + 0.02);
  const toneGain = audio.ctx.createGain();
  toneGain.gain.setValueAtTime(r.level * 0.8, at);
  toneGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.02);
  tone.connect(toneGain).connect(audio.ctx.destination);
  tone.start(at);
  tone.stop(end + 0.02);
}
