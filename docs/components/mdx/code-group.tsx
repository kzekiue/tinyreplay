'use client';

import {
  Children,
  isValidElement,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

/** One labelled panel inside a <CodeGroup>. Wraps a fenced code block. */
export function CodeGroupPanel({
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return <>{children}</>;
}

type PanelEl = ReactElement<{ label: string; children: ReactNode }>;

/**
 * Interlocked keys over one pane of glass. Children are <CodeGroupPanel>s;
 * the fenced code inside keeps Fumadocs syntax highlighting + copy button.
 */
export function CodeGroup({ children }: { children: ReactNode }) {
  const panels = Children.toArray(children).filter(
    (c): c is PanelEl => isValidElement(c),
  );
  const [active, setActive] = useState(0);

  return (
    <div className="well code-group">
      <div role="tablist">
        {panels.map((p, i) => (
          <button key={p.props.label} type="button" role="tab" aria-selected={active === i} className="key" onClick={() => setActive(i)}>
            {p.props.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{panels[active]}</div>
    </div>
  );
}
