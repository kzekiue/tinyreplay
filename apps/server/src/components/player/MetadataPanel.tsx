import { formatDateTime, formatDuration, formatBrowser } from '@/lib/format';
import type { SessionRow } from '@/lib/queries';

/** Everything known about the recording, printed as a data plate. */
export function MetadataPanel({ session }: { session: SessionRow }) {
  const viewport = session.viewport_w && session.viewport_h ? `${session.viewport_w} × ${session.viewport_h}` : 'unknown';
  const facts: [string, string][] = [
    ['length', formatDuration(session.duration_ms)],
    ['pages', String(session.page_count)],
    ['events', session.event_count.toLocaleString()],
    ['errors', String(session.error_count)],
    ['device', session.device_type ?? 'unknown'],
    ['browser', formatBrowser(session.user_agent) ?? 'unknown'],
    ['viewport', viewport],
    ['project', session.project_id || 'none'],
    ['recorded', formatDateTime(session.started_at)],
    ['entry', session.url],
    ['id', session.id],
  ];
  return (
    <div className="scroll">
      <dl className="data-plate">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd suppressHydrationWarning>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
