import Link from 'next/link';
import { LightKey, StoreStatus, SettingsKey } from './faceplate-controls';
import { LogoMark, Wordmark } from './instrument/Logo';
import { SoundKey } from './mechanics';
import { CommandPalette } from './command-palette';
import { listProjectStats } from '@/lib/queries';

/** The faceplate, identical on every page: name printed on the shell, store status, and the keys that
 *  belong to the instrument rather than to a recording. */
export function AppHeader() {
  return (
    <header className="faceplate">
      <Link href="/" className="brand" aria-label="tinyreplay, all recordings">
        <LogoMark size={24} />
        <Wordmark size={10} />
      </Link>
      <StoreStatus />
      <div className="well faceplate-keys">
        <CommandPalette projects={listProjectStats()} />
        <SoundKey />
        <LightKey />
        <SettingsKey />
      </div>
    </header>
  );
}
