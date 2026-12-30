import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Lockup } from '@/components/logo';

export const GITHUB_URL = 'https://github.com/kzekiue/tinyreplay';

/** Shared nav/footer options for both the home and docs layouts. */
export const baseOptions: BaseLayoutProps = {
  nav: {
    title: <Lockup />,
    transparentMode: 'top',
  },
  githubUrl: GITHUB_URL,
};
