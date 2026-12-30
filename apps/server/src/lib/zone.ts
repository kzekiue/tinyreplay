/** Days belong to the reader, not the server. The browser leaves its time zone in
 *  a cookie, and "after 1 june" then means midnight where the reader is. */
export const ZONE_COOKIE = 'tr_zone';
export const DEFAULT_ZONE = 'UTC';

/** Runs in <head>, so the zone is known before the first filter is pressed. */
export const ZONE_SCRIPT = `try{document.cookie='${ZONE_COOKIE}='+Intl.DateTimeFormat().resolvedOptions().timeZone+';path=/;max-age=31536000;samesite=lax'}catch(_){}`;

const DAY_MS = 86_400_000;

/** The zone if the runtime knows it, otherwise UTC. Cookies are user input. */
export function knownZone(name: string | undefined): string {
  if (!name) return DEFAULT_ZONE;
  try {
    return new Intl.DateTimeFormat('en', { timeZone: name }).resolvedOptions().timeZone;
  } catch {
    return DEFAULT_ZONE;
  }
}

/** How far the wall clock in `zone` is ahead of UTC at the instant `t`, in ms. */
function offsetAt(t: number, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(t);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - t;
}

/** The instant a named day (YYYY-MM-DD) starts in `zone`, `plus` days later. NaN
 *  if the day is not a date. The second look is for days the clocks change. */
export function dayStart(day: string, zone: string, plus = 0): number {
  const wall = Date.parse(day) + plus * DAY_MS;
  if (Number.isNaN(wall)) return Number.NaN;
  const guess = wall - offsetAt(wall, zone);
  return wall - offsetAt(guess, zone);
}
