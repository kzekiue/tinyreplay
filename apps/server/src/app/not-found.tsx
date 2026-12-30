import Link from 'next/link';
import { AppHeader } from '@/components/app-header';

export default function NotFound() {
  return (
    <div className="chassis" data-view="message">
      <div className="bed">
        <AppHeader />
        <main className="glass stage">
          <div className="stage-message">
            <h1>not on the shelf</h1>
            <p>there is no recording with that id. it may have been erased, or the link may be wrong.</p>
            <Link href="/" className="glass-key">all recordings</Link>
          </div>
        </main>
      </div>
    </div>
  );
}
