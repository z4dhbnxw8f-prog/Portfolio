'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

/** Project links use ordinary framework navigation. */
export function ProjectRouteLink({ slug, ...props }: ComponentProps<typeof Link> & { slug: string }) {
  return <Link {...props} data-project-route={slug} />;
}
