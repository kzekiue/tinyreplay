/**
 * Appearance: hand-rolled, with no added UI dependency.
 *
 * Two independent choices. The *preference* (`system` | `light` | `dark`) picks
 * the lighting; the *finish* picks the powder coat on the shell. Both live in
 * cookies so the server can render best-effort attributes on <html>, and a tiny
 * pre-paint script resolves `system` against the OS before the first paint.
 *
 * CSS keys off the resolved `data-theme` (always `light` or `dark`) and
 * `data-finish`; controls key off `data-theme-pref` for their latched position.
 */

export const THEME_COOKIE = 'tr_theme';
export const FINISH_COOKIE = 'tr_finish';

// Single source of truth: the types, validators and pre-paint script derive from
// these. A new finish also needs its hue and chroma in globals.css.
export const THEME_PREFS = ['system', 'light', 'dark'] as const;
export const FINISHES = ['grey', 'bone', 'moss', 'slate'] as const;

export type ThemePref = (typeof THEME_PREFS)[number];
export type Finish = (typeof FINISHES)[number];

export const DEFAULT_FINISH: Finish = 'grey';

export function isThemePref(v: string | null | undefined): v is ThemePref {
  return (THEME_PREFS as readonly (string | null | undefined)[]).includes(v);
}

export function isFinish(v: string | null | undefined): v is Finish {
  return (FINISHES as readonly (string | null | undefined)[]).includes(v);
}

/** Resolve a preference to the concrete side, against the OS for `system`. */
export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref !== 'system') return pref;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Fired on <html> after either choice changes, so every control showing the
 *  current position (faceplate, settings) moves together. */
export const APPEARANCE_EVENT = 'tr:appearance';

function persist(cookie: string, value: string): void {
  document.cookie = `${cookie}=${value};path=/;max-age=31536000;samesite=lax`;
}

/** Persist a theme choice and apply it live. Shared by the faceplate switch and
 *  the command palette so there's one source of truth. Browser-only. */
export function applyTheme(pref: ThemePref): void {
  if (typeof document === 'undefined') return;
  persist(THEME_COOKIE, pref);
  const el = document.documentElement;
  el.setAttribute('data-theme', resolveTheme(pref));
  el.setAttribute('data-theme-pref', pref);
  el.dispatchEvent(new Event(APPEARANCE_EVENT));
}

/** Persist a finish and apply it live. Browser-only. */
export function applyFinish(finish: Finish): void {
  if (typeof document === 'undefined') return;
  persist(FINISH_COOKIE, finish);
  const el = document.documentElement;
  el.setAttribute('data-finish', finish);
  el.dispatchEvent(new Event(APPEARANCE_EVENT));
}

/** Inline IIFE run in <head> before paint. Mirrors the runtime logic so a
 *  `system` preference resolves to the right side, and the finish is applied,
 *  with no flash. */
export const THEME_SCRIPT = `(function(){var e=document.documentElement;try{var g=function(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''};var p=g('${THEME_COOKIE}');if(${JSON.stringify(THEME_PREFS)}.indexOf(p)<0)p='system';var f=g('${FINISH_COOKIE}');if(${JSON.stringify(FINISHES)}.indexOf(f)<0)f='${DEFAULT_FINISH}';e.setAttribute('data-theme',p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p);e.setAttribute('data-theme-pref',p);e.setAttribute('data-finish',f);}catch(_){e.setAttribute('data-theme','light');e.setAttribute('data-finish','${DEFAULT_FINISH}');}})();`;
