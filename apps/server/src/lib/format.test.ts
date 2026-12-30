import { describe, it, expect } from 'vitest';
import { formatAge, formatBytes, formatClock, formatCounter } from './format';

describe('format', () => {
  it('formatClock renders m:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(7000)).toBe('0:07');
    expect(formatClock(67000)).toBe('1:07');
  });

  it('formatCounter adds the tenth without rounding up', () => {
    expect(formatCounter(0)).toBe('0:00.0');
    expect(formatCounter(67_990)).toBe('1:07.9');
    expect(formatCounter(-5)).toBe('0:00.0');
  });

  it('formatAge picks the largest whole unit', () => {
    const now = 1_000 * 86_400_000;
    expect(formatAge(now - 20_000, now)).toBe('now');
    expect(formatAge(now + 5_000, now)).toBe('now');
    expect(formatAge(now - 5 * 60_000, now)).toBe('5 min');
    expect(formatAge(now - 26 * 3_600_000, now)).toBe('1 d');
    expect(formatAge(now - 400 * 86_400_000, now)).toBe('1 y');
  });

  it('formatBytes scales the unit', () => {
    expect(formatBytes(512)).toBe('512 b');
    expect(formatBytes(48_200_000)).toBe('48 mb');
    expect(formatBytes(1_500_000_000)).toBe('1.5 gb');
  });
});
