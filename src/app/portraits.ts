// The pictures the app hosts itself (src/data/portraits.ts says which and
// why), resolved to the URLs Vite gives them.
//
// The characters' round faces go in through window.mediaURL's overrides, so
// every place that draws a face (castPortrait and performerPortrait in
// poster.tsx, the explainer's Character links, search suggestions) picks
// them up without knowing they exist.
import { CHAR_PORTRAITS } from '@/data/portraits';

const FILES = import.meta.glob<string>('../assets/portraits/*.jpg', { eager: true, query: '?url', import: 'default' });

/** The URL of a picture in src/assets/portraits/, by its file name. */
export const portraitURL = (file: string): string => FILES['../assets/portraits/' + file] || '';

const resources = (window.__resources = window.__resources || {});
for (const [id, file] of Object.entries(CHAR_PORTRAITS)) {
  const url = portraitURL(file);
  // The key window.mediaURL('a', id) reads (src/data/media-data.ts).
  if (url) resources['a_' + id.replace(/[^a-z0-9]/gi, '_')] = url;
}
