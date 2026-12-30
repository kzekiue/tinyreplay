'use client';

// rrweb's replayer stylesheet: positions .replayer-wrapper and draws the recorded
// mouse cursor. Without it the reconstructed iframe sits unanchored.
import 'rrweb/dist/style.css';

import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useIsMobile } from '@/hooks/use-mobile';
import { PanelIcon, CloseIcon } from '@/components/icons';
import type { SessionRow } from '@/lib/queries';
import { parseReplay } from '@/lib/replay-events';
import { adjacentSignal } from '@/lib/tape';
import { useReplayer } from './use-replayer';
import { stepSpeed } from './controls';
import { useShortcuts } from './shortcuts';
import { Stage } from './Stage';
import { Deck } from './Deck';
import { SidePanel } from './SidePanel';
import { SharePopover } from './share-popover';

const PANEL_MIN_W = 300;
const PANEL_MAX_W = 640;
const PANEL_DEFAULT_W = 340;
const PANEL_STEP = 24;

const clampPanelWidth = (width: number) => Math.max(PANEL_MIN_W, Math.min(PANEL_MAX_W, width));

/** A loaded recording: stage, log and deck. The log docks beside the stage, or
 *  slides in as a sheet on small screens and in full view. */
export function PlayerShell({
  events, session, facts, backHref,
}: {
  events: unknown[];
  session: SessionRow;
  facts: string[];
  backHref: string;
}) {
  // parseReplay sorts by timestamp and drops malformed entries; rrweb MUST be fed
  // THIS sanitized stream (not the raw prop), or its playback baseline drifts from
  // our timeline and a stray bad event throws mid-replay.
  const { meta, entries, events: replayEvents } = useMemo(() => parseReplay(events), [events]);
  const mountRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const [theater, setTheater] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [panelW, setPanelW] = useState(PANEL_DEFAULT_W);

  const r = useReplayer(replayEvents, meta, mountRef);
  const ready = r.status === 'ready';

  // Pointer-drag to resize the log. The panel is on the right, so dragging the
  // seam left widens it.
  const startResize = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = panelW;
      const onMove = (ev: PointerEvent) => setPanelW(clampPanelWidth(startW + (startX - ev.clientX)));
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        document.documentElement.removeAttribute('data-resizing');
      };
      // The replay iframe would swallow pointer moves; the attribute disables it.
      document.documentElement.setAttribute('data-resizing', '');
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [panelW],
  );

  const onResizeKey = useCallback((e: React.KeyboardEvent) => {
    const next: Record<string, (w: number) => number> = {
      ArrowLeft: (w) => w + PANEL_STEP,
      ArrowRight: (w) => w - PANEL_STEP,
      Home: () => PANEL_MIN_W,
      End: () => PANEL_MAX_W,
    };
    const step = next[e.key];
    if (!step) return;
    e.preventDefault();
    setPanelW((w) => clampPanelWidth(step(w)));
  }, []);

  // active entry = last entry at or before the playhead
  const activeIndex = useMemo(() => {
    let idx = -1;
    for (let i = 0; i < entries.length; i++) { if (entries[i].t <= r.time) idx = i; else break; }
    return idx;
  }, [entries, r.time]);

  // current URL follows the latest route entry before the playhead
  const currentUrl = useMemo(() => {
    let url = meta.entryUrl;
    for (const e of entries) { if (e.t <= r.time && e.kind === 'route') url = e.url; else if (e.t > r.time) break; }
    return url;
  }, [entries, r.time, meta.entryUrl]);

  // The latest player, for callbacks that must stay stable between frames.
  const playerRef = useRef(r);
  playerRef.current = r;

  const jump = useCallback((dir: 1 | -1) => {
    const p = playerRef.current;
    const t = adjacentSignal(entries, p.time, dir);
    if (t !== null) p.seek(t);
    else if (dir === -1) p.seek(0);
  }, [entries]);
  const nextMark = useCallback(() => jump(1), [jump]);
  const prevMark = useCallback(() => jump(-1), [jump]);

  // Holding the reel stops the tape under the finger; letting go carries on.
  const resumeRef = useRef(false);
  const grabReel = useCallback(() => {
    resumeRef.current = playerRef.current.playing;
    if (resumeRef.current) playerRef.current.pause();
  }, []);
  const releaseReel = useCallback(() => {
    if (resumeRef.current) playerRef.current.play();
    resumeRef.current = false;
  }, []);

  const handlers = {
    toggle: r.toggle,
    skipForward: r.skipForward,
    skipBack: r.skipBack,
    nextMark,
    prevMark,
    speedUp: () => r.setSpeed(stepSpeed(r.speed, 1)),
    speedDown: () => r.setSpeed(stepSpeed(r.speed, -1)),
    toggleTheater: () => setTheater((v) => !v),
    exitTheater: () => setTheater(false),
  };
  useShortcuts(handlers, ready);

  // A shared link can carry ?t=<ms>, and the idle play key adds ?play=1. Both
  // apply once, when the tape is first ready.
  const searchParams = useSearchParams();
  const cuedRef = useRef(false);
  useEffect(() => {
    if (!ready || cuedRef.current) return;
    cuedRef.current = true;
    const t = Number(searchParams.get('t'));
    const from = Number.isFinite(t) && t > 0 ? t : 0;
    if (searchParams.get('play') === '1') r.play(from);
    else if (from > 0) r.seek(from);
  }, [ready, searchParams, r]);

  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const overlay = isMobile || theater;
  const log = <SidePanel entries={entries} activeIndex={activeIndex} onSeek={r.seek} session={session} />;

  // ONE tree for every layout. The stage is always the first child, so React keeps
  // the rrweb mount node's DOM identity when full view or mobile toggles and the
  // player never tears down. Layout is driven entirely by CSS.
  return (
    <div
      className="player"
      data-theater={theater || undefined}
      style={{ '--log-w': `${panelW}px` } as React.CSSProperties}
    >
      <Stage
        mountRef={mountRef}
        status={r.status}
        errorMsg={r.errorMsg}
        currentUrl={currentUrl}
        facts={facts}
        backHref={backHref}
        onRetry={r.reload}
        actions={overlay ? (
          <button type="button" className="glass-key" onClick={() => setSheetOpen(true)}>
            <PanelIcon /> log
          </button>
        ) : null}
      />
      <Deck
        loaded={ready}
        playing={r.playing}
        time={r.time}
        total={r.total}
        speed={r.speed}
        entries={entries}
        current={entries[activeIndex]}
        theater={theater}
        onToggle={ready ? r.toggle : undefined}
        onSkipBack={r.skipBack}
        onSkipForward={r.skipForward}
        onPrevMark={ready ? prevMark : undefined}
        onNextMark={ready ? nextMark : undefined}
        onSeek={r.seek}
        onGrab={grabReel}
        onRelease={releaseReel}
        onSpeed={r.setSpeed}
        onTheater={handlers.toggleTheater}
        share={<SharePopover sessionId={session.id} time={r.time} events={events} />}
      />
      {overlay ? null : (
        <aside className="player-log" aria-label="session log">
          <div
            onPointerDown={startResize}
            role="separator"
            aria-orientation="vertical"
            aria-label="resize the log"
            aria-valuemin={PANEL_MIN_W}
            aria-valuemax={PANEL_MAX_W}
            aria-valuenow={panelW}
            tabIndex={0}
            className="resizer"
            onKeyDown={onResizeKey}
          />
          {log}
        </aside>
      )}
      {overlay && sheetOpen ? <Sheet onClose={closeSheet}>{log}</Sheet> : null}
    </div>
  );
}

/** The log as a sheet. A modal <dialog>: the browser traps focus, closes it on
 *  escape and puts focus back on the key that opened it. */
function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label="session log"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
    >
      <div className="sheet-body">
        <button type="button" className="key sheet-close" onClick={() => ref.current?.close()}>
          <CloseIcon /> close
        </button>
        {children}
      </div>
    </dialog>
  );
}
