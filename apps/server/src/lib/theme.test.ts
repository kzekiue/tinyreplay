import { describe, it, expect } from 'vitest';
import { isThemePref, isFinish, THEME_SCRIPT, FINISHES, DEFAULT_FINISH } from './theme';

describe('appearance', () => {
  it('validates lighting prefs', () => {
    expect(isThemePref('system')).toBe(true);
    expect(isThemePref('dark')).toBe(true);
    expect(isThemePref('neon')).toBe(false);
    expect(isThemePref(undefined)).toBe(false);
    expect(isThemePref(null)).toBe(false);
  });

  it('validates finishes and rejects values from older releases', () => {
    for (const f of FINISHES) expect(isFinish(f)).toBe(true);
    expect(isFinish('classic')).toBe(false);
    expect(isFinish(undefined)).toBe(false);
  });

  it('pre-paint script carries the cookie names and fallbacks', () => {
    expect(THEME_SCRIPT).toContain("'tr_theme'");
    expect(THEME_SCRIPT).toContain("'tr_finish'");
    expect(THEME_SCRIPT).toContain("'system'");
    expect(THEME_SCRIPT).toContain(`f='${DEFAULT_FINISH}'`);
    expect(THEME_SCRIPT).toContain(JSON.stringify(FINISHES));
  });
});
