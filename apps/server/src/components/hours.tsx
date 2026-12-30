'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ActivitySlot } from '@/lib/queries';

const DAYS = 14;
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const SIZES = [2.5, 5, 7, 9];

interface Cell { count: number; errors: number }
interface Day { iso: string; name: string; total: number; cells: Cell[] }

const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Slots are absolute times; which day and hour they fall in depends on where the
 *  reader is, so they are sorted into cells in the browser. */
function toDays(slots: ActivitySlot[], now: Date): Day[] {
  const days: Day[] = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    return {
      iso: isoDate(d),
      name: i === 0 ? 'today' : `${DAY_NAMES[d.getDay()]} ${d.getDate()}`,
      total: 0,
      cells: HOURS.map(() => ({ count: 0, errors: 0 })),
    };
  });
  const byIso = new Map(days.map((d) => [d.iso, d]));
  for (const s of slots) {
    const at = new Date(s.at);
    const day = byIso.get(isoDate(at));
    if (!day) continue;
    const cell = day.cells[at.getHours()];
    cell.count += s.count;
    cell.errors += s.errors;
    day.total += s.count;
  }
  return days;
}

/** Two weeks at a glance: a day per row, an hour per hole. A lit hole is an hour
 *  somebody was recorded, larger for more, red if anything broke. Pressing a day
 *  puts only that day on the shelf. */
export function Hours({ slots }: { slots: ActivitySlot[] }) {
  const [days, setDays] = useState<Day[] | null>(null);
  useEffect(() => setDays(toDays(slots, new Date())), [slots]);
  const most = Math.max(1, ...(days ?? []).flatMap((d) => d.cells.map((c) => c.count)));

  return (
    <div className="hours">
      <div className="hours-scale" aria-hidden="true">
        {[0, 6, 12, 18].map((h) => <span key={h} style={{ gridColumn: h + 2 }}>{pad(h)}</span>)}
      </div>
      {days?.map((d) => (
        <Link
          key={d.iso}
          href={`/?q=${encodeURIComponent(`after:${d.iso} before:${d.iso}`)}`}
          className="hours-day"
          data-empty={d.total === 0 || undefined}
          aria-label={`${d.name}, ${d.total} ${d.total === 1 ? 'recording' : 'recordings'}`}
        >
          <span>{d.name}</span>
          {d.cells.map((c, h) => {
            const step = c.count === 0 ? 0 : Math.ceil((c.count / most) * (SIZES.length - 1));
            return <i key={h} className={c.errors ? 'is-bad' : undefined} data-lit={c.count > 0 || undefined} style={{ '--d': `${SIZES[step]}px` } as React.CSSProperties} />;
          })}
          <span>{d.total || ''}</span>
        </Link>
      ))}
    </div>
  );
}
