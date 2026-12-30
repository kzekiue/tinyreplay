import { describe, it, expect } from 'vitest';
import type { ReplayEntry } from './replay-events';
import { adjacentSignal, isFailedRequest, tapeMarks, toMark } from './tape';

const net = (t: number, status?: number, durationMs?: number): ReplayEntry => ({
  kind: 'network', t, method: 'GET', url: '/x', status, durationMs,
});

describe('toMark', () => {
  it('prints a request over the time it was in flight', () => {
    expect(toMark(net(1000, 200, 400))).toMatchObject({ t: 600, span: 400, lane: 'net', tone: 'ink' });
  });

  it('never starts a request before the tape does', () => {
    expect(toMark(net(100, 200, 400))).toMatchObject({ t: 0, span: 100 });
  });

  it('gives each kind of trouble its own shape', () => {
    expect(toMark({ kind: 'error', t: 0, message: 'x' }).shape).toBe('circle');
    expect(toMark({ kind: 'rageclick', t: 0, count: 4 }).shape).toBe('triangle');
    expect(toMark({ kind: 'route', t: 0, url: '/' }).shape).toBe('square');
  });
});

describe('isFailedRequest', () => {
  it('counts no response and 4xx/5xx, but not a missing status', () => {
    expect(isFailedRequest(net(0, 0))).toBe(true);
    expect(isFailedRequest(net(0, 404))).toBe(true);
    expect(isFailedRequest(net(0, 204))).toBe(false);
    expect(isFailedRequest(net(0))).toBe(false);
  });
});

describe('tapeMarks', () => {
  it('collapses identical marks that share a slot, keeping distinct ones', () => {
    const entries: ReplayEntry[] = [
      { kind: 'input', t: 1000 },
      { kind: 'input', t: 1001 },
      { kind: 'click', t: 1001 },
      { kind: 'input', t: 5000 },
    ];
    expect(tapeMarks(entries, 10_000, 100)).toHaveLength(3);
  });

  it('survives a zero-length session', () => {
    expect(tapeMarks([{ kind: 'click', t: 0 }], 0)).toHaveLength(1);
  });
});

describe('adjacentSignal', () => {
  const entries: ReplayEntry[] = [
    { kind: 'route', t: 1000, url: '/a' },
    { kind: 'click', t: 2000 },
    net(3000, 500),
    net(4000, 200),
    { kind: 'error', t: 5000, message: 'boom' },
  ];

  it('steps forward over ordinary events', () => {
    expect(adjacentSignal(entries, 1000, 1)).toBe(3000);
    expect(adjacentSignal(entries, 3000, 1)).toBe(5000);
    expect(adjacentSignal(entries, 5000, 1)).toBeNull();
  });

  it('steps back past the mark that was just reached', () => {
    expect(adjacentSignal(entries, 5200, -1)).toBe(3000);
    expect(adjacentSignal(entries, 5700, -1)).toBe(5000);
    expect(adjacentSignal(entries, 1000, -1)).toBeNull();
  });
});
