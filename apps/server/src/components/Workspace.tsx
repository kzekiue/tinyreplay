import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { searchSessions, countSearchSessions, countSessions, listActivity, listProjectStats } from '@/lib/queries';
import { ZONE_COOKIE, knownZone } from '@/lib/zone';
import { AppHeader } from './app-header';
import { SessionBrowser } from './SessionBrowser';
import { BenchState, type BenchKind } from './bench-state';

export const PAGE_SIZE = 50;
/** One day more than the display shows, so no time zone loses its first row. */
const ACTIVITY_MS = 15 * 86_400_000;

/** The whole instrument: faceplate on top, shelf on the left, and either a loaded
 *  recording (`children`) or an idle stage and deck. */
export async function Workspace({
  q = '',
  page = 1,
  selectedId,
  children,
}: {
  q?: string;
  page?: number;
  selectedId?: string;
  children?: ReactNode;
}) {
  const query = q.trim();
  const current = Math.max(1, page);

  const zone = knownZone((await cookies()).get(ZONE_COOKIE)?.value);
  const total = countSearchSessions(query, zone);
  const sessions = searchSessions(query, PAGE_SIZE, (current - 1) * PAGE_SIZE, zone);

  let bench: BenchKind = 'idle';
  if (countSessions() === 0) bench = 'first-run';
  else if (total === 0) bench = 'no-results';

  const slots = bench === 'idle' && !children ? listActivity(Date.now() - ACTIVITY_MS) : [];

  return (
    <div className="chassis" data-view={selectedId ? 'player' : bench}>
      <div className="bed">
        <AppHeader />
        <SessionBrowser
          sessions={sessions}
          selectedId={selectedId}
          total={total}
          query={query}
          page={current}
          pageSize={PAGE_SIZE}
          projects={listProjectStats()}
        />
        <main>{children ?? <BenchState kind={bench} latestId={sessions[0]?.id} slots={slots} />}</main>
      </div>
    </div>
  );
}
