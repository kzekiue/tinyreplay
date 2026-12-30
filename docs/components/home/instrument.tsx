'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { Reel } from './reel';
import { LANES, MARKS, TOTAL_MS, sceneAt } from './story';

const clamp = (t: number) => Math.max(0, Math.min(TOTAL_MS, t));
const pct = (t: number) => `${(t / TOTAL_MS) * 100}%`;
const clock = (t: number) => `0:${String(Math.floor(t / 1000)).padStart(2, '0')}.${Math.floor((t % 1000) / 100)}`;

/** The dashboard in miniature, playing one recording. Same reel, same tape, same
 *  marks. It starts when it scrolls into view and stops when it leaves; with
 *  reduced motion it waits to be asked. */
export function Instrument() {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const resume = useRef(false);
  const touched = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
      else if (!still && !touched.current) setPlaying(true);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const dt = now - last;
      last = now;
      setTime((t) => (t + dt >= TOTAL_MS ? 0 : t + dt));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const toggle = () => { touched.current = true; setPlaying((p) => !p); };

  const grab = () => {
    touched.current = true;
    resume.current = playing;
    setPlaying(false);
  };
  const release = () => {
    if (resume.current) setPlaying(true);
    resume.current = false;
  };

  const seek = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    touched.current = true;
    setTime(clamp(((e.clientX - r.left) / r.width) * TOTAL_MS));
  };
  const nudge = (e: React.KeyboardEvent) => {
    const by: Record<string, number> = { ArrowLeft: -1000, ArrowDown: -1000, ArrowRight: 1000, ArrowUp: 1000, Home: -TOTAL_MS, End: TOTAL_MS };
    if (!(e.key in by)) return;
    e.preventDefault();
    touched.current = true;
    setTime((t) => clamp(t + by[e.key]));
  };

  const s = sceneAt(time);

  return (
    <section className="instrument" ref={root} aria-label="a working example">
      <div className="well" aria-hidden="true">
      <div className="glass screen">
        <div className="screen-head"><span>{s.path}</span><span>shop.example</span></div>
        <div className="screen-view">
          <Page scene={s} />
          <svg className="pointer" data-pressed={s.pressed || undefined} style={{ left: `${s.x}%`, top: `${s.y}%` }} viewBox="0 0 24 24">
            <circle cx="3" cy="3" r="11" />
            <path d="M2 2v17l4.6-4.4 3 7 3.2-1.4-3-6.8H16z" />
          </svg>
        </div>
      </div>
      </div>

      <div className="well deck mini-deck">
        <div className="plate mini-reel">
          <Reel time={time} total={TOTAL_MS} onGrab={grab} onTurn={setTime} onRelease={release} />
        </div>

        <button type="button" className="key key-tall key-play" data-latched={playing || undefined} onClick={toggle} aria-label={playing ? 'pause' : 'play'}>
          <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M3 1.5 14 8 3 14.5z'} />
          </svg>
          <span>{playing ? 'pause' : 'play'}</span>
        </button>

        <div className="glass mini-tape">
          <div className="mini-tape-head">
            <span className="mini-clock">{clock(time)}</span>
            <span className="mini-note"><strong>{s.current.label}</strong> {s.current.detail}</span>
          </div>
          <div className="mini-names" aria-hidden="true">{LANES.map((l) => <span key={l}>{l}</span>)}</div>
          <div
            className="mini-lanes"
            role="slider"
            tabIndex={0}
            aria-label="position on the tape"
            aria-valuemin={0}
            aria-valuemax={TOTAL_MS}
            aria-valuenow={Math.round(time)}
            aria-valuetext={`${clock(time)}, ${s.current.label}`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e); }}
            onPointerMove={(e) => { if (e.buttons === 1) seek(e); }}
            onKeyDown={nudge}
          >
            <div className="mini-played" style={{ width: pct(time) }} />
            <Marks />
            <div className="mini-now" style={{ left: pct(time) }} />
          </div>
        </div>
      </div>
    </section>
  );
}

const Marks = memo(function Marks() {
  return (
    <>
      {LANES.map((lane) => (
        <div key={lane} className="mini-lane">
          {MARKS.filter((m) => m.lane === lane).map((m, i) => (
            <i key={i} className={`m-${m.shape}${m.tone ? ` tone-${m.tone}` : ''}`} style={{ left: pct(m.t), width: m.span ? pct(m.span) : undefined }} />
          ))}
        </div>
      ))}
    </>
  );
});

function Page({ scene: s }: { scene: ReturnType<typeof sceneAt> }) {
  const help = s.path === '/help';
  return (
    <div className="shop">
      <div className="shop-head"><span>shop</span><span>help</span></div>
      <h3>{help ? 'how can we help?' : 'checkout'}</h3>
      {help ? (
        <div className="shop-help"><p>orders</p><p>payments</p><p>returns</p></div>
      ) : (
        <>
          <span className="shop-label" style={{ top: '35%' }}>email</span>
          <div className="shop-field" style={{ top: '36%' }}>{'*'.repeat(s.email)}</div>
          <span className="shop-label" style={{ top: '55%' }}>card number</span>
          <div className="shop-field" style={{ top: '56%' }}>{'*'.repeat(s.card)}</div>
          <div className="shop-button">{s.sending ? 'sending' : 'pay 48.00'}</div>
          <div className="shop-order">
            <p><span>desk lamp</span><span>42.00</span></p>
            <p><span>delivery</span><span>6.00</span></p>
            <p><span>total</span><span>48.00</span></p>
          </div>
        </>
      )}
    </div>
  );
}
