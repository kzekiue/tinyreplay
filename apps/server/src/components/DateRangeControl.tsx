'use client';

import { useCallback, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from './icons';
import { useDismiss } from '@/hooks/use-dismiss';
import { nextRange } from '@/lib/date-range';

const PRESETS = [
  { value: '', label: 'any time' },
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
];
const DOW = ['m', 't', 'w', 't', 'f', 's', 's'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const short = (s: string) => {
  const d = parse(s);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : s;
};

function faceLabel(range: string, after: string, before: string): string {
  if (range) return PRESETS.find((p) => p.value === range)?.label ?? `last ${range}`;
  if (after && before) return `${short(after)} to ${short(before)}`;
  if (after) return `from ${short(after)}`;
  if (before) return `until ${short(before)}`;
  return 'any time';
}

/** The "when" key and its tray: four presets and a one-month calendar. A range is
 *  two presses, start then end. Everything is written back through the parent's
 *  filter handlers; this owns only the month on show and whether it is open. */
export function DateRangeControl({
  range, after, before, onPreset, onDates,
}: {
  range: string;
  after: string;
  before: string;
  onPreset: (v: string) => void;
  onDates: (after: string, before: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => parse(after) ?? parse(before) ?? new Date());
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));

  const active = !!(range || after || before);
  const year = month.getFullYear();
  const m = month.getMonth();
  const lead = (new Date(year, m, 1).getDay() + 6) % 7; // weeks start on monday
  const days = Array.from({ length: 42 }, (_, i) => new Date(year, m, 1 - lead + i));
  const today = ymd(new Date());

  return (
    <div className="tray-host" ref={ref}>
      <button
        type="button"
        className="key"
        data-latched={active || undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`recorded: ${faceLabel(range, after, before)}`}
        onClick={() => setOpen((v) => !v)}
      >
        {faceLabel(range, after, before)}
      </button>

      {open ? (
        <div className="tray calendar" role="dialog" aria-label="when it was recorded">
          <div className="key-row">
            {PRESETS.map((p) => (
              <button
                key={p.value || 'any'}
                type="button"
                className="key"
                aria-pressed={range === p.value && !after && !before}
                onClick={() => { onPreset(p.value); setOpen(false); }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="calendar-head">
            <button type="button" aria-label="previous month" onClick={() => setMonth(new Date(year, m - 1, 1))}>
              <ArrowLeftIcon />
            </button>
            <span aria-live="polite">{MONTHS[m]} {year}</span>
            <button type="button" aria-label="next month" onClick={() => setMonth(new Date(year, m + 1, 1))}>
              <ArrowRightIcon />
            </button>
          </div>
          <div className="calendar-grid">
            {DOW.map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}
            {days.map((d) => {
              const v = ymd(d);
              const edge = v === after || v === before;
              return (
                <button
                  key={v}
                  type="button"
                  aria-label={`${d.getDate()} ${MONTHS[d.getMonth()]}`}
                  aria-pressed={edge}
                  data-out={d.getMonth() !== m || undefined}
                  data-today={v === today || undefined}
                  data-between={(after && before && v > after && v < before) || undefined}
                  onClick={() => onDates(...nextRange(after, before, v))}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
