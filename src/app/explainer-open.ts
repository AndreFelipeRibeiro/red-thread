// "Show it" in an Explainer opens what waited in place (Andre, 2026-12-27:
// "open the hidden section seamlessly, with a subtle animation"). The reader
// stays where they are, what comes in unfolds where it belongs, and text that
// was only reworded gets a soft wash, so the change can be seen. What opened
// out of view gets its wash when it's scrolled to.
//
// `noteBefore` reads the chapter as "Show it" is pressed; `playOpening` runs
// once React has drawn what opened, before the browser paints it. With Reduce
// motion everything is simply there, and the reader still stays put.

const TEXT = 'p, h3, h4, dd';
const PIECE = `${TEXT}, figure, article, aside, [role="note"], ul, ol, dl`;
const WASH = 'color-mix(in oklab, var(--foreground) 9%, transparent)';

type Spot = { left: number; top: number; bottom: number };
export type Before = {
  chapter: number;
  /** Where everything in the chapter was. */
  spots: Map<Element, Spot>;
  /** What its text said. */
  words: Map<Element, string>;
  bottom: number;
  /** The card, profile or note the button was on. */
  from: Element | null;
  /** What comes before a row of its own, in order. */
  prior: Element[];
  /** "Show this chapter" was pressed, so its heading takes the focus. */
  whole: boolean;
};

const sectionOf = (i: number) => document.getElementById('ex-ch-' + (i + 1));
/** Pinned while the page scrolls, so its place says nothing about the page's. */
const pinned = (el: Element | null, end: Element): boolean => !!el && el !== end && (getComputedStyle(el).position === 'sticky' || pinned(el.parentElement, end));
const lastFree = (list: Element[], end: Element): Element | null => { for (let i = list.length - 1; i >= 0; i--) if (!pinned(list[i], end)) return list[i]; return null; };
const spot = (el: Element): Spot => { const { left, top, bottom } = el.getBoundingClientRect(); return { left, top, bottom }; };

export function noteBefore(chapter: number): Before | null {
  const section = sectionOf(chapter);
  if (!section) return null;
  const spots = new Map<Element, Spot>(), words = new Map<Element, string>();
  section.querySelectorAll('*').forEach((el) => spots.set(el, spot(el)));
  section.querySelectorAll(TEXT).forEach((el) => words.set(el, el.textContent || ''));
  // What was pressed fades where it stands while the rest closes over it: on
  // the page, since a pinned copy would move along with a card that slides.
  const row = document.activeElement?.closest('.ex-held-show, .ex-more-after');
  if (row && section.contains(row)) window.MCU_MOTION.leaveCopy(row, [{ opacity: 1 }, { opacity: 0 }], { pin: true, into: section.closest('.ex-page') || undefined });
  // Not the article around the whole page.
  const around = row?.closest('article, [role="note"]'), from = around && section.contains(around) ? around : null;
  const prior = row && !from ? [...section.querySelectorAll(PIECE)].filter((el) => !el.closest('.ex-held-show, .m-leaving') && !!(row.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) && !el.contains(row)) : [];
  return { chapter, spots, words, bottom: section.getBoundingClientRect().bottom, from, prior, whole: !!document.activeElement?.closest('.ex-reveal') };
}

/** Moves the focus to what opened, in view, and plays it in. */
export function playOpening(was: Before): void {
  const section = sectionOf(was.chapter), page = section?.closest<HTMLElement>('.ex-page');
  if (!section || !page) return;
  const view = page.getBoundingClientRect();
  // With Reduce motion a changed spacing still takes a frame to arrive (its
  // transition is only cut short), which would move the page after it's measured.
  if (window.MCU_MOTION.reduced()) section.getAnimations({ subtree: true }).forEach((a) => { if (a instanceof CSSTransition) a.finish(); });
  const all = [...section.querySelectorAll<HTMLElement>(PIECE)].filter((el) => !el.closest('.m-leaving'));
  const kept = all.filter((el) => was.spots.has(el));
  const changed = kept.filter((el) => was.words.has(el) && was.words.get(el) !== el.textContent);
  // One per card or profile: its longest reworded text.
  const longest = new Map<Element, HTMLElement>();
  changed.forEach((el) => {
    const card = el.closest('article, [role="note"]') || el, best = longest.get(card);
    if (!best || (best.textContent || '').length < (el.textContent || '').length) longest.set(card, el);
  });
  const reworded = [...longest.values()];
  // The outermost of what's new; not a link redrawn inside reworded text, nor
  // something else that waits.
  const added = [...section.querySelectorAll<HTMLElement>('*')].filter((el) => !was.spots.has(el) && !!el.parentElement
    && (el.parentElement === section || was.spots.has(el.parentElement))
    && !el.closest('.m-leaving, .ex-held, .ex-held-show, .ex-more-after') && !changed.some((r) => r.contains(el)));

  // Hold the card or profile the button was on, so it stays under the reader's
  // eyes whatever opens above it. What a row opens takes its place, so there it's
  // what came before the row; else the first thing that was wholly in view, or
  // the last one above.
  const inView = (s: Spot) => s.top >= view.top && s.top < view.bottom;
  const from = was.from && section.contains(was.from) ? was.from : null;
  // By its name: a profile's own top spacing changes with what's before it.
  const before = (a: Element, b: Element) => !!(b.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_PRECEDING);
  let prior = was.prior.filter((el) => section.contains(el));
  // A row can close a list that what it opens joins further up. With nothing in
  // the row's own place, it's what came before that, or the last of the list
  // would push it out of view.
  const last = prior[prior.length - 1];
  const joined = last && added.every((el) => before(el, last)) ? added.filter((el) => el.getBoundingClientRect().bottom > view.top - view.height).pop() : undefined;
  if (joined) prior = prior.filter((el) => before(el, joined) && !el.contains(joined));
  const hold = from?.querySelector('h3, h4') || prior.find((el) => inView(was.spots.get(el)!) && !pinned(el, section)) || lastFree(prior, section) || kept.find((el) => inView(was.spots.get(el)!)) || kept.filter((el) => was.spots.get(el)!.top < view.top).pop();
  if (hold) page.scrollTop += hold.getBoundingClientRect().top - was.spots.get(hold)!.top;

  // Not a list's decorations, such as the dash that marks a step.
  const says = (el: Element) => !!el.textContent?.trim() || el.matches('img, video') || !!el.querySelector('img, video');
  const opened = [...added.filter(says), ...reworded].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const showing = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > view.top + 40 && r.top < view.bottom - 40; };
  let near = opened.find((el) => from?.contains(el) && showing(el)) || opened.find((el) => showing(el) && el.getBoundingClientRect().top >= view.top) || opened.find(showing);
  if (!near && opened.length) {
    // All of it is out of view: go to the closest, not to the chapter's top.
    const away = (el: Element) => { const r = el.getBoundingClientRect(); return r.top >= view.bottom ? r.top - view.bottom : view.top - r.bottom; };
    near = opened.reduce((a, b) => (away(b) < away(a) ? b : a));
    page.scrollTo({ top: page.scrollTop + near.getBoundingClientRect().top - view.top - view.height / 4, behavior: window.MCU_MOTION.reduced() ? 'auto' : 'smooth' });
  }
  // One that joins a list above its row can start over the top: bring that in.
  else if (near && was.prior.length && near.getBoundingClientRect().top < view.top) page.scrollTo({ top: page.scrollTop + near.getBoundingClientRect().top - view.top - view.height / 8, behavior: window.MCU_MOTION.reduced() ? 'auto' : 'smooth' });
  const head = document.getElementById('ex-ch-title-' + (was.chapter + 1));
  const focus = (!was.whole && near) || head;
  if (focus) {
    focus.tabIndex = -1;
    focus.style.outline = 'none';
    focus.focus({ preventScroll: true });
  }
  if (!window.MCU_MOTION.plays()) return;

  const { ms, ease } = window.MCU_MOTION;
  const move = { duration: ms.slow, easing: ease.standard };
  // The chapter's end glides to its new place, and what follows with it.
  const grew = section.getBoundingClientRect().bottom - was.bottom;
  if (Math.abs(grew) > 1) {
    const clip = (y: number) => `inset(-100vh -100vw ${y}px -100vw)`;
    section.animate([{ marginBottom: -grew + 'px', clipPath: clip(Math.max(0, grew)) }, { marginBottom: '0px', clipPath: clip(0) }], move);
  }
  // What was already here slides from where it stood. A block that moved
  // carries what's in it, so only the difference is played further in.
  // All of it is measured before any of it moves.
  const shifts: [Element, string][] = [];
  const slide = (el: Element, dx: number, dy: number, depth: number) => {
    const s = was.spots.get(el);
    if (!s) return;
    const now = el.getBoundingClientRect(), x = s.left - now.left, y = s.top - now.top;
    const plays = (Math.abs(x - dx) > 1 || Math.abs(y - dy) > 1) && Math.max(s.bottom, now.bottom) > view.top && Math.min(s.top, now.top) < view.bottom;
    if (plays) shifts.push([el, `${x - dx}px ${y - dy}px`]);
    if (depth < 8) [...el.children].forEach((c) => slide(c, plays ? x : dx, plays ? y : dy, depth + 1));
  };
  [...section.children].forEach((el) => { if (!el.classList.contains('m-leaving')) slide(el, 0, 0, 0); });
  const arriving = added.filter(showing);
  shifts.forEach(([el, from]) => el.animate([{ translate: from }, { translate: '0px 0px' }], move));
  arriving.forEach((el) => el.animate([{ opacity: 0, translate: '0px 8px' }, { opacity: 1, translate: '0px 0px' }], { ...move, delay: ms.instant, fill: 'backwards' }));

  const wash = (el: Element) => {
    const lit = { backgroundColor: WASH, boxShadow: `0 0 0 6px ${WASH}`, borderRadius: '2px' };
    el.animate([{ ...lit, offset: 0 }, { ...lit, offset: 0.4 }, { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent', borderRadius: '2px' }], { duration: window.MCU_MOTION.introHold, easing: ease.standard });
  };
  const later: Element[] = [...added.filter((el) => !showing(el)).map((el) => (el.matches(TEXT) ? el : el.querySelector('p, figcaption'))).filter((el): el is Element => !!el)];
  reworded.forEach((el) => {
    if (!showing(el)) { later.push(el); return; }
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms.slow, easing: ease.standard });
    wash(el);
  });
  if (!later.length) return;
  const seen = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { seen.unobserve(x.target); wash(x.target); } }), { root: page, rootMargin: '-10% 0px', threshold: 0.6 });
  later.forEach((el) => seen.observe(el));
}
