import { formatEntryUrl } from '@/lib/format';
import type { ReplayEntry } from '@/lib/replay-events';

export interface EntryView {
  label: string;
  detail?: string;
}

const pathOf = (url: string) => formatEntryUrl(url).path;
const withoutScheme = (url: string) => url.replace(/^https?:\/\//, '');

/** The words for an entry. Its shape and colour come from `toMark`, so the log,
 *  the tape and the display always agree. */
export function viewEntry(e: ReplayEntry): EntryView {
  switch (e.kind) {
    case 'route':
      return { label: 'page', detail: pathOf(e.url) };
    case 'click':
      return { label: 'click' };
    case 'rageclick':
      return { label: 'rage click', detail: `${e.count} clicks` };
    case 'input':
      return { label: 'typing' };
    case 'console':
      return { label: e.level, detail: e.text };
    case 'network':
      return { label: `${e.method.toLowerCase()} ${e.status || 'failed'}`, detail: withoutScheme(e.url) };
    case 'error':
      return { label: 'error', detail: e.message };
  }
}
