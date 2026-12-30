import type { ReactNode } from 'react';
import { MARK } from '@/components/logo';

/** The parts list: what each part of the instrument is for, drawn in one line
 *  weight, the way a manual would. */
const PARTS: { name: string; body: string; figure: ReactNode }[] = [
  {
    name: 'the reel',
    body: 'one turn is the whole recording. hold it to stop the tape, turn it to find the moment, flick it and it coasts.',
    figure: (
      <>
        <circle cx="60" cy="60" r="44" />
        <path d={MARK} transform="translate(60 60) scale(3.7)" fillRule="evenodd" className="is-ink" />
        <path d="M75 6.5A56 56 0 0 1 116 60M110.5 54l5.5 6.5 5.5-6.5" />
        <path d="M150 48v24M194 48v24M150 60h44M155 56l-5 4 5 4M189 56l5 4-5 4" />
      </>
    ),
  },
  {
    name: 'the tape',
    body: 'pages, hands, requests, logs and errors run side by side, so cause sits right above effect.',
    figure: (
      <>
        <path d="M4 24h192M4 48h192M4 72h192M4 96h192" className="is-faint" />
        <rect x="24" y="19" width="10" height="10" className="tone-blue" />
        <path d="M100 41l6 12H94z" className="tone-yellow" />
        <path d="M52 72h40" strokeWidth="5" className="is-red" />
        <circle cx="120" cy="96" r="5.5" className="tone-red" />
        <path d="M112 10v98" className="is-now" />
      </>
    ),
  },
  {
    name: 'the mask',
    body: 'fields are starred out in the visitor\'s browser, before anything is sent. your server never sees them.',
    figure: (
      <>
        <rect x="4" y="38" width="84" height="44" rx="4" />
        <path d="M18 60h10M34 60h10M50 60h10M66 60h8" />
        <path d="M100 60h84M176 54l8 6-8 6" />
        <path d="M112 22v76" strokeDasharray="4 4" />
        {[128, 140, 152, 164].map((x) => <path key={x} d={`M${x} 44v8M${x - 3.5} 46l7 4M${x + 3.5} 46l-7 4`} />)}
      </>
    ),
  },
  {
    name: 'the shelf',
    body: 'one container writes to one sqlite file on your machine. no account, no cloud, nothing to sign up for.',
    figure: (
      <>
        <rect x="4" y="14" width="92" height="92" rx="6" />
        <path d="M4 37h92M4 60h92M4 83h92" />
        <path d="M18 26h40M18 49h58M18 72h24M18 95h48" strokeWidth="3" />
        <path d="M108 60h30M130 54l8 6-8 6" />
        <path d="M152 36h24l16 16v36h-40zM176 36v16h16" />
      </>
    ),
  },
];

export function Parts() {
  return (
    <section className="parts" aria-label="parts">
      {PARTS.map((p) => (
        <div key={p.name} className="part">
          <svg viewBox="0 0 200 120" aria-hidden="true">{p.figure}</svg>
          <h2>{p.name}</h2>
          <p>{p.body}</p>
        </div>
      ))}
    </section>
  );
}
