'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AutoIcon, SunIcon, MoonIcon, SettingsIcon } from './icons';
import { Mark } from './instrument/Mark';
import { formatBytes } from '@/lib/format';
import { APPEARANCE_EVENT, THEME_PREFS, isThemePref, applyTheme, resolveTheme, type ThemePref } from '@/lib/theme';

type StoreState = 'unknown' | 'ok' | 'degraded' | 'failing' | 'offline';

interface Health {
  status: StoreState;
  sizeBytes?: number;
  freeBytes?: number | null;
  sessions?: number;
}

const POLL_MS = 30_000;

/** The last answer, kept across page changes so the strip never blinks empty. */
let lastHealth: Health = { status: 'unknown' };

const FAULT: Partial<Record<StoreState, { text: string; shape: 'triangle' | 'circle'; tone: 'yellow' | 'red' }>> = {
  degraded: { text: 'disk is nearly full. new recordings may be lost.', shape: 'triangle', tone: 'yellow' },
  failing: { text: 'storage is failing. new recordings may not be saved.', shape: 'circle', tone: 'red' },
  offline: { text: 'the server is not answering.', shape: 'circle', tone: 'red' },
};

/** The strip of glass in the faceplate: what the store holds, or what is wrong
 *  with it. Polls /api/health. No answer means offline, a 500 means failing,
 *  otherwise it is the server's own verdict. */
export function StoreStatus() {
  const [h, setHealth] = useState<Health>(lastHealth);

  useEffect(() => {
    let alive = true;
    const ping = async () => {
      let next: Health;
      try {
        const r = await fetch('/api/health', { cache: 'no-store' });
        next = r.ok ? { status: 'ok', ...(await r.json()) } : { status: 'failing' };
      } catch {
        next = { status: 'offline' };
      }
      lastHealth = next;
      if (alive) setHealth(next);
    };
    ping();
    const id = setInterval(ping, POLL_MS);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const fault = FAULT[h.status];
  if (fault) {
    return (
      <div className="store is-fault" role="alert">
        <Mark shape={fault.shape} tone={fault.tone} />
        <span>{fault.text}{h.freeBytes != null ? ` ${formatBytes(h.freeBytes)} free.` : ''}</span>
        {h.status === 'offline' ? null : <Link href="/settings">manage storage</Link>}
      </div>
    );
  }
  return (
    <div className="store">
      {h.sessions === undefined ? null : (
        <>
          <span><strong>{h.sessions.toLocaleString()}</strong> {h.sessions === 1 ? 'recording' : 'recordings'}</span>
          <span><strong>{formatBytes(h.sizeBytes ?? 0)}</strong> stored</span>
          {h.freeBytes != null ? <span><strong>{formatBytes(h.freeBytes)}</strong> free</span> : null}
        </>
      )}
    </div>
  );
}

export function SettingsKey() {
  const on = usePathname().startsWith('/settings');
  return (
    <Link href="/settings" className="key" aria-label="settings" title="settings" aria-current={on ? 'page' : undefined}>
      <SettingsIcon />
    </Link>
  );
}

const THEME_META: Record<ThemePref, { label: string; Icon: typeof AutoIcon }> = {
  system: { label: 'auto', Icon: AutoIcon },
  light: { label: 'light', Icon: SunIcon },
  dark: { label: 'dark', Icon: MoonIcon },
};

function useThemePref(): ThemePref | null {
  const [pref, setPref] = useState<ThemePref | null>(null);

  // Read back what the pre-paint script resolved, and follow changes made from
  // any other control.
  useEffect(() => {
    const el = document.documentElement;
    const read = () => {
      const attr = el.getAttribute('data-theme-pref');
      if (isThemePref(attr)) setPref(attr);
    };
    read();
    el.addEventListener(APPEARANCE_EVENT, read);
    return () => el.removeEventListener(APPEARANCE_EVENT, read);
  }, []);

  // While following the OS, react to OS changes live.
  useEffect(() => {
    if (pref !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const follow = () => document.documentElement.setAttribute('data-theme', resolveTheme('system'));
    mq.addEventListener('change', follow);
    return () => mq.removeEventListener('change', follow);
  }, [pref]);

  return pref;
}

/** One key that steps through the three lightings. Settings has them side by side. */
export function LightKey() {
  const pref = useThemePref() ?? 'system';
  const { label, Icon } = THEME_META[pref];
  const next = THEME_PREFS[(THEME_PREFS.indexOf(pref) + 1) % THEME_PREFS.length];
  return (
    <button type="button" className="key" aria-label={`lighting, now ${label}`} title={`lighting: ${label}`} onClick={() => applyTheme(next)}>
      <Icon />
    </button>
  );
}

/** Three interlocked keys: pressing one releases the others. */
export function ThemeKeys() {
  const pref = useThemePref();
  return (
    <div className="key-row theme-keys" role="group" aria-label="lighting">
      {THEME_PREFS.map((p) => {
        const { label, Icon } = THEME_META[p];
        return (
          <button key={p} type="button" className="key" aria-pressed={pref === p} onClick={() => applyTheme(p)}>
            <Icon />
            {label}
          </button>
        );
      })}
    </div>
  );
}
