export const SPEEDS = [1, 2, 4, 8] as const;
export type Speed = (typeof SPEEDS)[number];

/** Step the speed fader one detent, stopping at either end. */
export function stepSpeed(current: Speed, dir: 1 | -1): Speed {
  const i = SPEEDS.indexOf(current) + dir;
  return SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, i))];
}

export const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: 'space', label: 'play, pause' },
  { keys: '←', label: 'back 10 s' },
  { keys: '→', label: 'forward 10 s' },
  { keys: '[', label: 'previous mark' },
  { keys: ']', label: 'next mark' },
  { keys: '↑', label: 'faster' },
  { keys: '↓', label: 'slower' },
  { keys: 'f', label: 'full view' },
  { keys: 'esc', label: 'leave full view' },
];
