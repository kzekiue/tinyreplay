import { notFound } from 'next/navigation';
import { getSession, getSessionEvents } from '@/lib/queries';
import { Workspace } from '@/components/Workspace';
import { PlayerShell } from '@/components/player/PlayerShell';
import { formatBrowser } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ReplayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { id } = await params;
  const { page, q } = await searchParams;
  const current = Math.max(1, Number.parseInt(page ?? '1', 10) || 1);

  const session = getSession(id);
  if (!session) notFound();

  const events = getSessionEvents(id);
  const browser = formatBrowser(session.user_agent);
  const viewport =
    session.viewport_w && session.viewport_h ? `${session.viewport_w} × ${session.viewport_h}` : null;
  const facts = [browser, session.device_type, viewport, id.slice(0, 8)].filter((f) => f !== null);
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (current > 1) query.set('page', String(current));
  const qs = query.toString();

  return (
    <Workspace q={q ?? ''} page={current} selectedId={id}>
      <PlayerShell key={id} events={events} session={session} facts={facts} backHref={qs ? `/?${qs}` : '/'} />
    </Workspace>
  );
}
