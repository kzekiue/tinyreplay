'use client';

import { useEffect, useState } from 'react';

/** Matches the single-column breakpoint in globals.css. */
const SINGLE_COLUMN = '(max-width: 900px)';

/** True while the instrument is stacked in one column. SSR-safe (starts false). */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(SINGLE_COLUMN);
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isMobile;
}
