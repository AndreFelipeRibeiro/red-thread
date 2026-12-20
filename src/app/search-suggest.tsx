// @ts-nocheck — not yet converted. See docs/V4-PLAN.md §3.1 and the Notion
// ticket "Convert the app to TypeScript": this file is renamed and inside the
// type-checked project, but still has 47 errors under `strict`, almost all of
// them component props and callback parameters that need real types rather
// than `any`. Delete this line and type the file; the shared surface it reads
// is already typed in src/types/globals.d.ts, so the errors it reports are the
// real ones.
import React from 'react';
import ReactDOM from 'react-dom';
import { EARTHS, earthSpellings } from '../data/earths-data';
import { TURN_YEARS, sagaOfPhase } from '../data/eras-data';
import { NEXUS } from '../data/nexus-data';

// The suggestion list is on the design system since Notion "shadcn pass 5/5"
// (listed with `@source` in src/index.css): the menu's look (popover surface,
// ring, accent on the active row). It stays a listbox driven from the input
// (combobox keys, focus kept in the box). Hook classes kept: `ss-*`, `on`.

// Search input with suggestions (desktop toolbar and mobile app bar). From two
// characters it previews matching guides, actors, characters and titles under the box
// (an empty box lists the guides),
// matching names in every language. Picking an actor or character searches for
// that name; picking a title also opens its details. Typing without picking
// keeps today's free-text search. Combobox pattern: arrows move, Enter picks,
// Escape closes.

const SS_LIMIT = { guide: 2, actor: 4, character: 4, title: 4, earth: 4, era: 3, moment: 3 };
// Search's newer groups (Notion "Search: find Earths, eras, turning points,
// Nexus events and Sagas"): Earths, eras and Sagas, turning points and Nexus
// events. They match their names in every language, and Earths every way their
// number is written (1127, E1127, Earth 1127, Earth-1127, Terra-1127). They
// list after the titles, each under its own heading, and show a poster of the
// title that anchors them (an Earth: its reality's color).
const SS_PLACES = ['earth', 'era', 'moment'];

// Lower-case and strip accents, keeping the length so match offsets map back
// onto the displayed (NFC) name.
const ssFold = s => window.MCU_I18N.fold(s);

// 0: the name or one of its words starts with the query ("vinga" matches
// "Os Vingadores"), 1: it appears inside a word.
function ssScore(name, q) {
  const f = ssFold(name);
  const i = f.indexOf(q);
  if (i < 0) return null;
  return i === 0 || /[\s\-:'’(.]/.test(f[i - 1]) ? 0 : 1;
}

function ssBest(names, q) {
  let best = null;
  names.forEach(n => { const s = ssScore(n, q); if (s !== null && (best === null || s < best)) best = s; });
  return best;
}

// A string in every language, for matching (I18N.tr gives only the current one).
function ssAll(key) {
  const v = [];
  Object.values(window.MCU_LOCALES || {}).forEach(l => { const s = l && l.strings && l.strings[key]; if (typeof s === 'string') v.push(s); });
  return v;
}
const ssCap = s => s.charAt(0).toUpperCase() + s.slice(1);

function ssPlaces(q) {
  const I = window.MCU_I18N, tr = I.tr, out = [];
  const byStory = window.TITLES.slice().sort((a, b) => a.chronOrder - b.chronOrder);
  const byRelease = window.TITLES.slice().sort((a, b) => a.release.localeCompare(b.release));
  const byId = id => window.TITLES.find(t => t.id === id);
  // A year names a turning point or a Nexus event only when typed in full.
  const year = y => (/^\d{4}$/.test(q) ? [String(y)] : []);
  // Earths: lane Earths list their own titles, visited Earths the titles that
  // visit them or bring people from them, Earth-1127 the cut it's seen in.
  EARTHS.forEach((e, ord) => {
    const names = ssAll('reality.' + e.id).concat(e.number ? earthSpellings(e.number) : []);
    if (e.id === '616' || e.id === 'tva') names.push(...ssAll('lanes.sub.' + e.id));
    const s = ssBest(names, q);
    if (s === null) return;
    let own = [], sub = '';
    if (e.screen) {
      const t = byId(e.screen.title), ed = t && (t.editions || []).find(x => x.id === e.screen.edition);
      if (t) own = [t];
      if (t && ed) sub = tr('earth.onScreen') + ' · ' + tr('suggest.cut', { title: I.titleName(t), name: ed.name[I.lang] || ed.name.en });
    } else if (e.lane) {
      own = byStory.filter(t => (t.reality || '616') === e.id);
      sub = ssCap(tr('lanes.sub.' + e.id));
    } else {
      own = byStory.filter(t => (t.crossings || []).some(c => c.reality === e.id));
      const meets = own.length && own[0].crossings.find(c => c.reality === e.id).kind === 'meets';
      sub = tr(meets ? 'suggest.peopleIn' : 'suggest.visitedIn', { titles: own.map(t => I.titleName(t)).join(', ') });
    }
    if (!own.length) return;
    out.push({ kind: 'earth', key: 'e:' + e.id, id: e.id, earth: e, label: ssCap(tr('reality.' + e.id)), sub, title: own[0], score: s, n: own.length, ord });
  });
  const SE = window.MCU_storyEras;
  if (!SE) return out;
  // Eras (Story order) and Marvel's Sagas (Release date).
  SE.eras.forEach((_, i) => {
    const s = ssBest(ssAll('era.' + i).concat(ssAll('era.short.' + i), ssAll('era.label')), q);
    if (s === null) return;
    const own = byStory.filter(t => SE.eraOfTitle(t) === i);
    if (own.length) out.push({ kind: 'era', key: 'r:' + i, era: i, label: SE.name(i), sub: SE.years(i), title: own[0], score: s, n: own.length, ord: i });
  });
  [1, 2, 3].forEach(sg => {
    const s = ssBest(ssAll('saga.' + sg), q);
    if (s === null) return;
    const own = byRelease.filter(t => sagaOfPhase(t.phase) === sg);
    if (!own.length) return;
    const ps = own.map(t => t.phase), from = Math.min(...ps), to = Math.max(...ps);
    out.push({ kind: 'era', key: 's:' + sg, saga: sg, phases: [...new Set(ps)].sort((a, b) => a - b).join(','), label: tr('saga.' + sg), sub: tr('saga.phases', { from, to, n: from === to ? 1 : 2 }), title: own[0], score: s, n: own.length, ord: 10 + sg });
  });
  // Turning points, with the title just after each; the multiverse opens is
  // a Nexus event too (Loki season 1, same year), so it is one row.
  const merged = {};
  SE.turns.forEach((ids, n) => {
    if (!ids || !TURN_YEARS[n]) return;
    const y = TURN_YEARS[n];
    const ev = ids.map(id => NEXUS[id]).find(x => x && x.year === y);
    if (ev) merged[ev.id] = true;
    const names = ssAll('era.turn.' + n).concat(year(y), ssAll('suggest.turn').map(x => x.replace(/ · \{year\}/, '')), ev ? ssAll('nexus.label') : []);
    const s = ssBest(names, q);
    if (s === null) return;
    const after = byStory.find(t => SE.eraOfTitle(t) >= n);
    if (after) out.push({ kind: 'moment', key: 'm:t' + n, turn: n, nexus: ev ? ev.id : null, label: tr('era.turn.' + n), sub: tr(ev ? 'suggest.turnNexus' : 'suggest.turn', { year: y }), title: after, score: s, n: 0, ord: y * 10 + 1 });
  });
  Object.values(NEXUS).forEach(ev => {
    if (merged[ev.id]) return;
    const s = ssBest(ssAll(ev.label).concat(ssAll('nexus.label'), year(ev.year)), q);
    const t = byId(ev.id);
    if (s !== null && t) out.push({ kind: 'moment', key: 'm:n' + ev.id, nexus: ev.id, label: ssCap(tr(ev.label)), sub: tr('nexus.row', { year: ev.year }), title: t, score: s, n: 0, ord: ev.year * 10 });
  });
  return out;
}

function ssBuild(query) {
  const I = window.MCU_I18N;
  const q = ssFold(query.trim());
  // An empty, focused box offers the guides, the way to find them without
  // knowing their names.
  if (!q) return (window.GUIDES || []).map(g => ({ kind: 'guide', key: 'g:' + g.id, id: g.id, guide: g, label: window.MCU_GUIDE.name(g), score: 0, n: 0 }));
  if (q.length < 2) return [];
  const titlesOf = {};
  window.TITLES.forEach(t => t.cast.forEach(c => { (titlesOf[c] = titlesOf[c] || new Set()).add(t.id); }));
  // What picking a character lights: its whole identity (Captain Carter takes
  // in Peggy Carter's titles), so the row's count matches the cards.
  const primeOf = (id) => (window.CHARACTERS[id] && window.CHARACTERS[id].prime) || id;
  const identityTitles = {};
  window.TITLES.forEach(t => t.cast.forEach(c => { const p = primeOf(c); (identityTitles[p] = identityTitles[p] || new Set()).add(t.id); }));
  // Built per title, not per character, because a part can change hands: Rhodes
  // is Terrence Howard in Iron Man and Don Cheadle after it, so searching
  // either name has to return that performer's own titles and no others.
  const actors = {};
  window.TITLES.forEach(t => t.cast.forEach(id => {
    if (!window.CHARACTERS[id]) return;
    const name = window.MCU_credit(t, id);
    const a = actors[name] || (actors[name] = { name, chars: [], titles: new Set() });
    if (a.chars.indexOf(id) === -1) a.chars.push(id);
    a.titles.add(t.id);
  }));
  const out = [];
  // Guides match their full and short names in every language ("doomsday",
  // "aranha"); picking one opens it.
  (window.GUIDES || []).forEach(g => {
    const names = [].concat(Object.values(g.name || {}), Object.values(g.short || {}));
    const s = ssBest(names, q);
    if (s !== null) out.push({ kind: 'guide', key: 'g:' + g.id, id: g.id, guide: g, label: window.MCU_GUIDE.name(g), score: s, n: 0 });
  });
  Object.values(actors).forEach(a => {
    const s = ssScore(a.name, q);
    if (s !== null) out.push({ kind: 'actor', key: 'a:' + a.name, label: a.name, score: s, n: a.titles.size, chars: a.chars });
  });
  // A part that changed hands gets one row per performer, so searching the
  // character's own name finds Edward Norton's Banner as well as Mark
  // Ruffalo's — not just the default. They stay character rows (same heading,
  // same shape); the performer is what the row names underneath. Picking one
  // pins the whole character and starts on that performer's first title, so
  // the run stays grouped in the stepper. The count on the row is still the
  // performer's own, which is the part worth telling apart.
  // A variant from another reality (the Raimi and Webb Peter Parkers) is its
  // own result, named as the character, with its performer, its reality and
  // its own titles; the character it is a variant of names the Sacred
  // Timeline, so the three read apart (Notion "Reality marks across the
  // app"). Picking a variant still pins the whole identity.
  const hasVariants = (id) => Object.values(window.CHARACTERS).some(c => c.prime === id && c.reality);
  Object.keys(window.CHARACTERS).forEach(id => {
    if (!titlesOf[id]) return;
    const s = ssBest(I.charNames(id), q);
    if (s === null) return;
    const c = window.CHARACTERS[id];
    if (c.reality) {
      out.push({ kind: 'character', key: 'c:' + id, id, label: I.charName(c.prime), actor: c.actor, reality: c.reality, score: s, n: titlesOf[id].size });
      return;
    }
    const reality = hasVariants(id) ? '616' : null;
    const roster = window.MCU_creditRoster()[id] || [];
    if (roster.length < 2) {
      out.push({ kind: 'character', key: 'c:' + id, id, label: I.charName(id), reality, score: s, n: identityTitles[primeOf(id)].size });
      return;
    }
    roster.forEach(r => out.push({
      kind: 'character', key: 'c:' + id + '|' + r.name, id, label: I.charName(id),
      actor: r.name, reality, score: s, n: r.n,
    }));
  });
  window.TITLES.forEach(t => {
    const s = ssBest(I.titleNames(t), q);
    if (s !== null) out.push({ kind: 'title', key: 't:' + t.id, id: t.id, title: t, label: I.titleName(t), score: s, n: 0, year: t.year });
  });
  out.push(...ssPlaces(q));
  // People: best match, then most titles. Titles: best match, then release
  // order. Earths, eras and moments: best match, then their own order.
  const rank = (a, b) => a.score - b.score || (a.kind === 'title' ? a.year - b.year : a.ord != null ? a.ord - b.ord : b.n - a.n) || I.compare(a.label, b.label);
  const people = ['guide', 'actor', 'character'].flatMap(kind => out.filter(o => o.kind === kind).sort(rank).slice(0, SS_LIMIT[kind]));
  const places = SS_PLACES.flatMap(kind => out.filter(o => o.kind === kind).sort(rank).slice(0, SS_LIMIT[kind]));
  // Titles get the room the others don't use, up to eight rows in all.
  const titles = out.filter(o => o.kind === 'title').sort(rank).slice(0, Math.max(SS_LIMIT.title, 8 - people.length - places.length));
  return people.concat(titles, places);
}

// Bold the matched part; when the shown name matched only in another language,
// show it plain.
function SsLabel({ text, query }) {
  const q = ssFold(query.trim());
  const i = ssFold(text).indexOf(q);
  if (!q || i < 0) return text;
  return <>{text.slice(0, i)}<b>{text.slice(i, i + q.length)}</b>{text.slice(i + q.length)}</>;
}

function SsThumb({ item }) {
  const media = window.MEDIA;
  const [failed, setFailed] = React.useState(false);
  if (item.kind === 'earth') return <span className="ss-thumb flex size-8 flex-none items-center justify-center rounded-full bg-muted"><span className="size-3 rounded-full" style={{ background: window.realityColor(item.id) }}/></span>;
  if (item.kind === 'title' || item.kind === 'era' || item.kind === 'moment') return <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover poster h-9 w-6 rounded-xs bg-muted"><window.PosterArt title={item.title}/></span>;
  if (item.kind === 'guide') return <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover guide size-8 rounded-full"><window.GuideArt guide={item.guide} size={32} round/></span>;
  const id = item.kind === 'actor' ? item.chars[0] : item.id;
  const c = window.CHARACTERS[id] || {};
  // A row naming a specific performer shows that performer's face, so the
  // recast rows are told apart by more than their text.
  const url = item.actor ? window.performerPortrait(item.actor, id) : (() => {
    const path = media && media.actors && media.actors[id];
    return path && (window.mediaURL ? window.mediaURL('a', id, media.profile_base + path) : media.profile_base + path);
  })();
  return (
    <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover face size-8 rounded-full" style={{ background: c.color || '#555' }}>
      {url && !failed ? <img src={url} alt="" loading="lazy" onError={() => setFailed(true)}/> : <span aria-hidden="true">{c.initials}</span>}
    </span>
  );
}

// `portalTo` (optional element) renders the list there instead of beside the
// input: the mobile box is too small to anchor it, so it spans the search row.
// `onSubmit` (optional) is Enter with no suggestion highlighted: it gets the
// typed text and returns true when it acted on it (on Guides, where there is
// nothing to filter, it opens Titles with that search: Notion "Search: Enter
// on the Guides page does nothing"). Anywhere else the text keeps filtering
// as you type and Enter does nothing more.
function SearchInput({ value, onChange, onPickTitle, onPickPerson, onSubmit, placeholder, ariaLabel, portalTo }) {
  const I = window.MCU_I18N;
  const { tr, lang } = window.useI18n();
  const [focused, setFocused] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const inputRef = React.useRef(null);
  const listId = React.useId();
  const items = React.useMemo(() => ssBuild(value), [value, lang]);
  const open = focused && !dismissed && items.length > 0;
  React.useEffect(() => { setActive(-1); }, [value]);

  const pick = (item, viaKeyboard = false) => {
    // Guides and characters keep the typed text too, like titles (Andre,
    // 2026-12-07: "The search field is still clearing out here when I select
    // a result from its dropdown").
    if (item.kind === 'guide' && window.MCU_openGuide) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      // From search: an open guide is left with the toast's way back (app.tsx).
      window.MCU_openGuide(item.id, null, { fromSearch: true });
      return;
    }
    // A character (or an actor who plays one) opens the character view, with
    // its stepper, instead of becoming a text search; the box keeps the text.
    if ((item.kind === 'actor' || item.kind === 'character') && onPickPerson && onPickPerson(item, { viaKeyboard })) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      return;
    }
    // An Earth, era, Saga, turning point or Nexus event goes where
    // MCU_searchGo takes it (app.tsx). The box clears: unlike a title's name,
    // the typed text ("blip", "838") would filter the destination away.
    if (SS_PLACES.indexOf(item.kind) !== -1) {
      if (window.MCU_searchGo && window.MCU_searchGo(item)) {
        onChange('');
        if (inputRef.current) inputRef.current.blur();
      }
      setDismissed(true);
      setActive(-1);
      return;
    }
    // Picking a title NAVIGATES to it rather than filtering by its name: the
    // box keeps what was typed, never the title's name, which would narrow
    // the canvas to that one title. The search stays (Andre, 2026-12-07: "I
    // don't think the search bar should clear"), and the title opens
    // selected.
    // Typing text and not picking still filters, exactly as before, and the
    // phase, type and collection filters are left alone either way.
    if (item.kind === 'title' && onPickTitle) {
      onPickTitle(item.id);
      // Details open now: let go of the box (and the phone keyboard).
      if (inputRef.current) inputRef.current.blur();
    } else {
      onChange(item.label);
    }
    setDismissed(true);
    setActive(-1);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { if (open) { e.preventDefault(); setDismissed(true); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      setDismissed(false);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      // Cycle through the options and back to the box itself (-1).
      setActive(i => {
        const next = i + step;
        if (next >= items.length) return -1;
        if (next < -1) return items.length - 1;
        return next;
      });
      return;
    }
    if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); pick(items[active], true); return; }
    // No title matches the text but a suggestion does ("earth", "blip"): the
    // canvas is left alone (app.tsx, searchElsewhere), so Enter picks the top
    // suggestion (Andre, 2026-12-13: "Yes, do that").
    if (e.key === 'Enter' && value.trim() && window.MCU_searchElsewhere && items.length) { e.preventDefault(); pick(items[0], true); return; }
    if (e.key === 'Enter' && onSubmit && value.trim() && onSubmit(value)) {
      e.preventDefault();
      // The results take over: let go of the box (and the phone keyboard).
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
    }
  };
  const secondary = (item) => {
    if (item.kind === 'guide') return `${window.MCU_GUIDE.kind(item.guide)} · ${window.MCU_GUIDE.size(item.guide)}`;
    if (SS_PLACES.indexOf(item.kind) !== -1) return item.sub;
    if (item.kind === 'actor') return tr('suggest.as', { names: item.chars.map(id => I.charName(id)).join(', ') });
    // A character with variants names its reality on every row, the Sacred
    // Timeline included; the dot alone carries the color.
    if (item.kind === 'character') {
      const who = item.actor || window.MCU_creditRoster()[item.id][0].name;
      return item.reality ? <><span className="truncate">{who}</span><window.RealityTag reality={item.reality} always muted className="flex-none"/></> : who;
    }
    // A title from another reality names it (and nothing on the Sacred Timeline).
    return <><span className="truncate">{`${tr('type.' + item.title.type + '.one')} · ${item.year}`}</span><window.RealityTag title={item.title} className="flex-none"/></>;
  };

  let lastKind = null;
  const pop = open ? (
    <ul className="ss-pop absolute top-[calc(100%+6px)] left-0 z-80 m-0 max-h-[min(60vh,520px)] w-full max-w-[520px] min-w-80 list-none overflow-y-auto rounded-md bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-foreground/10 in-[.m-searchrow]:max-w-none in-[.m-searchrow]:min-w-0" id={listId} role="listbox" aria-label={tr('suggest.label')}>
      {items.map((item, i) => {
        const head = item.kind !== lastKind ? tr('suggest.' + item.kind + 's') : null;
        lastKind = item.kind;
        return (
          <React.Fragment key={item.key}>
            {head && <li className="ss-head px-2 py-1.5 text-label font-medium text-muted-foreground" role="presentation">{head}</li>}
            <li id={`${listId}-${i}`} role="option" aria-selected={i === active} data-kind={item.kind}
              className={`ss-item flex min-h-[max(44px,2.75rem)] cursor-pointer items-center gap-2.5 rounded-sm px-2 py-[5px]${i === active ? ' on bg-accent text-accent-foreground' : ''}`}
              onMouseDown={e => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(item)}>
              <SsThumb item={item}/>
              <span className="ss-text flex min-w-0 flex-1 flex-col">
                <span className="ss-main truncate text-body text-(--dim) [&_b]:font-bold [&_b]:text-foreground"><SsLabel text={item.label} query={value}/></span>
                <span className="ss-sub flex min-w-0 items-center gap-1.5 truncate text-caption text-muted-foreground">{secondary(item)}</span>
              </span>
              {item.kind !== 'title' && item.kind !== 'guide' && item.kind !== 'moment' && <span className="ss-count flex-none text-caption tabular-nums text-muted-foreground">{tr('header.count', { n: item.n })}</span>}
            </li>
          </React.Fragment>
        );
      })}
    </ul>
  ) : null;
  return (
    <>
      <input ref={inputRef} value={value} placeholder={placeholder} aria-label={ariaLabel}
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={e => { onChange(e.target.value); setDismissed(false); }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={onKeyDown}/>
      {portalTo ? ReactDOM.createPortal(pop, portalTo) : pop}
    </>
  );
}
window.SearchInput = SearchInput;
// Whether the text finds anything but titles (an Earth, an era, a guide, a
// person): app.tsx leaves the canvas alone when no title matches but this
// does.
window.MCU_searchSuggests = (q) => ssBuild(q).some(x => x.kind !== 'title');

// Exported so the shared `window` surface can be typed from the real
// implementations rather than a second, drifting copy of their signatures
// (src/types/globals.d.ts). The window publication above stays: it is what
// every reader and 15 of the QA checks still use. docs/V4-PLAN.md §5.3.
export { SearchInput };
