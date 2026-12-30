import './global.css';
import { Geist, JetBrains_Mono } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { siteConfig } from '@/lib/site-config';

// Same pairing as the dashboard: one sans for everything, mono only for code.
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: 'tinyreplay, self-hosted session replay',
    template: '%s, tinyreplay',
  },
  description:
    'Small self-hosted session replay. Records browser sessions, stores them in SQLite, and replays them on your own server.',
  keywords: [
    'session replay',
    'self-hosted',
    'rrweb',
    'privacy',
    'sqlite',
    'open source',
  ],
  openGraph: {
    type: 'website',
    siteName: 'tinyreplay',
    url: siteConfig.siteUrl,
    title: 'tinyreplay, self-hosted session replay',
    description:
      'Records browser sessions, stores them in SQLite, and replays them on your own server.',
    images: ['/og'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'tinyreplay, self-hosted session replay',
    description: 'Small self-hosted session replay.',
    images: ['/og'],
  },
  alternates: {
    types: { 'application/rss+xml': `${siteConfig.siteUrl}/rss.xml` },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#282726' },
    { media: '(prefers-color-scheme: light)', color: '#cdccca' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <RootProvider
          theme={{
            defaultTheme: 'system',
            enableSystem: true,
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
