import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { sans, mono } from './fonts';
import { THEME_COOKIE, FINISH_COOKIE, DEFAULT_FINISH, THEME_SCRIPT, isThemePref, isFinish } from '@/lib/theme';
import { Mechanics } from '@/components/mechanics';
import { ZONE_SCRIPT } from '@/lib/zone';
import './globals.css';

export const metadata: Metadata = {
  title: 'tinyreplay',
  description: 'self-hosted session replay in one docker command.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#282726' },
    { media: '(prefers-color-scheme: light)', color: '#cdccca' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const theme = jar.get(THEME_COOKIE)?.value;
  const pref = isThemePref(theme) ? theme : 'system';
  const finish = jar.get(FINISH_COOKIE)?.value;
  // The server can't read the OS preference; render a best-effort attribute and
  // let THEME_SCRIPT correct `system` before paint (hence suppressHydrationWarning).
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      data-theme={pref === 'dark' ? 'dark' : 'light'}
      data-theme-pref={pref}
      data-finish={isFinish(finish) ? finish : DEFAULT_FINISH}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ZONE_SCRIPT }} />
      </head>
      <body>{children}<Mechanics /></body>
    </html>
  );
}
