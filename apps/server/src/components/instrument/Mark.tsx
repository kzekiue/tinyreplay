import type { MarkShape, MarkTone } from '@/lib/tape';

const SHAPES: Record<MarkShape, React.ReactNode> = {
  square: <rect x="1" y="1" width="8" height="8" />,
  triangle: <path d="M5 .8 9.6 9H.4z" />,
  circle: <circle cx="5" cy="5" r="4.2" />,
  dot: <circle cx="5" cy="5" r="1.7" />,
  dash: <rect x="4.25" y="1.5" width="1.5" height="7" />,
  bar: <rect x="0" y="3.5" width="10" height="3" />,
};

/** One event, as printed on the tape and in the log. */
export function Mark({ shape, tone, size = 10 }: { shape: MarkShape; tone: MarkTone; size?: number }) {
  return (
    <svg className={`mark tone-${tone}`} width={size} height={size} viewBox="0 0 10 10" aria-hidden="true">
      {SHAPES[shape]}
    </svg>
  );
}
