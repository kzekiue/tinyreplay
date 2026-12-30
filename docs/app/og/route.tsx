import { ImageResponse } from 'next/og';
import { LETTERS, MARK } from '@/components/logo';

export const runtime = 'nodejs';

// Hex equivalents of the shell, ink and paint tokens in global.css.
const BED = '#1b1a19';
const PLATE = '#d9d8d5';
const INK = '#1b1a19';
const INK_2 = '#4f4e4c';

/** One OG template for every page: a title plate and the mark, in their well.
 *  /og?title=...&description=... */
export function GET(req: Request): ImageResponse {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get('title') ?? 'see what they saw').slice(0, 100).toLowerCase();
  const description = (searchParams.get('description') ?? 'self-hosted session replay.').slice(0, 160);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', gap: 6, padding: 24, background: BED, fontFamily: 'sans-serif' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48, borderRadius: 10, background: PLATE, color: INK }}>
          <svg width="244" height="50" viewBox="-1 -6.8 113.5 23.6" fill="none" stroke={INK} strokeWidth="1.7">
            {LETTERS.map(([x, d]) => <path key={x} d={d} transform={`translate(${x} 0)`} />)}
            <circle cx="11.6" cy="-4.5" r="1.2" fill={INK} stroke="none" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ fontSize: title.length > 24 ? 60 : 84, lineHeight: 1.02, letterSpacing: -3 }}>{title}</div>
            <div style={{ fontSize: 28, lineHeight: 1.35, color: INK_2 }}>{description}</div>
          </div>
        </div>
        <div style={{ width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, background: PLATE }}>
          <svg width="400" height="400" viewBox="-100 -100 200 200" fill="none" stroke={INK}>
            <path d={MARK} fillRule="evenodd" transform="scale(8.2)" fill={INK} stroke="none" />
          </svg>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
