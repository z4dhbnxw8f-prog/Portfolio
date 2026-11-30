'use client';

import type { ComponentProps } from 'react';

/** Load case studies directly so navigation does not depend on the client router. */
export function ProjectRouteLink({ slug, ...props }: ComponentProps<'a'> & { slug: string }) {
  return <a {...props} data-project-route={slug} />;
}
