'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Mark } from '@/components/instrument/Mark';
import { formatClock, formatEntryUrl } from '@/lib/format';
import type { ReplayEntry, ConsoleLevel } from '@/lib/replay-events';
import { isFailedRequest } from '@/lib/tape';
import { EntryRow } from './EntryRow';

interface PanelProps {
  entries: ReplayEntry[];
  activeIndex: number;
  onSeek: (t: number) => void;
}

function PanelEmpty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="panel-empty">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}

/** Scrolls so the line under the playhead stays in view, unless the pointer is
 *  over the list: someone reading should not have it moved from under them. */
function Follow({ position, children }: { position: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const row = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!box || !row || box.matches(':hover') || box.contains(document.activeElement)) return;
    const top = row.offsetTop - box.scrollTop;
    if (top < 48 || top > box.clientHeight - 96) {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.scrollTo({ top: row.offsetTop - box.clientHeight / 3, behavior: still ? 'auto' : 'smooth' });
    }
  }, [position]);
  return <div className="scroll" ref={ref}>{children}</div>;
}

interface Line {
  entry: ReplayEntry;
  first: number;
  last: number;
}

/** Typing arrives one keystroke at a time. A run of it is one act, so one line. */
function foldTyping(entries: ReplayEntry[]): Line[] {
  const lines: Line[] = [];
  entries.forEach((entry, i) => {
    const prev = lines[lines.length - 1];
    if (entry.kind === 'input' && prev?.entry.kind === 'input') prev.last = i;
    else lines.push({ entry, first: i, last: i });
  });
  return lines;
}

export function ActivityPanel({ entries, activeIndex, onSeek }: PanelProps) {
  const lines = useMemo(() => foldTyping(entries), [entries]);
  if (lines.length === 0) return <PanelEmpty title="a quiet recording">no clicks, typing or page changes were captured.</PanelEmpty>;
  return (
    <Follow position={activeIndex}>
      {lines.map((l) => (
        <EntryRow
          key={l.first}
          entry={l.entry}
          times={l.last - l.first + 1}
          active={activeIndex >= l.first && activeIndex <= l.last}
          onSeek={onSeek}
        />
      ))}
    </Follow>
  );
}

const LEVELS: ConsoleLevel[] = ['log', 'info', 'warn', 'error'];

export function ConsolePanel({ entries, activeIndex, onSeek }: PanelProps) {
  const [levels, setLevels] = useState<ConsoleLevel[]>([]);
  if (!entries.some((e) => e.kind === 'console')) {
    return <PanelEmpty title="console is empty">the page logged nothing in this session.</PanelEmpty>;
  }
  const toggle = (lv: ConsoleLevel) =>
    setLevels((cur) => (cur.includes(lv) ? cur.filter((x) => x !== lv) : [...cur, lv]));
  const shown = entries
    .map((entry, i) => ({ entry, i }))
    .filter(({ entry }) => entry.kind === 'console' && (levels.length === 0 || levels.includes(entry.level)));

  return (
    <>
      <div className="key-row" role="group" aria-label="console levels">
        {LEVELS.map((lv) => (
          <button key={lv} type="button" className="key" aria-pressed={levels.includes(lv)} onClick={() => toggle(lv)}>
            {lv}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <PanelEmpty title={`no ${levels.join(' or ')} lines`}>release the key above to see the rest.</PanelEmpty>
      ) : (
        <Follow position={activeIndex}>
          {shown.map(({ entry, i }) => <EntryRow key={i} entry={entry} active={i === activeIndex} onSeek={onSeek} />)}
        </Follow>
      )}
    </>
  );
}

export function NetworkPanel({ entries, activeIndex, onSeek }: PanelProps) {
  const rows = entries.map((entry, i) => ({ entry, i })).filter(({ entry }) => entry.kind === 'network');
  if (rows.length === 0) return <PanelEmpty title="no requests">the page made no requests in this session.</PanelEmpty>;
  return (
    <Follow position={activeIndex}>
      {rows.map(({ entry: e, i }) => {
        if (e.kind !== 'network') return null;
        const { host, path } = formatEntryUrl(e.url);
        return (
          <button
            key={i}
            type="button"
            className="row row-net"
            aria-current={i === activeIndex || undefined}
            onClick={() => onSeek(e.t)}
            title={e.url}
          >
            <span className="row-time">{formatClock(e.t)}</span>
            <span className={`row-status${isFailedRequest(e) ? ' is-bad' : ''}`}>{e.status || 'none'}</span>
            <span className="row-url">
              <span>{e.method.toLowerCase()} {path}</span>
              <span>{host}</span>
            </span>
            <span className="row-ms">{e.durationMs !== undefined ? `${e.durationMs} ms` : ''}</span>
          </button>
        );
      })}
    </Follow>
  );
}

export function ErrorsPanel({ entries, onSeek }: PanelProps) {
  const errs = entries.flatMap((e) => (e.kind === 'error' ? [e] : []));
  if (errs.length === 0) return <PanelEmpty title="no errors">nothing went uncaught in this session.</PanelEmpty>;
  return (
    <div className="scroll">
      {errs.map((e, i) => (
        <div key={i} className="fault">
          <button type="button" className="fault-head" onClick={() => onSeek(e.t)}>
            <span className="row-time">{formatClock(e.t)}</span>
            <Mark shape="circle" tone="red" />
            <span>{e.message}</span>
          </button>
          {e.stack ? (
            <details>
              <summary>stack</summary>
              <pre>{e.stack}</pre>
            </details>
          ) : null}
        </div>
      ))}
    </div>
  );
}
