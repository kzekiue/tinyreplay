'use client';

import { useCallback, useRef, useState } from 'react';
import type { ProjectStat } from '@/lib/queries';
import { useDismiss } from '@/hooks/use-dismiss';
import { Mark } from './instrument/Mark';

/** Chooses which project's recordings are on the shelf. Writes the same
 *  `project:` token as the search box. Absent when there is nothing to choose.
 *
 *  Unnamed (project_id = '') sessions cannot be expressed as a token because the
 *  value is empty, so they only show under "all projects". */
export function ProjectKey({
  projects, active, onPick,
}: {
  projects: ProjectStat[];
  active: string;
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));

  const named = projects.filter((p) => p.id);
  if (named.length < 2 && !active) return null;

  const options = [
    { id: '', label: 'all projects', count: projects.reduce((n, p) => n + p.count, 0), errors: 0 },
    ...named.map((p) => ({ id: p.id, label: p.id, count: p.count, errors: p.errors })),
  ];
  const current = options.find((o) => o.id === active);

  return (
    <div className="tray-host project" ref={ref}>
      <button
        type="button"
        className="key"
        data-latched={active !== '' || undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="truncate">{current?.label ?? active}</span>
        <span className="count">{(current?.count ?? 0).toLocaleString()}</span>
      </button>
      {open ? (
        <div className="tray" role="menu" aria-label="project">
          {options.map((o) => (
            <button
              key={o.id || 'all'}
              type="button"
              role="menuitemradio"
              aria-checked={o.id === active}
              className="option"
              onClick={() => { setOpen(false); onPick(o.id); }}
            >
              <span className="truncate">{o.label}</span>
              {o.errors > 0 ? <span title={`${o.errors} with errors`}><Mark shape="circle" tone="red" size={8} /></span> : null}
              <span className="count">{o.count.toLocaleString()}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
