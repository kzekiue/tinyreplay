import Link from 'next/link';
import { ArchitectureDiagram } from '@/components/mdx/architecture-diagram';
import { Instrument } from '@/components/home/instrument';
import { CommandKey } from '@/components/home/keys';
import { Parts } from '@/components/home/parts';

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <h1>see what they saw</h1>
        <div className="hero-foot">
          <p>
            tinyreplay records what happens in a browser and plays it back, every click, page and
            failed request, on a server you own.
          </p>
          <div className="well hero-keys">
            <Link href="/docs/getting-started/introduction" className="key">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1.5 14 8 3 14.5z" /></svg>
              start here
            </Link>
            <CommandKey />
          </div>
        </div>
      </section>
      <Instrument />
      <Parts />
      <section className="flow">
        <h2>one direction</h2>
        <p className="note">a recording goes from the page to the file, and stops there. the dashboard reads it back.</p>
        <ArchitectureDiagram />
      </section>
    </main>
  );
}
