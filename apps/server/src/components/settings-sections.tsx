'use client';

import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ThemeKeys } from './faceplate-controls';
import { FinishKeys } from './finish-keys';
import { Readout } from './instrument/Readout';
import { splitBytes } from '@/lib/format';
import { setRetentionAction, reclaimSpaceAction, deleteAllSessionsAction } from '@/app/actions';

function Section({ title, children, note }: { title: string; note: ReactNode; children?: ReactNode }) {
  return (
    <section className="setting">
      <div className="setting-name">
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
      <div className="well setting-controls">{children}</div>
    </section>
  );
}

const PRESETS = [
  { d: 7, label: '7 days' },
  { d: 30, label: '30 days' },
  { d: 90, label: '90 days' },
  { d: 0, label: 'forever' },
];

export function RetentionSection({ initial }: { initial: number }) {
  const [days, setDays] = useState(initial);
  const [custom, setCustom] = useState('');
  const [pending, start] = useTransition();
  const apply = (d: number) => {
    setDays(d);
    start(() => setRetentionAction(d));
  };
  const isPreset = PRESETS.some((p) => p.d === days);
  return (
    <Section title="keep for" note="older recordings are erased by themselves. checked once an hour.">
      <div className="key-row" role="group" aria-label="keep recordings for">
        {PRESETS.map((p) => (
          <button key={p.d} type="button" className="key" aria-pressed={days === p.d} disabled={pending} onClick={() => apply(p.d)}>
            {p.label}
          </button>
        ))}
        <form
          className="slot"
          data-set={!isPreset || undefined}
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number.parseInt(custom, 10);
            if (Number.isFinite(n) && n > 0) {
              apply(n);
              setCustom('');
            }
          }}
        >
          <input
            type="number"
            min="1"
            placeholder={isPreset ? 'other' : String(days)}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            aria-label={isPreset ? 'another number of days' : `another number of days, now ${days}`}
          />
          {custom ? <button type="submit" disabled={pending}>set</button> : <span>days</span>}
        </form>
      </div>
    </Section>
  );
}

function Gauge({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd><Readout value={value} size={36} /> {unit}</dd>
    </div>
  );
}

export function StorageSection({
  sizeBytes, freeBytes, sessions,
}: {
  sizeBytes: number;
  freeBytes: number | null;
  sessions: number;
}) {
  const [pending, start] = useTransition();
  const free = freeBytes === null ? { value: '-', unit: undefined } : splitBytes(freeBytes);
  return (
    <Section title="storage" note="one sqlite file on this machine. compacting applies the limit above now and gives the space back.">
      <dl className="glass gauges">
        <Gauge label="recordings" value={String(sessions)} />
        <Gauge label="stored" {...splitBytes(sizeBytes)} />
        <Gauge label="free" {...free} />
      </dl>
      <div className="key-row">
        <button type="button" className="key" disabled={pending} onClick={() => start(() => reclaimSpaceAction())}>
          {pending ? 'compacting' : 'compact'}
        </button>
      </div>
    </Section>
  );
}

export function AppearanceSection() {
  return (
    <Section title="finish" note="the colour of the shell, and the light it stands in.">
      <FinishKeys />
      <ThemeKeys />
    </Section>
  );
}

const MASKS = [
  ['data-tr-mask', 'hides the text inside'],
  ['data-tr-ignore', 'leaves the element out entirely'],
  ['data-tr-unmask', 'shows a field that is safe to show'],
];

export function MaskingSection() {
  return (
    <Section title="masking" note="happens in the visitor's browser, before anything is sent. every field is masked unless you say otherwise.">
      <dl className="plate masks">
        {MASKS.map(([k, v]) => (
          <div key={k}>
            <dt><code>{k}</code></dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

const COVER_CLOSES_MS = 6000;

/** Erase everything, behind a cover. The first press only lifts the cover; it
 *  falls shut again if nothing happens. */
export function EraseSection({ count }: { count: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!open || pending) return;
    const id = setTimeout(() => setOpen(false), COVER_CLOSES_MS);
    return () => clearTimeout(id);
  }, [open, pending]);

  const erase = () =>
    start(async () => {
      await deleteAllSessionsAction();
      setOpen(false);
      router.refresh();
    });

  return (
    <Section title="erase" note="removes every recording on this server. there is no way back.">
      <div className="guard" data-open={open || undefined}>
        <button type="button" className="key key-danger" disabled={!open || pending} onClick={erase}>
          {pending ? 'erasing' : `erase all ${count.toLocaleString()}`}
        </button>
        <button
          type="button"
          className="guard-cover"
          disabled={count === 0}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'close' : 'lift cover'}
        </button>
      </div>
    </Section>
  );
}
