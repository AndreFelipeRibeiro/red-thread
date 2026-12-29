// The Explainers page, /explainers (Notion "Explainers: a landing page of
// their own"; Explorations "✅ 50 · Explainers page", Round 3, approved by
// Andre, 2026-12-29): the title and what an Explainer is, then every one of
// them, newest first, as a wide picture with its name and longer line. The
// newest runs at full width, then two sit side by side, and so on down; phones
// show one under the other. The page is one of those within Guides, as
// Collections is (guides-ui.tsx), so the Guides tab stays lit.
import * as React from 'react';
import { cn } from '@/lib/utils';
import { EXPLAINERS, type Explainer, type Loc } from '@/data/explainers-data';
import { BackLink, LIFT, keepHyphens, readAndDay } from './explainer';
import { portraitURL } from './portraits';
import { useSpoilers } from './spoilers';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const loc = (l: Loc) => l[window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en'];
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

type Size = 'large' | 'half' | 'lead' | 'phone';
const SIZES: Record<Size, string> = { large: '(min-width: 1192px) 1128px, 95vw', half: '(min-width: 1192px) 552px, 47vw', lead: '92vw', phone: '92vw' };

/** One large, two across, repeating. Nothing is left alone in a row: when the
 *  last one would be, two pairs close the page. */
export function explainerRows<T>(list: T[]): T[][] {
  const rows: T[][] = [];
  let i = 0;
  while (i < list.length) {
    const left = list.length - i;
    if (left !== 2 && left !== 4) rows.push(list.slice(i, i += 1));
    if (i < list.length) rows.push(list.slice(i, i += 2));
  }
  return rows;
}

/** Library "Explainer feature": the wide picture, the read time and day, the
 *  name and the longer line. `large` and `half` on desktop, `lead` (the
 *  newest, with a taller picture) and `phone` on phones. */
function ExplainerFeature({ ex, size, onOpen }: { ex: Explainer; size: Size; onOpen: (id: string) => void }) {
  const sp = useSpoilers();
  const big = size === 'large' || size === 'lead';
  const phone = size === 'lead' || size === 'phone';
  // Beside a large name, its first line's capitals start level with the name's.
  const line = <p className={cn('m-0 text-body text-pretty text-muted-foreground', size === 'half' && 'max-w-[32.5rem]', size === 'large' && 'pt-[0.1625rem]')}>{keepHyphens(loc(sp.pick(ex.promo, ex.promoFirst, ex.promoSpoils)))}</p>;
  return (
    <article className={cn('ex-feature group relative flex min-w-0 flex-col', size === 'large' ? 'gap-5' : size === 'phone' ? 'gap-3' : 'gap-4')} data-feature={ex.id} data-size={size}>
      <span className={cn('relative block overflow-hidden rounded-[14px] bg-muted', LIFT, size === 'large' ? 'aspect-[47/20]' : size === 'lead' ? 'aspect-[4/3]' : 'aspect-video')}>
        <img src={portraitURL(ex.wide.file + '.jpg')} srcSet={`${portraitURL(ex.wide.file + '-small.jpg')} 1120w, ${portraitURL(ex.wide.file + '.jpg')} ${ex.wide.width || 1920}w`} sizes={SIZES[size]}
          alt="" loading={big ? 'eager' : 'lazy'} className="block size-full object-cover" style={{ objectPosition: `50% ${ex.wide.y}%` }}/>
      </span>
      <div className={cn(size === 'large' ? 'grid grid-cols-2 items-start gap-x-6 gap-y-2' : cn('flex flex-col', phone ? 'gap-1.5' : 'gap-2'))}>
        <div className={size === 'large' ? 'contents' : cn('flex min-w-0 flex-col', phone ? 'gap-1.5' : 'gap-2')}>
          <p className="col-span-full m-0 text-caption font-semibold text-(--brand-text)">{readAndDay(ex)}</p>
          <h2 className={cn('m-0 font-display font-normal text-balance text-foreground group-hover:text-(--brand-text)', big ? 'text-feature' : 'text-feature-half')}>
            <button type="button" className={cn('ex-feature-open cursor-pointer text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 after:rounded-[14px]')} onClick={() => onOpen(ex.id)}>{keepHyphens(loc(ex.title))}</button>
          </h2>
        </div>
        {line}
      </div>
    </article>
  );
}

export function ExplainersPage({ inMain = false, onBack, onOpen, onSettings, place }: {
  inMain?: boolean; onBack: () => void; onOpen: (id: string) => void; onSettings: () => void;
  /** Where the page was scrolled to, for coming back from an Explainer. */
  place: { top: number };
}) {
  window.useI18n();
  const sp = useSpoilers();
  const pageRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => { if (pageRef.current) pageRef.current.scrollTop = place.top; }, [place]);
  // The last scroll's event can come once the page is gone, saying 0, so the
  // place is kept on the way out too.
  const keep = () => { if (pageRef.current?.isConnected) place.top = pageRef.current.scrollTop; };
  const open = (id: string) => { keep(); onOpen(id); };
  const phone = inMain;
  // What stays closed, for First watch, and for a visitor who hasn't chosen
  // yet, whom the Explainers treat the same.
  const words = (
    <>
      <p className={cn('ex-all-intro m-0 text-read text-pretty text-foreground', phone ? 'leading-[1.45]' : 'leading-[1.5]')}>{tr('explainers.intro')}</p>
      {!sp.rewatch && (
        <p className="ex-all-note m-0 text-label leading-[1.5] text-pretty text-muted-foreground">{tr('explainers.firstNote')}{' '}
          <button type="button" className={cn('ex-all-change relative cursor-pointer rounded-sm font-semibold text-foreground underline underline-offset-2 hover:text-(--brand-text) after:absolute after:-inset-x-2 after:-inset-y-3', FOCUS)} onClick={onSettings}>{tr('spoilers.change')}</button></p>
      )}
    </>
  );
  return (
    <div ref={pageRef} onScroll={keep} className="ex-all @container min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-(--grid-margin) pt-9 pb-24 in-[.app.touch]:px-4 in-[.app.touch]:pt-5 in-[.app.touch]:pb-12"
      role={inMain ? 'region' : 'main'} aria-labelledby="ex-all-title">
      <div className={cn('mx-auto flex max-w-(--content-max) flex-col', phone ? 'gap-9' : 'gap-16')}>
        <div className="flex flex-col gap-3">
          <BackLink label={tr('guide.menuTitle')} onBack={onBack}/>
          <div className={phone ? 'flex flex-col gap-3' : 'grid grid-cols-2 items-start gap-x-6'}>
            <h1 id="ex-all-title" className="m-0 font-display text-explainer font-normal text-foreground">{tr('guide.explainers')}</h1>
            <div className="flex flex-col gap-2.5">{words}</div>
          </div>
        </div>
        {phone
          ? EXPLAINERS.map((ex, i) => <ExplainerFeature key={ex.id} ex={ex} size={i ? 'phone' : 'lead'} onOpen={open}/>)
          : explainerRows(EXPLAINERS).map((row) => (row.length === 1
            ? <ExplainerFeature key={row[0].id} ex={row[0]} size="large" onOpen={open}/>
            : <div key={row[0].id} className="grid grid-cols-2 items-start gap-x-6">{row.map((ex) => <ExplainerFeature key={ex.id} ex={ex} size="half" onOpen={open}/>)}</div>))}
      </div>
    </div>
  );
}

Object.assign(window, { ExplainersPage });
