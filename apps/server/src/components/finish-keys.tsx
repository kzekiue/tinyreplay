'use client';

import { useEffect, useState } from 'react';
import { APPEARANCE_EVENT, FINISHES, isFinish, applyFinish, type Finish } from '@/lib/theme';

/** Four powder coats. Each key is made of the finish it selects: `data-finish` on
 *  the key re-tints the same material tokens the whole shell uses. */
export function FinishKeys() {
  const [finish, setFinish] = useState<Finish | null>(null);

  useEffect(() => {
    const el = document.documentElement;
    const read = () => {
      const attr = el.getAttribute('data-finish');
      if (isFinish(attr)) setFinish(attr);
    };
    read();
    el.addEventListener(APPEARANCE_EVENT, read);
    return () => el.removeEventListener(APPEARANCE_EVENT, read);
  }, []);

  return (
    <div className="key-row finish-keys" role="group" aria-label="finish">
      {FINISHES.map((f) => (
        <button key={f} type="button" className="key" data-finish={f} aria-pressed={finish === f} onClick={() => applyFinish(f)}>
          {f}
        </button>
      ))}
    </div>
  );
}
