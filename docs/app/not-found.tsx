import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="chassis lost">
      <div className="well">
        <div className="glass">
          <h1>not in the manual</h1>
          <p>there is no page at this address.</p>
        </div>
        <Link href="/docs" className="key">open the manual</Link>
      </div>
    </main>
  );
}
