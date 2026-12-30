/** The name and its mark.
 *
 *  The mark is the reel on the deck: a flat disc, its hub, and the one engraved
 *  line that shows it turn.
 *
 *  The letters are one line on the same grid as the dashboard's figures. One bowl,
 *  nine wide and ten high, makes n, y, r, e, p and a; the rest is stems. */
const Y = 'M0-.85V5.5A4.5 4.5 0 0 0 9 5.5M9-.85V11.2A4.3 4.3 0 0 1 4.7 15.5H2.6';
export const LETTERS: [x: number, d: string][] = [
  [0, 'M2.6-4.6V6.6A3.4 3.4 0 0 0 6 10H7.4M0 0H7.2'],
  [11.6, 'M0-.85V10.85'],
  [16.8, 'M0-.85V10.85M0 4.5A4.5 4.5 0 0 1 9 4.5V10.85'],
  [31, Y],
  [45.2, 'M0-.85V10.85M0 4.5A4.5 4.5 0 0 1 4.5 0H5.4'],
  [53.6, 'M0 5H9V4.5A4.5 4.5 0 0 0 0 4.5V5.5A4.5 4.5 0 0 0 4.5 10H7.8'],
  [67.3, 'M0-.85V15.5M0 4.5A4.5 4.5 0 0 1 9 4.5V5.5A4.5 4.5 0 0 1 0 5.5'],
  [80.7, 'M0-6.2V6.6A3.4 3.4 0 0 0 3.4 10H4.4'],
  [88.3, 'M9-.85V10.85M9 4.5A4.5 4.5 0 0 0 0 4.5V5.5A4.5 4.5 0 0 0 9 5.5'],
  [102.5, Y],
];

/** On a disc of radius 10, with the hub and the line cut out. */
export const MARK = 'M-10 0A10 10 0 1 1 10 0A10 10 0 1 1-10 0ZM-2.7 0A2.7 2.7 0 1 0 2.7 0A2.7 2.7 0 1 0-2.7 0ZM2.25 -3.13L5.57 -6.45L6.45 -5.57L3.13 -2.25Z';

export function LogoMark({ size = 20 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d={MARK} fillRule="evenodd" />
    </svg>
  );
}

/** `size` is the x-height in px. */
export function Wordmark({ size = 10 }: { size?: number }) {
  return (
    <svg className="logo-word" width={11.35 * size} height={2.36 * size} viewBox="-1 -6.8 113.5 23.6" aria-hidden="true">
      {LETTERS.map(([x, d]) => <path key={x} d={d} transform={`translate(${x} 0)`} />)}
      <circle cx="11.6" cy="-4.5" r="1.2" />
    </svg>
  );
}

export function Lockup() {
  return (
    <span className="lockup">
      <LogoMark size={24} />
      <Wordmark size={10} />
      <span className="sr-only">tinyreplay</span>
    </span>
  );
}
