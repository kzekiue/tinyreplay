import { describe, it, expect } from 'vitest';
import { dayStart, knownZone } from './zone';

describe('dayStart', () => {
  it('is midnight UTC in UTC', () => {
    expect(dayStart('2026-06-01', 'UTC')).toBe(Date.parse('2026-06-01T00:00:00Z'));
  });
  it('is local midnight in a half-hour zone', () => {
    expect(dayStart('2026-06-01', 'Asia/Kolkata')).toBe(Date.parse('2026-05-31T18:30:00Z'));
  });
  it('gives a 23 hour day when the clocks go forward', () => {
    const zone = 'America/New_York';
    expect(dayStart('2026-03-08', zone, 1) - dayStart('2026-03-08', zone)).toBe(23 * 3_600_000);
  });
  it('is NaN for something that is not a date', () => {
    expect(dayStart('soon', 'UTC')).toBeNaN();
  });
});

describe('knownZone', () => {
  it('keeps real zones and refuses everything else', () => {
    expect(knownZone('Europe/Stockholm')).toBe('Europe/Stockholm');
    expect(knownZone('Mars/Olympus')).toBe('UTC');
    expect(knownZone(undefined)).toBe('UTC');
  });
});
