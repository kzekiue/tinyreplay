'use client';

import { useRef, useState } from 'react';
import { CopyIcon, CheckIcon } from './icons';

const LABEL = { copied: 'copied', failed: 'copy blocked' };

/** Copies a snippet and says so on its own face. */
export function CopyKey({ value }: { value: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = (s: 'copied' | 'failed') => {
    setState(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1600);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      flash('copied');
    } catch {
      flash('failed');
    }
  };

  return (
    <button type="button" className="glass-key" onClick={copy} aria-live="polite">
      {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
      {state === 'idle' ? 'copy' : LABEL[state]}
    </button>
  );
}
