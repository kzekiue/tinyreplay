'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { SearchIcon, SunIcon, MoonIcon, AutoIcon, SettingsIcon } from './icons';
import { Mark } from './instrument/Mark';
import { SHORTCUTS } from './player/controls';
import { applyTheme } from '@/lib/theme';
import { formatAge, formatEntryUrl } from '@/lib/format';
import type { ProjectStat } from '@/lib/queries';

interface SessionHit {
  id: string;
  url: string;
  started_at: number;
  error_count: number;
}

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  run: () => void;
}

const GLOBAL_KEYS = [
  { keys: '⌘ k', label: 'find anything' },
  { keys: '/', label: 'find a recording' },
  { keys: '?', label: 'this list' },
];

const TYPEAHEAD_MS = 150;

/** Find: commands and recordings in one list. Owns the faceplate key and a native
 *  <dialog> (top layer, focus-trapped, escape and backdrop close, focus restored
 *  to the key on close). */
export function CommandPalette({ projects }: { projects: ProjectStat[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'commands' | 'help'>('commands');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<SessionHit[]>([]);
  const [active, setActive] = useState(0);
  const listId = useId();

  const close = useCallback(() => dialogRef.current?.close(), []);

  const openPalette = useCallback((v: 'commands' | 'help') => {
    setView(v);
    setQ('');
    setHits([]);
    setActive(0);
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    setOpen(true);
  }, []);

  // Global hotkeys: ⌘/Ctrl-K anywhere; ? when not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette('commands');
        return;
      }
      if (e.key !== '?' || e.metaKey || e.ctrlKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable)) return;
      e.preventDefault();
      openPalette('help');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openPalette]);

  useEffect(() => {
    if (open && view === 'commands') inputRef.current?.focus();
  }, [open, view]);

  // Recording typeahead, debounced and abortable.
  useEffect(() => {
    if (!open || view !== 'commands' || !q.trim()) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/sessions?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal, cache: 'no-store' });
        if (r.ok) setHits((await r.json()).sessions ?? []);
      } catch {
        /* aborted */
      }
    }, TYPEAHEAD_MS);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [q, open, view]);

  const commands: Command[] = useMemo(() => {
    const named = projects.filter((p) => p.id);
    const scopes: Command[] = named.length < 2 ? [] : named.map((p) => ({
      id: `project-${p.id}`,
      label: `project ${p.id}`,
      run: () => router.push(`/?q=project:${encodeURIComponent(p.id)}`),
    }));
    return [
      { id: 'all', label: 'all recordings', run: () => router.push('/') },
      { id: 'errors', label: 'recordings with errors', icon: <Mark shape="circle" tone="red" />, run: () => router.push('/?q=has%3Aerror') },
      ...scopes,
      { id: 'light', label: 'light', icon: <SunIcon />, run: () => applyTheme('light') },
      { id: 'dark', label: 'dark', icon: <MoonIcon />, run: () => applyTheme('dark') },
      { id: 'auto', label: 'auto light and dark', icon: <AutoIcon />, run: () => applyTheme('system') },
      { id: 'settings', label: 'settings', icon: <SettingsIcon />, run: () => router.push('/settings') },
      { id: 'help', label: 'keyboard', hint: '?', run: () => setView('help') },
    ];
  }, [router, projects]);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [
      ...commands.filter((c) => c.label.toLowerCase().includes(s)).map((c) => ({ kind: 'cmd' as const, c })),
      ...hits.map((h) => ({ kind: 'session' as const, h })),
    ];
  }, [commands, hits, q]);

  useEffect(() => setActive(0), [q, hits.length]);

  const activate = (i: number) => {
    const it = items[i];
    if (!it) return;
    if (it.kind === 'cmd') {
      if (it.c.id !== 'help') close();
      it.c.run();
    } else {
      close();
      router.push(`/sessions/${it.h.id}`);
    }
  };

  const move = (to: number) => {
    const i = Math.max(0, Math.min(items.length - 1, to));
    setActive(i);
    document.getElementById(`${listId}-${i}`)?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyNav = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') move(active + 1);
    else if (e.key === 'ArrowUp') move(active - 1);
    else if (e.key === 'Enter') activate(active);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <button type="button" className="key find-key" onClick={() => openPalette('commands')} aria-label="find" aria-keyshortcuts="Meta+K Control+K">
        <SearchIcon />
        <span>find</span>
        <kbd>⌘k</kbd>
      </button>

      <dialog
        ref={dialogRef}
        className="palette"
        aria-label={view === 'help' ? 'keyboard' : 'find'}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
      >
        {view === 'commands' ? (
          <div className="palette-body">
            <div className="slot">
              <SearchIcon />
              <input
                ref={inputRef}
                placeholder="find a recording, or a setting"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyNav}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
                aria-label="find"
                autoComplete="off"
              />
              <kbd>esc</kbd>
            </div>
            <ul className="plate" id={listId} role="listbox" aria-label="results">
              {items.length === 0 ? <li className="palette-empty">nothing by that name.</li> : null}
              {items.map((it, i) => {
                const url = it.kind === 'session' ? formatEntryUrl(it.h.url) : null;
                return (
                  <li
                    key={it.kind === 'cmd' ? it.c.id : it.h.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => activate(i)}
                  >
                    {it.kind === 'cmd' ? (
                      <>
                        <span className="palette-icon">{it.c.icon}</span>
                        <span className="truncate">{it.c.label}</span>
                        {it.c.hint ? <kbd>{it.c.hint}</kbd> : null}
                      </>
                    ) : (
                      <>
                        <span className="palette-icon">{it.h.error_count > 0 ? <Mark shape="circle" tone="red" /> : null}</span>
                        <span className="truncate">{url?.path} <small>{url?.host}</small></span>
                        <small>{formatAge(it.h.started_at)}</small>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="palette-body">
            <div className="plate palette-keys">
              {[{ title: 'anywhere', keys: GLOBAL_KEYS }, { title: 'with a recording loaded', keys: SHORTCUTS }].map((g) => (
                <section key={g.title}>
                  <h2>{g.title}</h2>
                  <dl>
                    {g.keys.map((s) => (
                      <div key={s.label}>
                        <dt><kbd>{s.keys}</kbd></dt>
                        <dd>{s.label}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
            <button type="button" className="key" onClick={close}>close</button>
          </div>
        )}
      </dialog>
    </>
  );
}
