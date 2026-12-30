/**
 * The recording on the home page: someone tries to pay, the request fails, and
 * the page says nothing about it. Everything on screen is a function of time, so
 * the reel can run it in either direction.
 */
export const TOTAL_MS = 24_000;

export type Lane = 'page' | 'hand' | 'net' | 'log' | 'err';
export const LANES: Lane[] = ['page', 'hand', 'net', 'log', 'err'];

export interface StoryMark {
  t: number;
  span?: number;
  lane: Lane;
  shape: 'square' | 'dot' | 'dash' | 'triangle' | 'circle' | 'bar';
  tone?: 'red' | 'yellow' | 'blue';
  label: string;
  detail?: string;
}

const keys = (from: number, to: number, n: number): StoryMark[] =>
  Array.from({ length: n }, (_, i) => ({
    t: from + ((to - from) * i) / (n - 1), lane: 'hand', shape: 'dash', label: 'typing', detail: 'masked',
  }));

export const EMAIL = { from: 2400, to: 4600, length: 14 };
export const CARD = { from: 6600, to: 9400, length: 16 };
const PAY = 11_200;
const FAILED = 12_600;
const HELP = 17_200;

export const MARKS: StoryMark[] = [
  { t: 0, lane: 'page', shape: 'square', tone: 'blue', label: 'page', detail: '/checkout' },
  { t: 200, span: 500, lane: 'net', shape: 'bar', label: 'get 200', detail: '/api/cart' },
  { t: 2000, lane: 'hand', shape: 'dot', label: 'click' },
  ...keys(EMAIL.from, EMAIL.to, 10),
  { t: 6200, lane: 'hand', shape: 'dot', label: 'click' },
  ...keys(CARD.from, CARD.to, 14),
  { t: PAY, lane: 'hand', shape: 'dot', label: 'click' },
  { t: PAY, span: FAILED - PAY, lane: 'net', shape: 'bar', tone: 'red', label: 'post 503', detail: '/api/pay' },
  { t: 13_600, lane: 'hand', shape: 'triangle', tone: 'yellow', label: 'rage click', detail: '5 clicks' },
  { t: 14_800, lane: 'err', shape: 'circle', tone: 'red', label: 'error', detail: 'receipt is undefined' },
  { t: 14_900, lane: 'log', shape: 'dash', tone: 'red', label: 'error', detail: 'payment not confirmed' },
  { t: 17_000, lane: 'hand', shape: 'dot', label: 'click' },
  { t: HELP, lane: 'page', shape: 'square', tone: 'blue', label: 'page', detail: '/help' },
  { t: HELP, span: 600, lane: 'net', shape: 'bar', label: 'get 200', detail: '/api/help' },
];

/** Pointer path: time, then position as a percentage of the screen. */
const PATH: [number, number, number][] = [
  [0, 78, 88], [600, 78, 88], [1800, 22, 40], [5000, 22, 40], [6000, 26, 60],
  [9900, 26, 60], [11_000, 20, 81], [15_400, 20, 81], [16_800, 93, 8], [18_600, 93, 8], [20_600, 40, 44], [TOTAL_MS, 40, 44],
];

const PRESSES = [2000, 6200, PAY, 13_600, 13_800, 14_000, 14_200, 14_400, 17_000];
const PRESS_MS = 130;

const typed = (t: number, f: { from: number; to: number; length: number }) =>
  Math.round(Math.max(0, Math.min(1, (t - f.from) / (f.to - f.from))) * f.length);

export function sceneAt(t: number) {
  const i = Math.max(0, PATH.findIndex((p) => p[0] >= t) - 1);
  const [t0, x0, y0] = PATH[i];
  const [t1, x1, y1] = PATH[i + 1] ?? PATH[i];
  const k = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
  const ease = k * k * (3 - 2 * k);
  let current = MARKS[0];
  for (const m of MARKS) if (m.t <= t && m.t >= current.t) current = m;
  return {
    x: x0 + (x1 - x0) * ease,
    y: y0 + (y1 - y0) * ease,
    pressed: PRESSES.some((p) => t >= p && t < p + PRESS_MS),
    path: t >= HELP ? '/help' : '/checkout',
    email: typed(t, EMAIL),
    card: typed(t, CARD),
    sending: t >= PAY && t < FAILED,
    current,
  };
}
