'use client';

import { useRef, useState, type ComponentProps } from 'react';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';

export function CodePre(props: ComponentProps<'pre'>) {
  const rootRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = rootRef.current?.querySelector('pre')?.textContent;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <CodeBlock
      {...props}
      ref={rootRef}
      allowCopy={false}
      Actions={({ className }) => (
        <div className={className}>
          <button type="button" className="copy" onClick={copy} aria-live="polite">
            {copied ? 'copied' : 'copy'}
          </button>
        </div>
      )}
    >
      <Pre>{props.children}</Pre>
    </CodeBlock>
  );
}
