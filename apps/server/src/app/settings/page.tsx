import type { Metadata } from 'next';
import { AppHeader } from '@/components/app-header';
import { storeStats, getRetentionDays } from '@/lib/db';
import {
  RetentionSection,
  StorageSection,
  AppearanceSection,
  MaskingSection,
  EraseSection,
} from '@/components/settings-sections';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'settings, tinyreplay' };

export default function SettingsPage() {
  const stats = storeStats();
  return (
    <div className="chassis" data-view="settings">
      <div className="bed">
        <AppHeader />
        <main className="settings">
          <h1 className="sr-only">settings</h1>
          <RetentionSection initial={getRetentionDays()} />
          <StorageSection sizeBytes={stats.sizeBytes} freeBytes={stats.freeBytes} sessions={stats.sessions} />
          <AppearanceSection />
          <MaskingSection />
          <EraseSection count={stats.sessions} />
        </main>
      </div>
    </div>
  );
}
