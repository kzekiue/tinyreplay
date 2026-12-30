import type { ReactNode } from 'react';

/** <FeatureCard label="Self-hosted">Runs on your machine.</FeatureCard> */
export function FeatureCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="feature">
      <strong>{label}</strong>
      {children}
    </div>
  );
}
