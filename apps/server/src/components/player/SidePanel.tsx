'use client';

import { memo, useMemo, useState } from 'react';
import type { ReplayEntry } from '@/lib/replay-events';
import type { SessionRow } from '@/lib/queries';
import { formatCount } from '@/lib/format';
import { ActivityPanel, ConsolePanel, NetworkPanel, ErrorsPanel } from './panels';
import { MetadataPanel } from './MetadataPanel';

const TABS = ['all', 'console', 'network', 'errors', 'info'] as const;
type Tab = (typeof TABS)[number];

/** The log beside the stage. Memoized: the playhead updates parent state every
 *  frame, but this only re-renders when the active entry actually changes. */
export const SidePanel = memo(function SidePanel({
  entries, activeIndex, onSeek, session,
}: {
  entries: ReplayEntry[];
  activeIndex: number;
  onSeek: (t: number) => void;
  session: SessionRow;
}) {
  const [tab, setTab] = useState<Tab>('all');
  const counts = useMemo(() => {
    const of = (kind: ReplayEntry['kind']) => entries.filter((e) => e.kind === kind).length;
    return { all: entries.length, console: of('console'), network: of('network'), errors: of('error'), info: null };
  }, [entries]);
  const panel = { entries, activeIndex, onSeek };

  return (
    <div className="well log">
      <div className="key-row" role="tablist" aria-label="session log">
        {TABS.map((id) => {
          const n = counts[id];
          return (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls="log-panel" aria-selected={tab === id} className="key" onClick={() => setTab(id)}>
              {id}
              <span className={`count${id === 'errors' && n ? ' is-bad' : ''}`}>{n === null ? '' : formatCount(n)}</span>
            </button>
          );
        })}
      </div>

      <div className="plate log-panel" role="tabpanel" id="log-panel" aria-labelledby={`tab-${tab}`}>
        {tab === 'all' && <ActivityPanel {...panel} />}
        {tab === 'console' && <ConsolePanel {...panel} />}
        {tab === 'network' && <NetworkPanel {...panel} />}
        {tab === 'errors' && <ErrorsPanel {...panel} />}
        {tab === 'info' && <MetadataPanel session={session} />}
      </div>
    </div>
  );
});
