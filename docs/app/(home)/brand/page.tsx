import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { LETTERS, Lockup, MARK } from '@/components/logo';

export const metadata: Metadata = {
  title: 'the mark',
  description: 'How the tinyreplay mark, name and colours are made, and the files to use.',
};

const COATS = ['grey', 'bone', 'moss', 'slate'];

const PAINTS: { tone: string; name: string; hex: string; says: string; shape: ReactNode }[] = [
  { tone: 'orange', name: 'now', hex: '#ff5a14', says: 'the playhead, and whatever is latched on', shape: <path d="M4.2 0h1.6v10H4.2z" /> },
  { tone: 'red', name: 'fault', hex: '#e5281c', says: 'an error, or something about to be erased', shape: <circle cx="5" cy="5" r="4.6" /> },
  { tone: 'yellow', name: 'caution', hex: '#f6c800', says: 'a warning, or someone clicking in anger', shape: <path d="M5 .4 10 9.6H0z" /> },
  { tone: 'blue', name: 'page', hex: '#2f86e0', says: 'somebody went somewhere', shape: <path d="M.4.4h9.2v9.2H.4z" /> },
];

const FILES = [
  { file: 'mark.svg', name: 'mark' },
  { file: 'lockup.svg', name: 'name, dark ink' },
  { file: 'lockup-light.svg', name: 'name, light ink' },
  { file: 'icon.svg', name: 'icon' },
];

/** The bowl inside each letter that has one, on the same grid as the letter. */
const BOWLS: Record<number, string> = {
  16.8: 'M0 4.5A4.5 4.5 0 0 1 9 4.5',
  31: 'M0 5.5A4.5 4.5 0 0 0 9 5.5',
  45.2: 'M0 4.5A4.5 4.5 0 0 1 4.5 0',
  53.6: 'M9 4.5A4.5 4.5 0 0 0 0 4.5V5.5A4.5 4.5 0 0 0 4.5 10',
  67.3: 'M0 4.5A4.5 4.5 0 0 1 9 4.5V5.5A4.5 4.5 0 0 1 0 5.5',
  88.3: 'M9 4.5A4.5 4.5 0 0 0 0 4.5V5.5A4.5 4.5 0 0 0 9 5.5',
  102.5: 'M0 5.5A4.5 4.5 0 0 0 9 5.5',
};

export default function BrandPage() {
  return (
    <main>
      <section className="brand-mark">
        <svg className="plan" viewBox="-13 -13 26 26" role="img" aria-label="the mark: a disc with a round hub and one line running out from it">
          <path d={MARK} fillRule="evenodd" className="is-ink" />
          <path d="M0-12.4V12.4M-12.4 0H12.4" strokeDasharray=".3 .3" className="on-ink" />
          <path d="M7.07-7.07 9.2-9.2M0-10V-12.6" />
          <path d="M0-11.6A11.6 11.6 0 0 1 8.2-8.2" />
          <text x="5" y="-11.4">45°</text>
        </svg>
        <div>
          <h1>one line, turning</h1>
          <p>
            the mark is the reel you turn on the dashboard: a flat disc, its hub, and the one
            engraved line that shows it move. one turn is the whole recording.
          </p>
        </div>
      </section>

      <section className="brand-row">
        <div>
          <h2>the name</h2>
          <p className="note">one line of one weight. a single bowl, nine wide and ten high, makes seven of the ten letters. always lowercase.</p>
        </div>
        <svg className="plan plan-word" viewBox="-1 -7.5 113.5 25" role="img" aria-label="tinyreplay, with the repeated bowl picked out">
          <path d="M-1 0H112.5M-1 10H112.5" />
          {LETTERS.map(([x, d]) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d={d} className="is-letter" />
              {BOWLS[x] ? <path d={BOWLS[x]} className="is-bowl" /> : null}
            </g>
          ))}
        </svg>
      </section>

      <section className="brand-row">
        <div>
          <h2>four paints</h2>
          <p className="note">a colour is a word. the shape says it again, for anyone who can&apos;t see the colour.</p>
        </div>
        <div className="well swatches">
          {PAINTS.map((p) => (
            <div key={p.tone} style={{ color: `var(--${p.tone})` }}>
              <svg width="22" height="22" viewBox="0 0 10 10" aria-hidden="true">{p.shape}</svg>
              <p><strong>{p.name}</strong><br />{p.says}<br /><code>{p.hex}</code></p>
            </div>
          ))}
        </div>
      </section>

      <section className="brand-row">
        <div>
          <h2>four coats</h2>
          <p className="note">powder coat, in two lights. the ink follows the shell, and so does the mark.</p>
        </div>
        <div className="well coats">
          {COATS.map((c) => <div key={c} data-finish={c}><Lockup /></div>)}
        </div>
      </section>

      <section className="brand-row">
        <div>
          <h2>the files</h2>
          <p className="note">use them to point at tinyreplay. please don&apos;t use them to name something else.</p>
        </div>
        <div className="well files">
          {FILES.map((f) => <a key={f.file} href={`/brand/${f.file}`} download className="key">{f.name}</a>)}
        </div>
      </section>

      <section className="brand-row">
        <h2>the rules</h2>
        <div className="rules">
          <p><strong>leave room</strong> half a disc of empty space on every side.</p>
          <p><strong>keep the angle</strong> the line points up and to the right, unless the reel is really turning.</p>
          <p><strong>stay above the minimum</strong> the mark to 16 px, the name to 80 px wide.</p>
        </div>
      </section>
    </main>
  );
}
