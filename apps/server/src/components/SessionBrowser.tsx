'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import type { SessionRow, ProjectStat } from '@/lib/queries';
import { deleteSessionsAction } from '@/app/actions';
import { formatAge, formatDateTime, formatDuration, formatCount, formatEntryUrl } from '@/lib/format';
import { readToken, setToken } from '@/lib/filter-token';
import {
  SearchIcon, CloseIcon, DesktopIcon, PhoneIcon, TabletIcon, ArrowLeftIcon, ArrowRightIcon, deviceIcon,
} from './icons';
import { DateRangeControl } from './DateRangeControl';
import { ProjectKey } from './project-key';
import { Mark } from './instrument/Mark';

const DEVICES = [
  { value: 'desktop', Icon: DesktopIcon },
  { value: 'tablet', Icon: TabletIcon },
  { value: 'mobile', Icon: PhoneIcon },
];

interface Props {
  sessions: SessionRow[];
  selectedId?: string;
  total: number;
  query: string;
  page: number;
  pageSize: number;
  projects: ProjectStat[];
}

const plural = (n: number, one: string) => `${n.toLocaleString()} ${one}${n === 1 ? '' : 's'}`;

/** The shelf: search and filter keys over a list of recordings. Choosing one is
 *  RSC navigation. Filter state lives in the `?q=` string as `field:value` tokens
 *  (parsed server-side by buildFilter), so the search field and the keys can never
 *  disagree. */
export function SessionBrowser({ sessions, selectedId, total, query, page, pageSize, projects }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [value, setValue] = useState(query);
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [armed, setArmed] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // The filter can change from outside (palette, clear link, back button).
  useEffect(() => setValue(query), [query]);

  // Ages read the clock, so they can't match between server render and hydration.
  // Stay null until mounted, then tick every 30s to keep them honest.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Opening a recording is a page change; bring its label back into view after it.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector('[data-loaded]')?.scrollIntoView({ block: 'nearest' });
  }, []);

  useEffect(() => {
    if (selected.size === 0) setArmed(false);
  }, [selected]);

  // Press "/" anywhere to jump to search (unless already typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Stay on the current path so an open recording keeps playing while the shelf
  // re-filters beside it.
  const apply = (q: string) => {
    setValue(q);
    startTransition(() => router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname));
  };

  const setFilter = (k: string, v: string) => apply(setToken(value, k, v));

  // A relative range and explicit dates are mutually exclusive.
  const setRange = (v: string) =>
    apply(setToken(setToken(setToken(value, 'last', v), 'after', ''), 'before', ''));
  const setDates = (after: string, before: string) =>
    apply(setToken(setToken(setToken(value, 'last', ''), 'after', after), 'before', before));

  const device = readToken(value, 'device');
  const errorsOnly = readToken(value, 'has') === 'error';

  const withParams = (path: string, p: number) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  };

  const toggle = (id: string) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const onDelete = () => {
    const ids = [...selected];
    startTransition(async () => {
      await deleteSessionsAction(ids);
      setSelected(new Set());
      // The recording on the stage may be one of those just removed.
      if (selectedId && ids.includes(selectedId)) router.push(withParams('/', page));
      else router.refresh();
    });
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const longest = Math.max(1, ...sessions.map((s) => s.duration_ms ?? 0));

  return (
    <aside className="well shelf" aria-label="recordings" data-pending={pending || undefined}>
      <p className="sr-only" role="status">{plural(total, 'recording')}{query ? ' match' : ''}</p>

      <div className="shelf-filters">
        <form className="slot" onSubmit={(e) => { e.preventDefault(); apply(value.trim()); }}>
          <SearchIcon />
          <input
            ref={searchRef}
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="find a page or id"
            title="also takes pages:>3, dur:<10s, events:>=100"
            aria-label="find a recording"
          />
          {value ? (
            <button type="button" aria-label="clear search" onClick={() => apply('')}><CloseIcon size={12} /></button>
          ) : <kbd>/</kbd>}
        </form>

        <div className="key-row shelf-keys">
          <DateRangeControl
            range={readToken(value, 'last')}
            after={readToken(value, 'after')}
            before={readToken(value, 'before')}
            onPreset={setRange}
            onDates={setDates}
          />
          {DEVICES.map(({ value: v, Icon }) => (
            <button
              key={v}
              type="button"
              className="key"
              aria-pressed={device === v}
              aria-label={`only ${v}`}
              title={`only ${v}`}
              onClick={() => setFilter('device', device === v ? '' : v)}
            >
              <Icon />
            </button>
          ))}
          <button
            type="button"
            className="key"
            aria-pressed={errorsOnly}
            aria-label="only with errors"
            title="only with errors"
            onClick={() => setFilter('has', errorsOnly ? '' : 'error')}
          >
            <Mark shape="circle" tone="red" size={12} />
          </button>
        </div>
        <ProjectKey projects={projects} active={readToken(value, 'project')} onPick={(id) => setFilter('project', id)} />
      </div>

      <div ref={listRef} className="plate shelf-list" data-selecting={selected.size > 0 || undefined}>
        {sessions.length === 0 ? (
          <p className="shelf-empty">{query ? 'nothing on the shelf matches.' : 'the shelf is empty.'}</p>
        ) : null}
        {sessions.map((s) => {
          const { host, path } = formatEntryUrl(s.url);
          const Device = deviceIcon(s.device_type);
          const on = selectedId === s.id;
          return (
            <div key={s.id} className="label" data-loaded={on || undefined} data-picked={selected.has(s.id) || undefined}>
              <span className="label-pick">
                <Device />
                <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggle(s.id)} aria-label={`select ${s.id.slice(0, 8)}`} />
              </span>
              <Link
                href={withParams(`/sessions/${s.id}`, page)}
                aria-current={on ? 'true' : undefined}
                // Already loaded: don't navigate, it would rebuild the replay.
                onClick={(e) => { if (on) e.preventDefault(); }}
              >
                <span className="label-path" title={s.url}>{path}</span>
                <span className="label-age" title={now === null ? undefined : formatDateTime(s.started_at)} suppressHydrationWarning>
                  {formatAge(s.started_at, now ?? undefined)}
                </span>
                <span className="label-host">{host || s.id.slice(0, 8)}</span>
                <span className="label-faults">
                  {s.error_count > 0 ? (
                    <span title={plural(s.error_count, 'error')}>
                      {formatCount(s.error_count)} <Mark shape="circle" tone="red" size={8} />
                      <span className="sr-only">{s.error_count === 1 ? 'error' : 'errors'}</span>
                    </span>
                  ) : null}
                </span>
                {/* Length of the line = length of the recording, against the longest here. */}
                <span className="label-length" title={`${plural(s.page_count, 'page')}, ${plural(s.event_count, 'event')}`}>
                  <i style={{ '--part': (s.duration_ms ?? 0) / longest } as React.CSSProperties} />
                  {formatDuration(s.duration_ms)}
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="plate shelf-foot">
        {selected.size > 0 ? (
          <>
            <span>{armed ? 'gone for good?' : `${selected.size} selected`}</span>
            {armed ? (
              <>
                <button type="button" className="text-key" disabled={pending} onClick={() => setArmed(false)}>keep</button>
                <button type="button" className="text-key is-danger" disabled={pending} onClick={onDelete}>
                  {pending ? 'erasing' : `erase ${selected.size}`}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="text-key" onClick={() => setSelected(new Set())}>clear</button>
                <button type="button" className="text-key" onClick={() => setArmed(true)}>erase</button>
              </>
            )}
          </>
        ) : (
          <>
            <span>{total === 0 ? 'none' : `${first} to ${first + sessions.length - 1} of ${total.toLocaleString()}`}</span>
            {totalPages > 1 ? (
              <>
                <PageLink href={withParams(pathname, page - 1)} label="previous page" off={page <= 1}><ArrowLeftIcon /></PageLink>
                <PageLink href={withParams(pathname, page + 1)} label="next page" off={page >= totalPages}><ArrowRightIcon /></PageLink>
              </>
            ) : null}
          </>
        )}
      </div>
    </aside>
  );
}

function PageLink({ href, label, off, children }: { href: string; label: string; off: boolean; children: React.ReactNode }) {
  if (off) return <span className="text-key" aria-disabled="true">{children}</span>;
  return <Link href={href} className="text-key" aria-label={label}>{children}</Link>;
}
