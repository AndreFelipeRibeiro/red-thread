import type { Edition } from '../types/catalog';

/** Whether another cut can be streamed today in the visitor's country, so no
 *  page says "On Netflix" before the day or outside the US. */
export function editionStreams(ed: Edition, region: string): boolean {
  if (ed.streamsIn && ed.streamsIn.indexOf(region) === -1) return false;
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  return ed.streaming <= today;
}
/** Portuguese says "na Netflix" but "no Disney+". */
export const editionKey = (base: 'edition.streaming' | 'edition.tag', ed: Edition) => base + (ed.service === 'Netflix' ? 'Netflix' : '');
