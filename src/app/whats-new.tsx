import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeftIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

// What's new (Notion "What's new: a changelog in the app, starting with V1 to
// V5"): what each major release brought, in plain words for visitors (not the
// repo's CHANGELOG.md, which is for us). Opened from About, in place of its
// content (Back, Escape or × step back to About, one layer per press). Newest
// first; a minor release can add a line under the current version.
//
// The copy is the ticket's draft from the git tags and CHANGELOG.md, for
// Andre to edit. Version 1 waits for his date and lines.

type Localized = { en: string; 'pt-BR': string };
export type Release = { version: number; month: string; items: Localized[] };

export const RELEASES: Release[] = [
  { version: 7, month: '2026-12', items: [
    { en: "27 more titles in the MCU: Netflix's six Marvel series and the five Marvel One-Shots, now that Marvel lists them on its official timeline, plus Agents of S.H.I.E.L.D. and Agent Carter. Each season is its own title. They start as unseen, so your progress may go down until you mark the ones you've watched",
      'pt-BR': 'Mais 27 títulos no MCU: as seis séries da Marvel na Netflix e os cinco curtas Marvel One-Shot, agora que a Marvel os inclui na sua linha do tempo oficial, além de Agentes da S.H.I.E.L.D. e Agente Carter. Cada temporada é um título. Eles entram como não vistos, então seu progresso pode diminuir até você marcar os que já assistiu' },
    { en: "Explainers, a new way to understand Marvel: in-depth reads on the big questions, from The Multiverse, explained and A comprehensive guide to Marvel's Earths to Every Spider-Man and Every Loki in the MCU, all on a page of their own, plus a new Guides page with Collections",
      'pt-BR': 'Explicativos, um novo jeito de entender a Marvel: leituras a fundo sobre as grandes perguntas, de O Multiverso, explicado e Um guia completo das Terras da Marvel a Todos os Homens-Aranha e Todos os Lokis do MCU, todos numa página só deles, além de uma nova página de Guias com Coleções' },
    { en: "Marvel beyond the MCU: every film, series and character, from the 1977 Hulk series to Fox's X-Men and Sony's Spider-Man, gets its own page showing where it meets the MCU, plus the complete guide to all of them",
      'pt-BR': 'A Marvel além do MCU: cada filme, série e personagem, da série do Hulk de 1977 aos X-Men da Fox e ao Homem-Aranha da Sony, ganha uma página que mostra onde encontra o MCU, além do guia completo de todos eles' },
    { en: "Whole studio lines at a glance: open Fox's X-Men or the Spider-Verse as a stack of posters, and find any of it straight from search",
      'pt-BR': 'Linhas de estúdio inteiras num relance: abra os X-Men da Fox ou o Aranhaverso como uma pilha de pôsteres, e encontre tudo direto na busca' },
    { en: "Watch without spoilers: in First watch, guides and Explainers keep the surprises until you've seen the titles, and Rewatching shows everything",
      'pt-BR': 'Assista sem spoilers: em Primeira vez, guias e Explicativos guardam as surpresas até você ver os títulos, e Revendo mostra tudo' },
  ] },
  { version: 6, month: '2026-12', items: [
    { en: 'The Multiverse on computers and phones: every Earth and timeline in its own lane, and every title names the reality it happens in, from the Sacred Timeline to What If…?',
      'pt-BR': 'O Multiverso no computador e no celular: cada Terra e linha do tempo na sua própria faixa, e cada título diz em que realidade se passa, da Linha do Tempo Sagrada a What If…?' },
    { en: 'Story eras, from First heroes to After Secret Wars, with the turning points between them, like The Snap, and the Sagas over the Phases',
      'pt-BR': 'Eras da história, de Primeiros heróis a Depois de Guerras Secretas, com os pontos de virada entre elas, como O Estalo, e as Sagas acima das Fases' },
    { en: 'Nexus events where the timeline branches, and Video Snippets: official clips of turning points and Nexus events, with sound and full screen',
      'pt-BR': 'Eventos Nexus onde a linha do tempo se ramifica, e Trechos em vídeo: cenas oficiais dos pontos de virada e dos eventos Nexus, com som e tela cheia' },
    { en: 'Time in the story along the bottom of the screen, and dashed lines to follow a story where it crosses into another reality',
      'pt-BR': 'O tempo na história na parte de baixo da tela, e linhas tracejadas para seguir uma história quando ela passa para outra realidade' },
    { en: 'Filters in three parts, When, Where and What: Phases and eras under When, every reality under Where',
      'pt-BR': 'Filtros em três partes, Quando, Onde e O quê: fases e eras em Quando, cada realidade em Onde' },
    { en: 'Search finds Earths, eras, Sagas, turning points and Nexus events, and you can search from inside a guide and come back to it',
      'pt-BR': 'A busca encontra Terras, eras, Sagas, pontos de virada e eventos Nexus, e dá para buscar de dentro de um guia e voltar a ele' },
    { en: "Every guide says who it's for and what it covers, and every title shows where it fits in Story order and lists its turning points",
      'pt-BR': 'Cada guia diz para quem é e o que cobre, e cada título mostra onde se encaixa na ordem da história e lista seus pontos de virada' },
    { en: 'Every official release: I Am Groot, the specials from Werewolf by Night to The Punisher: One Last Kill, and what comes after Secret Wars: X-Men, Ghost Rider and Black Panther 3',
      'pt-BR': 'Todos os lançamentos oficiais: Eu Sou Groot, os especiais de Lobisomem na Noite a O Justiceiro: Uma Última Morte, e o que vem depois de Guerras Secretas: X-Men, Motoqueiro Fantasma e Pantera Negra 3' },
  ] },
  { version: 5, month: '2026-11', items: [
    { en: 'Three places to go: Connections, Titles and Guides, with a bottom bar on phones',
      'pt-BR': 'Três lugares para ir: Conexões, Títulos e Guias, com uma barra embaixo no celular' },
    { en: "26 guides to follow, from the Infinity Saga to before Secret Wars, with Up next from the guide you're following",
      'pt-BR': '26 guias para seguir, da Saga do Infinito até antes de Guerras Secretas, com o A seguir vindo do guia que você segue' },
    { en: "Title details redone: cast, connections, where to watch and the guides a title is in, plus following a character's trail",
      'pt-BR': 'Detalhes do título refeitos: elenco, conexões, onde assistir e os guias em que o título está, além de seguir a trilha de um personagem' },
    { en: 'How long every title runs, and how much of a guide is left',
      'pt-BR': 'A duração de cada título, e quanto falta de um guia' },
    { en: 'New sort and filters, swipe to mark a title seen on phones, and a light mode designed on purpose',
      'pt-BR': 'Nova ordenação e filtros, deslizar para marcar um título como visto no celular, e um modo claro pensado de propósito' },
  ] },
  { version: 4, month: '2026-11', items: [
    { en: 'A new name, Red Thread, and a new home at redthread.tv',
      'pt-BR': 'Um novo nome, Red Thread, e um novo endereço: redthread.tv' },
    { en: 'A new look, built on a proper design system',
      'pt-BR': 'Um visual novo, construído sobre um design system de verdade' },
    { en: 'Light, dark and automatic themes, and a text size setting',
      'pt-BR': 'Temas claro, escuro e automático, e um ajuste de tamanho do texto' },
    { en: 'Share a title, a character or a guide, with its own preview card',
      'pt-BR': 'Compartilhe um título, um personagem ou um guia, com um card de prévia próprio' },
    { en: 'The newly announced Avengers: Doomsday cast added to the catalog',
      'pt-BR': 'O elenco recém-anunciado de Vingadores: Doomsday no catálogo' },
  ] },
  { version: 3, month: '2026-10', items: [
    { en: 'Sign in with Google to keep your list on every device',
      'pt-BR': 'Entre com o Google para ter sua lista em todos os seus aparelhos' },
    { en: "Mark what you've seen, keep a Watchlist and see your progress by phase",
      'pt-BR': 'Marque o que já viu, monte sua lista para assistir e veja seu progresso por fase' },
    { en: 'Up next, curated watch guides and "What have you seen?"',
      'pt-BR': 'A seguir, guias para assistir e "O que você já viu?"' },
    { en: 'Where to watch, by country',
      'pt-BR': 'Onde assistir, por país' },
    { en: 'English and Portuguese, and story order alongside release order',
      'pt-BR': 'Inglês e português, e a ordem da história ao lado da ordem de lançamento' },
  ] },
  { version: 2, month: '2026-08', items: [
    { en: 'The connections canvas: every title as a card, linked by the characters they share',
      'pt-BR': 'O mapa de conexões: cada título é um card, ligado aos outros pelos personagens em comum' },
    { en: '64 titles with character variants and cast, posters and cast photos from TMDB',
      'pt-BR': '64 títulos com variantes de personagens e elenco, pôsteres e fotos do elenco do TMDB' },
    { en: 'Search by character or actor; Grid, List and Spatial views',
      'pt-BR': 'Busca por personagem ou ator; visualizações em grade, lista e espacial' },
  ] },
];

/** "November 2026", in the current language. */
export function releaseMonth(month: string, lang: string): string {
  const [y, m] = month.split('-').map(Number);
  const s = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function WhatsNew({ titleId, onBack }: { titleId?: string; onBack: () => void }) {
  const { tr, lang } = window.useI18n();
  const headRef = React.useRef<HTMLHeadingElement>(null);
  // Arriving here moves focus to the heading, so screen readers say where
  // they are and Tab carries on from the top.
  React.useEffect(() => { headRef.current?.focus(); }, []);
  const L = (x: Localized) => x[lang as keyof Localized] || x.en;
  return (
    <div className="about whats-new text-body text-foreground">
      <Button variant="ghost" size="sm" className="wn-back -ml-2 gap-1 px-2 text-muted-foreground" onClick={onBack}>
        <ChevronLeftIcon aria-hidden="true"/>{tr('about.title')}
      </Button>
      <h2 id={titleId} ref={headRef} tabIndex={-1} className="about-title mt-2 text-title leading-tight font-semibold tracking-tight outline-none in-[.about-dialog]:text-display-sm">{tr('news.title')}</h2>
      <ol className="wn-list mt-4 flex flex-col">
        {RELEASES.map((r, i) => (
          <li key={r.version} className={cn('wn-release py-4', i > 0 && 'border-t')}>
            <h3 className="wn-version flex flex-wrap items-baseline gap-x-2 text-heading font-semibold">
              {tr('news.version', { n: r.version })}
              <span className="text-label font-normal text-muted-foreground">{releaseMonth(r.month, lang)}</span>
              {i === 0 && <span className="wn-current rounded-full bg-(--brand)/10 px-2 py-0.5 text-caption font-semibold text-(--brand-text)">{tr('news.current')}</span>}
            </h3>
            <ul className="mt-2 flex flex-col gap-1.5 text-body leading-snug text-muted-foreground">
              {r.items.map((it, j) => <li key={j} className="relative max-w-[60ch] pl-4 text-pretty before:absolute before:top-[.6em] before:left-1 before:size-[5px] before:rounded-full before:bg-muted-foreground/50 before:content-['']">{L(it)}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
