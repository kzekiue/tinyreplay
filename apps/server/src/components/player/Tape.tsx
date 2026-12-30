'use client';

import { memo, useMemo, useRef, useState } from 'react';
import { formatClock, formatCounter } from '@/lib/format';
import type { ReplayEntry } from '@/lib/replay-events';
import { LANES, tapeMarks, type TapeMark } from '@/lib/tape';
import { Mark } from '@/components/instrument/Mark';
import { Readout } from '@/components/instrument/Readout';
import { viewEntry } from './entry-view';

const NUDGE_MS = 1000;
/** How close, in px, the pointer must be for a mark to catch it. */
const CATCH_PX = 7;

interface Hover {
  ms: number;
  mark: TapeMark | null;
}

/** The tape: five lanes of what was recorded, under one playhead. Press or drag
 *  anywhere to move; marks catch the pointer so a press lands exactly on them. */
export function Tape({
  time, total, entries, current, disabled = false, note, onSeek,
}: {
  time: number;
  total: number;
  entries: ReplayEntry[];
  /** Entry the playhead stands on; shown in the display when nothing is hovered. */
  current?: ReplayEntry;
  disabled?: boolean;
  /** Replaces the entry line while there is no tape to describe. */
  note?: string;
  onSeek?: (ms: number) => void;
}) {
  const lanesRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const marks = useMemo(() => tapeMarks(entries, total), [entries, total]);
  const pct = total > 0 ? Math.min(100, (time / total) * 100) : 0;

  const probe = (e: React.PointerEvent, snap: boolean): Hover | null => {
    const el = lanesRef.current;
    if (!el || total <= 0) return null;
    const r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    const lane = LANES[Math.floor(((e.clientY - r.top) / r.height) * LANES.length)];
    let mark: TapeMark | null = null;
    let best = CATCH_PX;
    if (snap) {
      for (const m of marks) {
        if (m.lane !== lane) continue;
        const from = (m.t / total) * r.width;
        const to = ((m.t + m.span) / total) * r.width;
        const gap = Math.max(from - x, x - to, 0);
        if (gap < best) { best = gap; mark = m; }
      }
    }
    return { ms: mark ? mark.t : (x / r.width) * total, mark };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = probe(e, true);
    if (p) onSeek?.(p.ms);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (disabled) return;
    const dragging = e.buttons === 1;
    const p = probe(e, !dragging);
    if (dragging) {
      setHover(null);
      if (p) onSeek?.(p.ms);
    } else if (e.pointerType === 'mouse') setHover(p);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || total <= 0) return;
    const to: Record<string, number> = {
      ArrowLeft: time - NUDGE_MS,
      ArrowDown: time - NUDGE_MS,
      ArrowRight: time + NUDGE_MS,
      ArrowUp: time + NUDGE_MS,
      PageDown: time - NUDGE_MS * 10,
      PageUp: time + NUDGE_MS * 10,
      Home: 0,
      End: total,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    onSeek?.(Math.max(0, Math.min(total, to[e.key])));
  };

  const described = hover ? hover.mark?.entry : current;
  const view = described ? viewEntry(described) : null;

  return (
    <div className="glass tape" data-disabled={disabled || undefined}>
      <div className="tape-head">
        <Readout value={disabled ? '-:--.-' : formatCounter(time)} size={30} decorative />
        {disabled ? null : <span className="tape-total">of {formatClock(total)}</span>}
        <span className={`tape-note${hover ? ' is-hover' : ''}`}>
          {hover ? <span className="tape-note-time">{formatClock(hover.ms)}</span> : null}
          {view ? <strong>{view.label}</strong> : null}
          {view?.detail ? <span className="tape-note-detail">{view.detail}</span> : null}
          {!view && !hover ? note : null}
        </span>
      </div>

      <div className="tape-body">
        <div className="tape-names" aria-hidden="true">
          {LANES.map((l) => <span key={l}>{l}</span>)}
        </div>
        <div
          ref={lanesRef}
          className="tape-lanes"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label="position on the tape"
          aria-disabled={disabled || undefined}
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatClock(time)} of ${formatClock(total)}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKeyDown}
        >
          <div className="tape-played" style={{ width: `${pct}%` }} />
          <Lanes marks={marks} total={total} />
          {hover ? <div className="tape-ghost" style={{ left: `${(hover.ms / total) * 100}%` }} /> : null}
          {disabled ? null : <div className="tape-head-line" style={{ left: `${pct}%` }} />}
        </div>
      </div>
    </div>
  );
}

/** Printed once per session: the playhead moves every frame, the marks never do. */
const Lanes = memo(function Lanes({ marks, total }: { marks: TapeMark[]; total: number }) {
  return (
    <>
      {LANES.map((lane) => (
        <div key={lane} className="tape-lane">
          {marks.filter((m) => m.lane === lane).map((m, i) => {
            const left = total > 0 ? (m.t / total) * 100 : 0;
            if (m.shape === 'bar') {
              const width = total > 0 ? (m.span / total) * 100 : 0;
              return <i key={i} className={`tape-bar tone-${m.tone}`} style={{ left: `${left}%`, width: `${width}%` }} />;
            }
            return (
              <span key={i} className="tape-mark" style={{ left: `${left}%` }}>
                <Mark shape={m.shape} tone={m.tone} size={8} />
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
});
