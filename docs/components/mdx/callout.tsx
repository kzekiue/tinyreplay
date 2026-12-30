import type { ReactNode } from 'react';

type Variant = 'note' | 'info' | 'warn' | 'danger' | 'ok';

/** Same code as the instrument: a square informs, a triangle cautions, a circle
 *  is a fault. */
const MARK: Record<Variant, { tone: string; shape: ReactNode }> = {
  note: { tone: 'ink', shape: <rect x="1" y="1" width="8" height="8" /> },
  info: { tone: 'blue', shape: <rect x="1" y="1" width="8" height="8" /> },
  ok: { tone: 'blue', shape: <rect x="1" y="1" width="8" height="8" /> },
  warn: { tone: 'yellow', shape: <path d="M5 .8 9.6 9H.4z" /> },
  danger: { tone: 'red', shape: <circle cx="5" cy="5" r="4.2" /> },
};

/** <Callout type="warn" title="Heads up">…</Callout> */
export function Callout({ type = 'info', title, children }: { type?: Variant; title?: string; children: ReactNode }) {
  const { tone, shape } = MARK[type];
  return (
    <aside className="callout">
      <svg className={`mark tone-${tone}`} viewBox="0 0 10 10" aria-hidden="true">{shape}</svg>
      <div>
        {title ? <p className="callout-title">{title}</p> : null}
        {children}
      </div>
    </aside>
  );
}
