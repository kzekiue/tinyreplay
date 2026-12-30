'use client';

import Link from 'next/link';
import type { ReactNode, RefObject } from 'react';
import { ArrowLeftIcon } from '@/components/icons';
import { formatEntryUrl } from '@/lib/format';
import type { PlayerStatus } from './use-replayer';

const FAULT_TITLE: Partial<Record<PlayerStatus, string>> = {
  empty: 'nothing to replay',
  unsupported: 'this recording cannot be rebuilt',
  error: 'the replay engine did not load',
};

/** The glass the recording plays behind. rrweb scales its own iframe; this frames
 *  it and prints where the person is, and on what. */
export function Stage({
  mountRef, status, errorMsg, currentUrl, facts, backHref, onRetry, actions,
}: {
  mountRef: RefObject<HTMLDivElement | null>;
  status: PlayerStatus;
  errorMsg: string;
  currentUrl: string;
  facts: string[];
  backHref: string;
  onRetry: () => void;
  actions?: ReactNode;
}) {
  const { host, path } = formatEntryUrl(currentUrl);
  const fault = FAULT_TITLE[status];
  return (
    <section className="glass stage" aria-label="replay">
      <header className="stage-head">
        <Link href={backHref} className="stage-back" aria-label="back to recordings">
          <ArrowLeftIcon />
        </Link>
        <span className="stage-url" title={currentUrl}>
          <strong>{path}</strong>
          <span>{host}</span>
        </span>
        <span className="stage-facts">{facts.map((f) => <span key={f}>{f}</span>)}</span>
        {actions}
      </header>

      <div className="stage-view">
        <div ref={mountRef} className={`stage-mount${status === 'ready' ? ' is-ready' : ''}`} />

        {status === 'loading' ? (
          <div className="stage-message" role="status">
            <span className="threading" aria-hidden="true" />
            <p>threading the tape</p>
          </div>
        ) : null}

        {fault ? (
          <div className="stage-message" role="alert">
            <h2>{fault}</h2>
            <p>{status === 'empty' ? 'the session ended before enough was captured to rebuild the page.' : errorMsg}</p>
            {status === 'error' ? (
              <button type="button" className="glass-key" onClick={onRetry}>try again</button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
