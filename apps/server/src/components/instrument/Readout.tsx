/** Figures drawn as one continuous line on a 10 × 16 grid, the same weight as the
 *  icons and the reel. Used only on glass, only for quantities. */
const FIGURES: Record<string, string> = {
  '0': 'M1 5a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0z',
  '1': 'M2.5 3.8 6 1v14',
  '2': 'M1 5a4 4 0 0 1 8 0c0 3.6-8 5.6-8 10h8',
  '3': 'M1.2 1H8.6L4.4 6.6A4.2 4.2 0 1 1 1 11.8',
  '4': 'M7 15V1L1 11h8.4',
  '5': 'M8.6 1H2L1.4 7.6A4.3 4.3 0 1 1 1 12.4',
  '6': 'M7.6 1C3.6 3.2 1 7 1 11a4 4 0 1 0 4-4C2.8 7 1.4 8.6 1 10.6',
  '7': 'M1 1h8L4 15',
  '8': 'M5 7.4A3.2 3.2 0 1 1 5 1a3.2 3.2 0 0 1 0 6.4zm0 0A3.8 3.8 0 1 1 5 15a3.8 3.8 0 0 1 0-7.6z',
  '9': 'M2.4 15C6.4 12.8 9 9 9 5a4 4 0 1 0-4 4c2.2 0 3.6-1.6 4-3.6',
  '-': 'M2 8h6',
};

const ADVANCE = 13;
const NARROW = 6;

/** `size` is the figure height in px. The text itself is exposed to assistive
 *  tech unless `decorative`, for places that already announce the value. */
export function Readout({
  value, size = 32, weight = 1.5, decorative = false,
}: {
  value: string;
  size?: number;
  weight?: number;
  decorative?: boolean;
}) {
  let x = 0;
  const parts = [...value].map((ch, i) => {
    const at = x;
    if (ch === ':' || ch === '.' || ch === ',') {
      x += NARROW;
      return (
        <g key={i} transform={`translate(${at} 0)`} className="figure-point">
          {ch === ':' ? <circle cx="1.5" cy="5" r="0.95" /> : null}
          <circle cx="1.5" cy={ch === ':' ? 11 : 15} r="0.95" />
        </g>
      );
    }
    x += ADVANCE;
    return <path key={i} d={FIGURES[ch] ?? ''} transform={`translate(${at} 0)`} />;
  });
  const width = Math.max(1, x - 3);
  const scale = size / 16;
  return (
    <svg
      className="readout"
      width={(width + 2) * scale}
      height={18 * scale}
      viewBox={`-1 -1 ${width + 2} 18`}
      strokeWidth={weight / scale}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : value}
    >
      {parts}
    </svg>
  );
}
