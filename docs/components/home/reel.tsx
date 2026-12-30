'use client';

import { useCallback, useEffect, useRef } from 'react';
import { sound } from '@/lib/sound';

const TAU = Math.PI * 2;

/** One turn is the whole recording: the hand leaves twelve o'clock at the start and
 *  is back there at the end, so it always shows how far through you are. The marks
 *  divide the turn, not the clock. Each is also a click. */
const TICKS = Array.from({ length: 50 }, (_, i) => i);

/** The reel is heavy. Let go while it is moving and it coasts, losing speed at
 *  this rate; below the floor the bearing catches it. Speeds are turns per ms. */
const COAST_MS = 320;
const COAST_FLOOR = 0.00006;
const FLICK_FLOOR = 0.0003;
/** A finger that rested this long before lifting meant to stop. */
const REST_MS = 70;

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The dashboard's own reel (apps/server/src/components/instrument/Reel.tsx).
 *
 *  The tape reel: shows time passing, and is the fine control for moving through
 *  it. Hold it to stop the tape, turn it to move, flick it to let it run on. The
 *  tape is the accessible slider for the same value, so this stays out of the tab
 *  order. */
export function Reel({
  time, total, disabled = false, onGrab, onTurn, onRelease,
}: {
  time: number;
  total: number;
  disabled?: boolean;
  onGrab?: () => void;
  onTurn?: (ms: number) => void;
  onRelease?: () => void;
}) {
  const discRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useRef(0); // turns currently drawn
  const target = useRef(0); // turns the playhead stands at
  const raf = useRef<number | null>(null);
  const coast = useRef<number | null>(null);
  const drag = useRef<{ angle: number; ms: number; speed: number; at: number } | null>(null);
  const timeRef = useRef(time);
  timeRef.current = time;

  const draw = useCallback(() => {
    raf.current = null;
    const gap = target.current - shown.current;
    // Held or running, the reel is locked to the tape. After a jump it swings in.
    if (Math.abs(gap) < 0.012 || drag.current || reducedMotion()) shown.current = target.current;
    else shown.current += gap * 0.16;
    discRef.current?.style.setProperty('--turn', `${shown.current * 360}deg`);
    if (shown.current !== target.current) raf.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    target.current = total > 0 ? time / total : 0;
    if (raf.current === null) raf.current = requestAnimationFrame(draw);
  }, [time, total, draw]);

  useEffect(() => () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    if (coast.current !== null) cancelAnimationFrame(coast.current);
  }, []);

  /** Move the tape, and click when it crosses a detent. */
  const turnTo = useCallback((from: number, to: number) => {
    const ms = Math.max(0, Math.min(total, to));
    const tickMs = total / TICKS.length;
    if (Math.floor(from / tickMs) !== Math.floor(ms / tickMs)) sound('tick');
    onTurn?.(ms);
    return ms;
  }, [onTurn, total]);

  const angleAt = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { angle: angleAt(e), ms: timeRef.current, speed: 0, at: performance.now() };
    rootRef.current?.setAttribute('data-held', '');
    if (coast.current !== null) {
      // Caught while coasting: it was already grabbed, so don't ask again.
      cancelAnimationFrame(coast.current);
      coast.current = null;
    } else onGrab?.();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const angle = angleAt(e);
    let delta = angle - d.angle;
    if (delta > Math.PI) delta -= TAU;
    if (delta < -Math.PI) delta += TAU;
    const now = performance.now();
    const by = delta / TAU;
    d.speed = d.speed * 0.6 + (by / Math.max(1, now - d.at)) * 0.4;
    d.at = now;
    d.angle = angle;
    d.ms = turnTo(d.ms, d.ms + by * total);
  };

  const release = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    rootRef.current?.removeAttribute('data-held');
    const rested = performance.now() - d.at > REST_MS;
    if (rested || Math.abs(d.speed) < FLICK_FLOOR || reducedMotion()) {
      onRelease?.();
      return;
    }
    let { ms, speed } = d;
    let last = performance.now();
    const run = (now: number) => {
      const dt = now - last;
      last = now;
      speed *= Math.exp(-dt / COAST_MS);
      const next = turnTo(ms, ms + speed * dt * total);
      const stopped = Math.abs(speed) < COAST_FLOOR || next === 0 || next === total;
      ms = next;
      if (stopped) {
        coast.current = null;
        onRelease?.();
      } else coast.current = requestAnimationFrame(run);
    };
    coast.current = requestAnimationFrame(run);
  };

  // Scrolling over the reel turns it. Bound by hand: React's wheel listener is
  // passive, and the page must not scroll underneath.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || disabled) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const by = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      turnTo(timeRef.current, timeRef.current + by * 8);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [disabled, turnTo]);

  return (
    <div
      ref={rootRef}
      className="reel"
      data-disabled={disabled || undefined}
      aria-hidden="true"
      title={disabled ? undefined : 'turn to scrub. one turn is the whole recording'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <svg className="reel-scale" viewBox="-100 -100 200 200">
        {TICKS.map((i) => (
          <line
            key={i}
            y1={-99}
            y2={i % 5 === 0 ? -92.5 : -96}
            transform={`rotate(${i * 7.2})`}
          />
        ))}
      </svg>
      <div className="reel-disc" ref={discRef}>
        <i className="reel-hub" />
        <div className="reel-turn">
          <i className="reel-line" />
          <i className="reel-dimple" />
        </div>
      </div>
    </div>
  );
}
