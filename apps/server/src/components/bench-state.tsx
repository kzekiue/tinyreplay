'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ActivitySlot } from '@/lib/queries';
import { FirstRun } from './first-run';
import { Hours } from './hours';
import { Deck } from './player/Deck';

export type BenchKind = 'first-run' | 'idle' | 'no-results';

const NOTE: Record<BenchKind, string> = {
  'first-run': 'waiting for the first recording',
  'no-results': 'no tape',
  idle: 'no tape',
};

/** Nothing loaded. The stage shows when people were here, and the deck stays where it
 *  always is; its play key starts the newest recording on the shelf. */
export function BenchState({ kind, latestId, slots }: { kind: BenchKind; latestId?: string; slots: ActivitySlot[] }) {
  const router = useRouter();
  const playLatest = latestId ? () => router.push(`/sessions/${latestId}?play=1`) : undefined;
  return (
    <div className="player player-idle">
      <section className="glass stage" aria-label="replay">
        {kind === 'first-run' ? <FirstRun /> : null}
        {kind === 'no-results' ? (
          <div className="stage-message">
            <h2>no recording matches</h2>
            <p>loosen the filter, or put everything back on the shelf.</p>
            <Link href="/" className="glass-key">clear filters</Link>
          </div>
        ) : null}
        {kind === 'idle' ? <Idle slots={slots} /> : null}
      </section>
      <Deck loaded={false} note={NOTE[kind]} playLabel={latestId ? 'newest' : undefined} onToggle={playLatest} />
    </div>
  );
}

function Idle({ slots }: { slots: ActivitySlot[] }) {
  return (
    <div className="idle">
      <div>
        <h1>choose a recording</h1>
        <p>pick one from the shelf, or press play for the newest. a row here is a day, a dot is an hour.</p>
      </div>
      <Hours slots={slots} />
    </div>
  );
}
