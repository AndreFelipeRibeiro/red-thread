// The card an Earth shows before anything leaves the page (Andre, 2026-12-23:
// "I am finding a bit jarring to go from an Explainer into the
// Connections/Multiverse view […] a hover state for those, similar to what we
// did for the characters"). Every Earth link on every explainer opens it: on
// hover with a mouse, on a press or a tap otherwise. It says which Earth this
// is; only its own link goes anywhere: "Open in Connections" for the six the
// MCU follows, the title for an Earth that is in just one.
//
// A Popover, not the characters' PreviewCard: a press has to open it too, so
// that phones and the keyboard get the card and not the jump.
import React from 'react';
import { ArrowRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { Loc } from '@/data/explainers-data';
import { EARTH_CARDS, EARTH_TILES } from '@/data/every-earth-data';
import { countLine, earthTitles } from './explainer';
import { earthPicture } from './explainer-earths';
import { realityBg } from './title-details';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const loc = (l: Loc) => l[window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en'];
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

/** What the card shows: a tile of the hero's six, or one of the smaller ones. */
function cardOf(id: string) {
  const tile = EARTH_TILES.find(t => t.id === id);
  if (tile) return { name: /^\d+$/.test(tile.n) ? tr('explainer.earths.earthN', { n: tile.n }) : tile.id === 'tva' ? tr('explainer.earths.tva') : tile.n, line: loc(tile.name), picture: tile.picture, focus: tile.focus, titles: earthTitles(id) };
  const own = EARTH_CARDS[id];
  return own ? { name: tr('explainer.earths.earthN', { n: id }), line: loc(own.line), picture: own.picture, focus: own.focus, titles: [] } : null;
}

/** An Earth's name or tag as the card's trigger. `go` leaves for `label`; it
 *  is given the trigger, which says where on the page to come back to. */
export function EarthPeek({ earth, label, go, className, children }: {
  earth: string; label: string; go: (from: HTMLElement | null) => void; className?: string; children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const card = cardOf(earth);
  if (!card) return <button type="button" onClick={e => go(e.currentTarget)} data-earth-link={earth} className={className}>{children}</button>;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* The ref goes on the button itself: the wrapper would drop it. */}
      <PopoverTrigger render={<button type="button" ref={trigger}/>} openOnHover delay={250} closeDelay={250} data-earth-link={earth} className={className}>{children}</PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={6} aria-label={card.name} data-earth-card={earth}
        className="ex-earth-card w-69 max-w-[calc(100vw-24px)] gap-0 rounded-xl p-0 shadow-float">
        <span className="flex items-center gap-3 p-3.5">
          <span className="block size-16 flex-none overflow-hidden rounded-lg bg-muted" aria-hidden="true">
            <img src={earthPicture(card.picture)} alt="" className="block size-full object-cover" style={{ objectPosition: card.focus }}/>
          </span>
          <span className="flex min-w-0 flex-col gap-0.5 text-caption text-muted-foreground">
            <span className="flex items-center gap-1.5 text-body leading-[1.3] font-semibold text-foreground"><span className={cn('size-1.5 flex-none rounded-full', realityBg(earth))} aria-hidden="true"/>{card.name}</span>
            <span>{card.line}</span>
            {card.titles.length > 0 && <span className="tabular-nums">{countLine(card.titles)}</span>}
          </span>
        </span>
        <button type="button" onClick={() => { setOpen(false); go(trigger.current); }} data-earth-go={earth}
          className={cn('mx-3.5 flex min-h-11 cursor-pointer items-center justify-between gap-2 border-t py-3 text-left text-label font-semibold text-foreground hover:text-(--brand-text)', FOCUS)}>
          {label}<ArrowRightIcon className="size-4 flex-none" aria-hidden="true"/>
        </button>
      </PopoverContent>
    </Popover>
  );
}
