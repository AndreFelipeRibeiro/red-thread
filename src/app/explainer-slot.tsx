// Where a page's links to its Explainers go. They come with the second
// download (src/lib/later.ts), so the place is empty until then.
import React from 'react';
import { useLater, type Later } from '@/lib/later';

export function ExplainerLinks(props: React.ComponentProps<Later['ExplainerLinks']>) {
  const more = useLater();
  return more ? <more.ExplainerLinks {...props}/> : null;
}
