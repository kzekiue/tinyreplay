'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ShareIcon, CopyIcon, CheckIcon, ClockIcon, DownloadIcon } from '@/components/icons';
import { formatClock } from '@/lib/format';

/** Share key and its tray. A native popover renders in the top layer, so nothing
 *  can clip it. It is placed from the key on open: above, or below if there is no
 *  room. */
export function SharePopover({
  sessionId, time, events,
}: {
  sessionId: string;
  time: number;
  events: unknown[];
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<'link' | 'time' | 'failed' | null>(null);
  const popId = useId();

  useEffect(() => {
    const pop = popRef.current;
    const btn = btnRef.current;
    if (!pop || !btn) return;
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState !== 'open') return;
      const b = btn.getBoundingClientRect();
      const above = b.top - pop.offsetHeight - 6;
      pop.style.top = `${above > 8 ? above : b.bottom + 6}px`;
      pop.style.left = `${Math.max(8, Math.min(b.left, innerWidth - pop.offsetWidth - 8))}px`;
    };
    pop.addEventListener('toggle', onToggle);
    return () => pop.removeEventListener('toggle', onToggle);
  }, []);

  const link = () => `${location.origin}/sessions/${sessionId}`;

  const copy = async (key: 'link' | 'time', url: string) => {
    let result: 'link' | 'time' | 'failed' = key;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      result = 'failed';
    }
    setCopied(result);
    setTimeout(() => setCopied(null), 1500);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(events)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tinyreplay-${sessionId.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    popRef.current?.hidePopover();
  };

  return (
    <>
      <button ref={btnRef} type="button" className="key" popoverTarget={popId} aria-label="share">
        <ShareIcon />
        <span className="legend">share</span>
      </button>
      <div ref={popRef} id={popId} popover="auto" className="tray share">
        <button type="button" className="option" onClick={() => copy('link', link())}>
          {copied === 'link' ? <CheckIcon /> : <CopyIcon />}
          copy link
        </button>
        <button type="button" className="option" onClick={() => copy('time', `${link()}?t=${Math.floor(time)}`)}>
          {copied === 'time' ? <CheckIcon /> : <ClockIcon />}
          copy link at {formatClock(time)}
        </button>
        <button type="button" className="option" onClick={exportJson}>
          <DownloadIcon />
          export json
        </button>
        {copied === 'failed' ? <p className="tray-note" role="alert">the browser blocked the clipboard.</p> : null}
      </div>
    </>
  );
}
