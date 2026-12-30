import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from 'fumadocs-ui/components/layout/theme-toggle';
import { Lockup, Wordmark } from '@/components/logo';
import { SearchKey } from '@/components/home/keys';
import { Mechanics, SoundKey } from '@/components/home/mechanics';
import { GITHUB_URL } from '@/lib/layout.config';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="chassis">
      <Mechanics />
      <header className="faceplate">
        <Link href="/"><Lockup /></Link>
        <nav className="well" aria-label="site">
          <SearchKey />
          <Link href="/docs" className="key">manual</Link>
          <a href={GITHUB_URL} className="key">source</a>
          <SoundKey />
          <ThemeToggle className="key" mode="light-dark-system" />
        </nav>
      </header>
      {children}
      <footer className="colophon">
        <nav aria-label="more">
          <span>mit licence</span>
          <Link href="/docs">manual</Link>
          <Link href="/brand">the mark</Link>
          <a href={GITHUB_URL}>source</a>
          <Link href="/rss.xml">rss</Link>
        </nav>
        <Wordmark size={10} />
      </footer>
    </div>
  );
}
