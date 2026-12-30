'use client';

import { memo } from 'react';
import { Mark } from '@/components/instrument/Mark';
import { formatClock } from '@/lib/format';
import type { ReplayEntry } from '@/lib/replay-events';
import { toMark } from '@/lib/tape';
import { viewEntry } from './entry-view';

/** One line of the log: time, mark, what happened. Pressing it moves the tape
 *  there. Memoized so long lists only repaint the rows whose `active` flipped. */
export const EntryRow = memo(function EntryRow({
  entry, times = 1, active, onSeek,
}: {
  entry: ReplayEntry;
  /** How many identical events in a row this line stands for. */
  times?: number;
  active: boolean;
  onSeek: (t: number) => void;
}) {
  const v = viewEntry(entry);
  const { shape, tone } = toMark(entry);
  return (
    <button type="button" className="row" aria-current={active || undefined} onClick={() => onSeek(entry.t)} title={v.detail}>
      <span className="row-time">{formatClock(entry.t)}</span>
      <Mark shape={shape} tone={tone} />
      <span className="row-what">{v.label}</span>
      {v.detail ? <span className="row-detail">{v.detail}</span> : null}
      {times > 1 ? <span className="row-times">{times}×</span> : null}
    </button>
  );
});
