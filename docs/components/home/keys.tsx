'use client';

import { useState } from 'react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';

export function SearchKey() {
  const { setOpenSearch } = useSearchContext();
  return <button type="button" className="key" onClick={() => setOpenSearch(true)}>search</button>;
}

const COMMAND = 'docker run -p 3000:3000 -v "$(pwd)/data:/app/data" ghcr.io/kzekiue/tinyreplay';

export function CommandKey() {
  const [label, setLabel] = useState('copy');
  const copy = async () => {
    let said = 'copied';
    try {
      await navigator.clipboard.writeText(COMMAND);
    } catch {
      said = 'blocked';
    }
    setLabel(said);
    setTimeout(() => setLabel('copy'), 1600);
  };
  return (
    <div className="glass command">
      <code>{COMMAND}</code>
      <button type="button" onClick={copy} aria-live="polite">{label}</button>
    </div>
  );
}
