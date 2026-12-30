/**
 * Pure geometry for the tape: which lane an entry is printed on, what mark it
 * gets, and where the prev/next-mark keys should land. No React, so the rules the
 * timeline, the event log and the keyboard share are tested in one place.
 */
import type { ReplayEntry } from './replay-events';

export const LANES = ['page', 'hand', 'net', 'log', 'err'] as const;
export type Lane = (typeof LANES)[number];

/** Shape carries the meaning; colour repeats it. A mark must still read when the
 *  colour is gone: square = page, triangle = caution, circle = fault. */
export type MarkShape = 'square' | 'triangle' | 'circle' | 'dot' | 'dash' | 'bar';
export type MarkTone = 'blue' | 'yellow' | 'red' | 'ink';

export interface TapeMark {
  t: number;
  /** Length on the tape in ms. Only requests have one. */
  span: number;
  lane: Lane;
  shape: MarkShape;
  tone: MarkTone;
  entry: ReplayEntry;
}

/** A request failed if it never got a response (status 0) or got a 4xx/5xx. */
export function isFailedRequest(e: ReplayEntry): boolean {
  return e.kind === 'network' && e.status !== undefined && (e.status === 0 || e.status >= 400);
}

const LOG_TONE: Record<string, MarkTone> = { error: 'red', warn: 'yellow' };

export function toMark(entry: ReplayEntry): TapeMark {
  const base = { t: entry.t, span: 0, entry };
  switch (entry.kind) {
    case 'route':
      return { ...base, lane: 'page', shape: 'square', tone: 'blue' };
    case 'click':
      return { ...base, lane: 'hand', shape: 'dot', tone: 'ink' };
    case 'rageclick':
      return { ...base, lane: 'hand', shape: 'triangle', tone: 'yellow' };
    case 'input':
      return { ...base, lane: 'hand', shape: 'dash', tone: 'ink' };
    case 'network': {
      // The SDK stamps a request when it settles, so its span runs backwards.
      const span = Math.min(entry.durationMs ?? 0, entry.t);
      return { ...base, t: entry.t - span, span, lane: 'net', shape: 'bar', tone: isFailedRequest(entry) ? 'red' : 'ink' };
    }
    case 'console':
      return { ...base, lane: 'log', shape: 'dash', tone: LOG_TONE[entry.level] ?? 'ink' };
    case 'error':
      return { ...base, lane: 'err', shape: 'circle', tone: 'red' };
  }
}

/** Marks to print for a session. A long recording holds thousands of keystrokes
 *  that would land on the same pixel, so identical marks closer than 1/`slots` of
 *  the tape collapse into one. */
export function tapeMarks(entries: ReplayEntry[], total: number, slots = 600): TapeMark[] {
  const seen = new Set<string>();
  const out: TapeMark[] = [];
  for (const entry of entries) {
    const mark = toMark(entry);
    const slot = total > 0 ? Math.round((mark.t / total) * slots) : 0;
    const key = `${mark.lane}:${mark.shape}:${mark.tone}:${slot}`;
    if (mark.span === 0 && seen.has(key)) continue;
    seen.add(key);
    out.push(mark);
  }
  return out;
}

/** Entries worth jumping to: a page change, or something that went wrong. */
export function isSignal(e: ReplayEntry): boolean {
  if (e.kind === 'console') return e.level === 'error';
  return e.kind === 'route' || e.kind === 'rageclick' || e.kind === 'error' || isFailedRequest(e);
}

/** While playing, the playhead has already left a mark by the time the key is
 *  pressed again; without slack "previous" would return to the same one forever. */
const BACK_SLACK_MS = 600;

/** Time of the nearest signal before (-1) or after (1) `time`, or null. */
export function adjacentSignal(entries: ReplayEntry[], time: number, dir: 1 | -1): number | null {
  if (dir === 1) return entries.find((e) => isSignal(e) && e.t > time + 1)?.t ?? null;
  let found: number | null = null;
  for (const e of entries) {
    if (e.t >= time - BACK_SLACK_MS) break;
    if (isSignal(e)) found = e.t;
  }
  return found;
}
