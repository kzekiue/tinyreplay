'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CopyKey } from './copy-key';
import { SDK_SNIPPET } from '@/lib/snippet';

const POLL_MS = 5000;

/** First run: the snippet, and an instrument that is already listening. The SDK
 *  flushes about every 5s, so the page re-pulls on the same beat; the moment a
 *  session lands, Workspace re-renders out of first-run and this unmounts. */
export function FirstRun() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [router]);

  return (
    <div className="first-run">
      <h1>ready to record</h1>
      <p>put this in the page you want to watch, then use the page. the recording shows up on the shelf by itself.</p>
      <div className="code">
        <div className="code-head">
          <span>index.html</span>
          <CopyKey value={SDK_SNIPPET} />
        </div>
        <pre><code>{SDK_SNIPPET}</code></pre>
      </div>
      <p className="listening" role="status"><i aria-hidden="true" /> listening</p>
    </div>
  );
}
