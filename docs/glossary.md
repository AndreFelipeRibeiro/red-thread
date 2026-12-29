# Glossary

One name per idea, in every label, tooltip, accessible name, toast, guide,
ticket and doc. When a string says one of these ideas, it uses the name in
the **Use** column, in that language; the **Not** column lists names that
have been used for the same idea and must not come back. A short form
appears only where the table names one (a tight control), never as a
second name in running text. A new idea that
visitors will see gets its row here in the same change that names it.

Written for Notion "Write a glossary and use one name per idea"
(2026-11-16). The section names were decided in Notion "Rename the
top-level sections: Connections / Titles (or Lists) / Guides" (2026-11-15);
the Portuguese "Quero ver" by Andre on 2026-11-16.

## Sections

| Idea | Use (English) | Use (Portuguese) | Not |
| --- | --- | --- | --- |
| The canvas of linked title cards | Connections | Conexões | Explore, Spatial (internal and code name only), Map |
| Red Thread described in one line, off-site and in the site's description (Findability 11, 2026-11-26) | An interactive map of how every Marvel film and series connects | Um mapa interativo de como cada filme e série da Marvel se conecta | Other wordings in listings and bios. "Map" describes the product here only; the canvas is still Connections |
| The list of every title | Titles | Títulos | My list, Lists, Library |
| Curated viewing orders | Guides (one: a guide) | Guias | Paths, Playlists |
| An illustrated read on the Guides page that explains one idea of the MCU, with its titles and characters linked (Notion "A multiverse explainer guide", 2026-12-14; `explainer.*`, `guide.explainers`) | Explainers (one: an explainer); "Explainer · 8 min read" | Explicativos (um explicativo); "Explicativo · 8 min de leitura" | Article, Essay, Deep dive, a guide (an explainer is not a viewing order) |
| The day an explainer came out (Every Loki, Round 4, approved 2026-12-20; `explainer.published`, `explainer.minutesDate`): a line of its own in the hero, and after the read time on tiles and cards | "Published December 21, 2026" · "6 min read · Dec 21, 2026" | "Publicado em 21 de dezembro de 2026" · "6 min de leitura · 21 Dez. 2026" | Posted, Released (a film's word), Updated (only after a major update) |
| The eleven Lokis of Every Loki in the MCU (approved in English 2026-12-20; pt wording for Andre to check, no official Brazilian name found for Boastful Loki) | The original Loki · The TVA Loki · Sylvie · Classic Loki · Kid Loki · Boastful Loki · Alligator Loki · President Loki · The Loki who rules Earth · Frost Giant Loki · Prince Loki of 1602 | O Loki original · O Loki da AVT · Sylvie · Loki Clássico · Loki Criança · Loki Fanfarrão · Loki Jacaré · Presidente Loki · O Loki que governa a Terra · Loki Gigante de Gelo · Príncipe Loki de 1602 | The 2012 Loki (as his name on this page; the Nexus event keeps "the 2012 Loki escapes") |
| Where an Earth's number comes from, on Every Earth (Explorations "Every Earth · Round 2", approved 2026-12-23; `explainer.earths.kind.*`; pt wording approved by Andre, 2026-12-25) | On screen · Film’s makers · Comics and books · No number | Na tela · De quem fez o filme · Quadrinhos e livros · Sem número | Marvel's wiki and fans, Fan-numbered |
| An Earth's facts on Every Earth (same approval; `explainer.earths.fact.*`; pt wording approved by Andre, 2026-12-25) | Who lives there · Who works there · See it in · Where it meets the MCU · The number | Quem vive lá · Quem trabalha lá · Onde ver · Onde encontra o MCU · O número | |
| The seven kinds of magic in How magic works in the MCU (Explorations "44 · Magic · Round 7", approved in English 2026-12-27; `src/data/magic-data.ts`; pt approved 2026-12-27) | The mystic arts · Dark magic · Witchcraft · Chaos magic · Asgardian magic · Necromancy · Divine magic. An object that holds magic is a relic, not a kind | As artes místicas · Magia sombria · Bruxaria · Magia do caos · Magia asgardiana · Necromancia · Magia divina. Um objeto que guarda magia é uma relíquia | Black magic, Schools of magic, Magic types; "Eldritch magic" |
| Other words in How magic works in the MCU (Notion "In depth: Witches, sorcerers and other magic in the MCU", V7 Batch 10; `src/data/magic-data.ts`; both languages approved 2026-12-28) | Sorcerer Supreme · Dreamwalking · incursion | Mago Supremo · Dreamwalking (kept in English) · incursão | |
| Every Spider-Man in the MCU, told person by person (Explorations "Every Spider-Man · Round 4", 2026-12-28; `src/data/explainers-data.ts`; both languages approved by Andre, 2026-12-28) | Webs · Shows him the way · What changed · Follow him here · His own films, outside the MCU · Spider-People | Teias · Quem mostra o caminho · O que mudou · Vêm atrás dele · Os filmes dele, fora do MCU · Pessoas-Aranha | Studio line rows on this page; "visitor" under a name |
| What an Explainer adds to a card, a person, an Earth or a note once a title is Seen (`explainer.moreAfter`; Explorations "Show it · Round 1", A, 2026-12-27; pt approved by Andre, 2026-12-28) | More after, then the title and "Show it" | Mais depois de, then the title and "Mostrar" | Hidden, Locked, Spoilers below |
| What an Explainer leaves out altogether until a title is Seen, named by what it is (`explainer.opens.*`; same approval; Andre to approve the pt) | A clip · A photo · A note · One more person · A little more here; "Opens once you mark … as Seen." | Um vídeo · Uma foto · Uma nota · Mais uma pessoa · Um pouco mais aqui; "Abre quando você marcar … como visto." | More in this chapter (until 2026-12-27) |
| Opening Earth-1438 before Avengers: Doomsday is Seen, on this visit only (Andre, 2026-12-20 and 2026-12-23; `explainer.earths.show`) | Show it; the entry "stays folded" | Mostrar; "fica fechado" | Reveal, Unlock |
| Every guide by kind (Stories, Characters, Teams, Corners of the universe), on its own page behind the Guides page's "See all" (`guide.collections`). Not the visitor's Seen and Watchlist, which stay "the collection" below | Collections | Coleções | All guides, Library, My collection |
| A search pick or Enter closes the open guide and lands on the pick in the full view; the toast offers the way back to the same stop (Notion "Search inside a guide or the ring", 2026-12-07; `toast.leftGuide`, `toast.backToGuide`) | Left {guide} · Back to the guide | Você saiu do guia {guide} · Voltar ao guia | Exit, Quit, Return to guide |
| A search pick (a title, another character or performer) or Enter unpins the character; the toast offers the way back to the same title (Notion "Search inside a guide or the ring", 2026-12-07; `toast.leftChar`, `toast.backToChar`) | Left {name}'s titles · Back to their titles | Você saiu dos títulos de {name} · Voltar aos títulos | Unpinned, Return to character |
| The phone trail's button (a cast member's titles on one line, opened from the cast; phones only, since desktop pins on the cast click). It pins the character in Titles and in Connections alike, so one label (Notion "A character from the cast opens the same view everywhere", 2026-12-12; `trail.pin`) | Follow {name}'s steps | Seguir os passos de {name} | See on canvas, Highlight in Titles (one per view, passed over); More about this character (promises a panel phones don't have) |
| Go from a title to its place on the canvas | See connections | Ver conexões | Show in Explore, Open in Spatial |
| The button under a selected title's ring that draws its lines to the outer circles, and puts them away again (Notion "Connections: a capped ring", 2026-11-29) | +N more · Show fewer | +N outros · Mostrar menos | Show all, See more, Expand |
| A phase's line in the canvas's overview below 40% zoom: "Phase 3", then "11 titles · 2016–2019", over every title's poster; its button reads "Zoom in to its titles" to a screen reader (Notion "Connections: zoom levels", Round 5, 2026-11-29). In docs and Figma: the overview, Phase line, Mini card | 6 titles · 2008–2012 · Zoom in to its titles | 6 títulos · 2008–2012 · Aproximar para ver os títulos | Cluster, group, stack |
| The first visit's welcome and its two buttons (Notion "Welcome: two ways in (Connections, Guides and Explainers) and no tour", 2026-12-26; `welcome.explore`, `welcome.guides`, `settings.showWelcome`) | the welcome; Explore connections; Browse Guides and Explainers; Show the welcome again | as boas-vindas; Explorar conexões; Ver guias e explicativos; Mostrar as boas-vindas de novo | Show me around, Skip, I'll explore, welcome tour |
| The first visit's five steps on one card (Notion "First visit", 2026-11-27; off since 2026-12-26) | the tour; Show me around; Skip tour | o tour; Fazer o tour; Pular tour | walkthrough, onboarding, tutorial |

## A title and the collection

| Idea | Use (English) | Use (Portuguese) | Not |
| --- | --- | --- | --- |
| A film, series, special or short in the catalog | title | título | item, entry, movie (when it can be a series) |
| Marked as watched | Seen | Visto / Vistos | Watched |
| Released and not marked seen | Unseen | Não vistos | To watch, Unwatched |
| Saved to watch later | Watchlist (always capitalized) | Quero ver | watchlist, Want to watch, Saved, Para assistir, lista para assistir |
| Every title, no filter | All | Todos | Everything |
| The next title to watch | Up next | A seguir | Next up, Continue |
| Not released yet | Coming soon; Coming {date}; "4 coming" | Em breve; Estreia em {date}; "4 a caminho" | Upcoming, "+4" alone |
| How much is seen | "40/60 seen", or "40 of 60 seen" where there is room | "40/60 vistos", "40 de 60 vistos" | a bare "40/60 +4" |
| The mindset of a visitor who hasn't seen a title yet; the spoiler-free mode (Notion "Spoilers: a first-watch mode…", 2026-12-16) | First watch | Primeira vez | New watch, Catching up, Spoiler-free, Newcomer (as the mode's name; "catch-up guide" stays) |
| The mindset of a visitor who has seen it; the mode that shows everything (same ticket) | Rewatching | Revendo | Catching up, Full, Spoilers on (as the mode's name) |

## Order and grouping

| Idea | Use (English) | Use (Portuguese) | Not |
| --- | --- | --- | --- |
| The in-universe timeline | Story order (short, in the Sort button: Story order; on a 375px phone where that doesn't fit: Story; Andre, 2026-12-02) | Ordem da história (short, in the Sort button: História) | Chronological, Chrono, Timeline |
| By first release | Release date (short, in the Sort button: Release) | Data de lançamento (short: Lançamento; on a 375px phone where that doesn't fit: Estreia; Andre, 2026-12-02) | Date, Premiere (in English) |
| The MCU's phases | Phase 1 … Phase 6 | Fase 1 … Fase 6 | PH 1, PHASE I, P1, By Phase, F 1 |
| Phase 7: the band after Avengers: Secret Wars (the titles dated 2028 and later). Since Story eras (Andre, 2026-12-12: "Add Phase 7") it is numbered, under its Saga, After Secret Wars (`phase.label`, `saga.3`) | Phase 7 | Fase 7 | After (as a phase's name), Post-Secret Wars, Mutant Saga |
| Marvel's Sagas, the level above the Phases in Release date (Story eras, approved 2026-12-12; `saga.1`–`saga.3`) | The Infinity Saga · The Multiverse Saga · After Secret Wars | A Saga do Infinito · A Saga do Multiverso · Depois de Guerras Secretas | Infinity Saga (without "The"), Saga 1 |
| The story's seven chapters in Story order, by turning points, not round years (Notion "Story eras and Sagas", approved 2026-12-12; `era.0`–`era.6`). Short forms only where a name truncates (Up next, the dock; `era.short.N`) | First heroes · Assembled · Divided · The Blip · After Endgame · The Multiverse · After Secret Wars | Primeiros heróis · Reunidos · Divididos · O Blip · Depois de Ultimato (Pós-Ultimato) · O Multiverso · Depois de Guerras Secretas (Pós-Guerras Secretas) | Years as names ("2008–2012"), Avengers Era, The World After |
| The turning point between two eras, on the Multiverse's boundary line, with an (i) card (`era.turn.N`). The Snap and The return were approved as drawn, The multiverse opens by name (Andre, 2026-12-12); the others are drafts | The Battle of New York · The Sokovia Accords · The Snap · The return · The multiverse opens · Secret Wars | A Batalha de Nova York · Os Acordos de Sokovia · O Estalo · O retorno · O multiverso se abre · Guerras Secretas | The Snap and the Blip, The Decimation, The Blip (as the event), The timeline branches (Andre renamed it 2026-12-12; one name with the bridge's lanes.bridge.multiverse and the Nexus event) |
| The blue cube: Tesseract (the audit, approved by Andre, 2026-12-26) | Tesseract | Tesseract, never "Tesserato" |
| Earth-1127: seen only on a TVA screen in the Encore cut of Avengers: Endgame, beside Earth-10005 (Andre, 2026-12-13). In that scene Casey says the two are about to collide and are at war: no story is set there, and the scene doesn't call it an incursion. Search names it with where it's seen (`reality.1127`, `earth.onScreen`); wording shared with the Multiverse explainer, for Andre to check | Earth-1127 · On a TVA screen | Terra-1127 · Numa tela da AVT | Incursion Earth (not said on screen) |
| Search's newer groups (Notion "Search: find Earths, eras, turning points, Nexus events and Sagas"; `suggest.earths`, `suggest.eras`, `suggest.moments`) | Earths · Eras and Sagas · Turning points and Nexus events | Terras · Eras e Sagas · Pontos de virada e eventos Nexus | Realities (as a search heading), Moments, Key events |
| Search's empty box and Explainers (Notion "Search: what the empty box shows" and "Search: find Explainers", 2026-12-15; `suggest.recents`, `suggest.explainers`, `suggest.matches`, `suggest.out`, `suggest.forget`): the last one or two things opened from search, and an Explainer found by one of its Earths | Recent · Explainers · "Explainer · matches Earth-838" · "Film · out December 18, 2026" · "Remove Yelena Belova from Recent" | Recentes · Explicativos · "Explicativo · fala de Terra-838" · "Filme · estreia 17 Dez. 2026" · "Remover Yelena Belova dos recentes" (pt wording for Andre to check) | History, Search history, Recent searches (it keeps what was opened, not the words typed), Related |
| Search's Earth word and Earth rows (Round 3, Andre chose B, 2026-12-15; `suggest.covers`, `suggest.moreEarths`): "earth" or "terra" leads with the Sacred Timeline (what Enter opens: "Open an Earth"), then the Explainers that cover Earths, saying how many, then the other Earths under More Earths; an Earth with no lane shows the poster of the one title it opens. "Lane" stays a docs word | "Explainer · covers 11 Earths" · More Earths | "Explicativo · fala de 11 Terras" · Mais Terras (pt wording for Andre to check) | On the Multiverse (as a row caption, option A, passed over), Lane, Faixa (on screen) |
| Questions typed in search (Notion "Search: read a typed question and show the questions we answer", Explorations Round 1, option C, 2026-12-23; `suggest.questions`): when a search finds nothing by name, the questions our Explainers answer. Each row is the question, with its Explainer's title under it; the questions themselves are in `src/data/search-questions.ts` | Questions · Why are there so many universes? | Perguntas · Por que existem tantos universos? (pt approved by Andre, 2026-12-23) | FAQ, Ask, Answers, Ask AI |
| Questions suggested from the first word (Notion "Search: suggest questions from the first word, including ones made from our data", Explorations Round 2, F and H, 2026-12-23; `suggest.rentOrBuy`): "what", "when", "who" and the rest list questions under the one best match, and those made from the catalog say their answer on the second line. The templates are `DATA_QUESTIONS` in `src/data/search-questions.ts` | When does Thor take place? · Set in 2010; Where can I watch Thor? · Disney Plus · United States, or Rent or buy; Who plays Thor? · Chris Hemsworth; Which titles is Thor in? · 11 titles | Quando se passa Thor? · Se passa em 2010; Onde assistir Thor? · Disney Plus · Brasil, or Alugar ou comprar; Quem interpreta Thor? · Chris Hemsworth; Quais títulos têm Thor? · 11 títulos (pt approved by Andre, 2026-12-23) | Data question, Template (on screen) |
| Search questions about Earths (Notion "Search: add Every Earth's questions", V7 Batch 7, 2026-12-25; `src/data/search-questions.ts`): four more questions, answered by the guide to Marvel's Earths; "What is an incursion?" waits for Multiverse of Madness in First watch | How many Earths are there? · What does Earth-616 mean? · What is an incursion? · Does everyone have a variant? | Quantas Terras existem? · O que significa Terra-616? · O que é uma incursão? · Todo mundo tem uma variante? (pt approved by Andre, 2026-12-25) | Universe count, Mainline Earth, Collision, Doppelganger |
| Search questions about magic (Notion "In depth: Witches, sorcerers and other magic in the MCU", V7 Batch 10, 2026-12-27; `src/data/search-questions.ts`): two about the whole of How magic works in the MCU, and one for each kind of magic and for relics, opening at its chapter | How does magic work in the MCU? · What kinds of magic are there? · What are the mystic arts? · What is dark magic? · What is witchcraft? · What is chaos magic? · What is Asgardian magic? · What is necromancy? · What is divine magic? · What is a relic? | Como funciona a magia no MCU? · Quais tipos de magia existem? · O que são as artes místicas? · O que é a magia sombria? · O que é bruxaria? · O que é a magia do caos? · O que é a magia asgardiana? · O que é necromancia? · O que é a magia divina? · O que é uma relíquia? (approved by Andre, 2026-12-27) | Magic system, Spell types |
| Search questions about watch guides (Notion "Search: keep the questions current as content and features change", V7 Batch 7, 2026-12-25; `watchQuestion` in `src/data/search-questions.ts`): one for each guide, always "What should I watch …?", with the guide's name under it | What should I watch before Doomsday? · What should I watch for Thor’s story? · What should I watch in the Infinity Saga? | O que assistir antes de Doutor Destino? · O que assistir para conhecer a história do Thor? · O que assistir da Saga do Infinito? (both languages approved by Andre, 2026-12-25) | Best way to watch, Marathon, Must-watch |
| Search finding nothing (Notion "Search: say when nothing is found, with questions to try", 2026-12-23; `suggest.nothing`, `suggest.tryQuestions`): a line with what was typed, then two questions to try | Nothing found for “best pizza near me”. · Questions you can ask | Nada encontrado para “receita de bolo de cenoura”. · Perguntas que você pode fazer (pt approved by Andre, 2026-12-23) | No results, Sorry, Try asking, Suggestions |
| A title's kind (`type`): film, series, a one-off Disney+ Special Presentation (Notion "Every official release", 2026-12-06), or a Marvel One-Shot (2026-12-27) | Film · Series · Special · Short (Filters: Films · Series · Specials · Shorts) | Filme · Série · Especial · Curta (Filtros: Filmes · Séries · Especiais · Curtas) (pt "Curta" for Andre to check) | Special Presentation (as the kind's name), One-Shot (as the kind's name), TV movie |
| When a story takes place | Set in | Se passa em | Story set in, Takes place |
| The reality a title happens in (Notion "Reality tag", 2026-11-29; locale keys `reality.*`). In the details it ends the story line, "Set in 2023 · What If…?", and only outside the Sacred Timeline (Notion "Details panel: a layout and content pass"); read aloud, in the tooltip and in the page text it is always "Reality: {name}". Names first, the Earth number where the films give only a number (Andre, 2026-12-06, Notion "Earth-616"): the main timeline keeps its name, with Earth-616 as its secondary line | Reality: {name} | Realidade: {name} | Universe, Dimension, Timeline (alone) |
| The main timeline (`616`). Its name is the label everywhere; Earth-616 is the secondary line where there is one (the lane header and the time bar's lane tooltip, `lanes.sub.616`; the Details story line's tooltip) and follows it in parentheses in the page text (Andre, 2026-12-06, Notion "Earth-616") | Sacred Timeline (Earth-616) | Linha do Tempo Sagrada (Terra-616) | Main timeline; Earth-616 alone as the label, or first ("Earth-616 · Sacred Timeline", passed over) |
| The TVA, outside time (`tva`) | Outside time | Fora do tempo | The TVA (as a reality's name), End of time |
| The What If…? branches (`whatif`) | What If…? | What If…? | Multiverse (as a reality's name), E se…? |
| The Fantastic Four's Earth (`828`) | Earth-828 | Terra-828 | First Steps' Earth (unless Andre picks names) |
| A film or series Marvel made outside the MCU (Notion "Films outside the MCU", 2026-12-19; `outside.*`): its badge, a person's kicker, and the section on an MCU title's panel that lists the studio lines meeting it (Andre chose the name, 2026-12-19; closed to start) | Outside the MCU | Fora do MCU | Beyond the MCU, Non-MCU, Other Marvel |
| A studio line: the works one studio made of one franchise, in release order (`STUDIO_LINES`; "Fox's X-Men", "Sony's Spider-Man"). Its button on an outside work's panel opens the line's thread and shows only its name | Fox's X-Men | Os X-Men da Fox | Franchise, Series (for a line), Collection |
| The section on an outside work's panel that lists the MCU titles it meets, one row each (`outside.meets`) | Where it meets the MCU | Onde encontra o MCU | Connections (that's the canvas), Crossovers |
| How an outside work meets an MCU title (`outside.how.*`) | Becomes an Earth · Crosses in · Crosses out · A nod | Vira uma Terra · Entra no MCU · Recebe o MCU · Uma referência | Cameo (alone), Easter egg |
| The line under an outside work's title where an MCU title's story line goes (`outside.notOnTimeline`) | Not on the MCU timeline | Fora da linha do tempo do MCU | Non-canon, Not canon |
| A guide's optional works made outside the MCU, listed after its stops (`guide.outside.*`; Figma ✅ 38 · Outside the MCU in guides, Andre chose the name, 2026-12-20). Never stops: no number, no Seen, not counted | Also worth watching · outside the MCU | Também vale assistir · fora do MCU | Extras, Bonus, Recommended, Beyond the MCU |
| The line under a guide's name and blurb naming the release it prepares for (`guide.readyFor`; Figma ✅ 37 · Promoted guide release, 2026-12-20) | Gets you ready for {release}, streaming {date} | Prepara você para {release}, no streaming em {date} | Prepares you for, Before you watch |
| The Fox X-Men's Earth (`10005`) | Earth-10005 | Terra-10005 | Deadpool's Earth |
| Your Friendly Neighborhood Spider-Man's Earth (`86445`) | Earth-86445 | Terra-86445 | Animated Earth |
| An Earth a story visits without a lane of its own (Realities, Round 6): `838`, `96283`, `120703`, `void`, `xmen`. Only in sentences ("visits Earth-838") | Earth-838 · Earth-96283 · Earth-120703 · the Void · an X-Men Earth | Terra-838 · Terra-96283 · Terra-120703 · o Vazio · uma Terra dos X-Men | Universe-838 |
| Story order on desktop Connections, one row per reality (Notion "Realities", Round 6, 2026-11-29). In docs and Figma: the lanes; a lane's name sits on its track | the lanes (in docs only; on screen each lane is named by its reality) | as faixas | tracks, bands, rows (for a reality) |
| Story order on Connections, the lanes: what Connections opens on (Realities Round 8, Andre, 2026-11-30). Desktop since then; phones too once the lanes reach them (Multiverse (Mobile), Andre, 2026-12-06: the name follows the view, not the device). Titles keeps "Story order". Its key is M (Andre, 2026-12-06; C before) | The Multiverse · Every Earth and timeline, in story order | O Multiverso (short: Multiverso) · Cada Terra e linha do tempo, na ordem da história | Multiverse storyline, Multiverse · story order (both passed over) |
| Story order in Titles, and on phone Connections until the lanes reach it (era rows, realities only as marks): one sort, two names by view (Notion "The Multiverse on phones", direction A, Andre, 2026-12-01; by view rather than device since Multiverse (Mobile), 2026-12-06) | Story order · The in-universe timeline | Ordem da história · A linha do tempo do universo | The Multiverse (in Titles: it names the lanes only) |
| The Multiverse's lines: one gray line per pair of titles whose cards are both on screen; a hovered line, or a hovered card's lines, take the pair's main character's color (Round 8) | (no label; the line tooltip names who they share) | — | threads (for these), strands, bundles |
| The faces on a Multiverse card from 42% up: the character who links the title to the most other titles, and how many more it shares (Round 8) | {name} +{n} | {name} +{n} | — |
| The Multiverse's bird's-eye intro: every lane at once, then a glide in to the start; once per session, again after another order and back (Round 8) | (no label) | — | — |
| Edge cues: a lane running above or below the screen, as a colored line on that edge and a chip that goes there (Notion "The Multiverse: wayfinding across lanes", W1, 2026-11-30) | ↑ What If…? · 2 titles above · runs below | ↑ What If…? · 2 títulos acima · passa abaixo | indicator, hint, peek |
| Where a lane begins, on the Sacred Timeline (W2) | Earth-828 begins | Earth-828 começa | branches off, starts |
| A long jump in story time between two titles (W5) | ≈ 3,200 years | ≈ 3.200 anos | gap, break |
| A bridge's card, hovered (W3) | Click to follow | Clique para seguir | Go to, Jump |
| A story crossing into another lane, drawn dashed (Realities, Round 6) | the 2012 Loki escapes · the multiverse opens · the TVA steps in · lands on an X-Men Earth · into Doomsday · the realities meet | o Loki de 2012 escapa · o multiverso se abre · a AVT entra em cena · chega a uma Terra dos X-Men · rumo a Doutor Destino · as realidades se encontram | bridge (in docs only) |
| A moment the timeline branches off the Sacred Timeline, in Loki's sense: Avengers: Endgame and Loki (season 1), each on the bridge that leaves it; a node on the canvas, a seal on list posters, a row in Details (Nexus events, approved 2026-12-12) | Nexus event | evento Nexus (Evento Nexus at the start of a line) | branch point, divergence, ponto de ramificação |
| The Details row's link to where a Nexus event leads | Leads to {title} | Leva a {title} | Goes to, Opens |
| A few seconds of film at the top of a turning point or Nexus event card, muted, with the moment's still as the cover (Notion "Video Snippets", approved 2026-12-14; `snippet.*`) | Video Snippets (a video snippet) | Trechos em vídeo (um trecho em vídeo) | Moments (the working name until 2026-12-13), Clips, Trailers |
| Endgame's naming line, on its Nexus card | The TVA gives it its name in Loki (2021). | A AVT dá esse nome a ele em Loki (2021). | |
| A Nexus event's card on a phone (the phone form of Click to follow) | Tap to follow | Toque para seguir | Tap to go |
| What If…?'s one note for its lane, on its name's hover and in its seasons' Details | What If…? · each episode branches | What If…? · cada episódio se ramifica | a Nexus mark per episode |
| The minimap along the bottom of Story order: a line per reality, a dot per title, a window for what's on screen (Realities, Round 6). In docs and Figma: the time bar, the minimap | Time in the story (its accessible name) | Tempo na história | scrubber, timeline (for the bar), year scrubber |
| The count pill's menu on Connections (Realities, Round 6): the realities with their counts; since 2026-12-02 it is Filters' Where (one state, reality= in the address): unchecking one takes its lane and cards out and the camera frames what is left; hovering a row shows that reality's card, as the (i) in Filters does. The folded lane and the Hidden rows were dropped that day. Phones have no menu: the pill's chevron opens the Filters sheet at Where (2026-12-02) | On the canvas · Every reality hidden (all unchecked, written reality=none) | No canvas · Todas as realidades ocultas | Jump to (dropped), Layers |
| The Filters panel's three sections (Realities, Round 6) | When · Where · What | Quando · Onde · O quê | Group, Phase/Reality switch |
| When: whether a title is out (replaces Released only) | All · Out now · Coming soon ("Out and coming" until Andre, 2026-11-29) | Todos · Já lançados · Em breve ("Lançados e por vir" was cut off on phones) | Released only, All titles (for this choice) |
| The critics' score from Rotten Tomatoes | Tomatometer (the "RT" tag beside its number, and "RT" in the phone's Sort button where Tomatometer doesn't fit; Andre, 2026-12-02) | Tomatometer (tag "RT"; "RT" in the phone's Sort button where it doesn't fit) | RT as a word elsewhere, Rotten score |
| IMDb's audience score | IMDb rating (the "IMDb" tag beside its number) | Nota IMDb | IMDb score |
| Taking back a card dragged on Connections, with ⌘Z / Ctrl+Z, and putting it again (Notion "Connections: Ctrl+Z (⌘Z) undoes the last canvas change", 2026-12-01); the toast's Undo for a mark uses the same verb | Undo moving a card · Redo; said aloud: {title} moved back · {title} moved again | Desfazer o movimento de um card · Refazer; em voz alta: {title} voltou ao lugar · {title} mudou de lugar de novo | Revert, Restore, Reset (for this) |

## Account and errors

| Idea | Use (English) | Use (Portuguese) | Not |
| --- | --- | --- | --- |
| Using an account | Sign in / Sign out | Entrar / Sair | Log in, Log out, Login (also in Portuguese) |
| Keeping the collection on the account | sync | sincronizar | cloud, Supabase, backup |
| Kept in this browser | saved on this device | salvo neste dispositivo | local storage, cached |

**Errors visitors see are plain sentences about their own things** (their
account, their collection, this device) and what to do next. They never name
a library, a service, a database rule or an error code: no "supabase-js",
"CDN", "JWT", "row-level security", "fetch failed". The technical detail goes
to the console (`console.warn`) for us, never into a toast, a tooltip or a
title's "Not saved" line. The strings live under `error.*` in
`locales/*.js`; a new failure gets a new plain string there rather than
showing `e.message`.

## Titles named differently in Brazil

The Portuguese app uses Brazil's official title. The English one stays
searchable (a `titleAliases` entry or the English title itself), and each
title's Portuguese page names it once as plain text ("também chamado de …")
and as `alternateName` in its structured data, so searches for it still
find the page (Notion "Findability 6", Andre 2026-11-23).

| Title (id) | Use (English) | Use (Portuguese) | Not (in Portuguese) |
| --- | --- | --- | --- |
| `doomsday` | Avengers: Doomsday | Vingadores: Doutor Destino (in running text the full name: "Doutor Destino" alone is also the villain) | Vingadores: Doomsday |
| `thunderbolts` | Thunderbolts* | *Os Novos Vingadores | Thunderbolts* (except as the theatrical name, once) |

Avengers: Doomsday opens on 2026-12-17 in Brazil, a day before the US: the
Portuguese app shows that day (`releases` in `locales/pt-BR.js`).

## Page addresses

Every page has an English and a Portuguese address (Notion "Findability 3"
and "Findability 6"; Andre chose Portuguese words, 2026-11-24). The
Portuguese slugs are frozen in `src/share-card/pt-slugs.ts`, so renaming a
title later never breaks a link.

| Page | English | Portuguese |
| --- | --- | --- |
| Home | `/` | `/pt` |
| Guides | `/guides`, `/guides/<id>` | `/pt/guias`, `/pt/guias/<slug>` |
| Collections, and each explainer (pages within Guides, in the guides' slug table) | `/guides/collections`, `/guides/multiverse-explained` | `/pt/guias/colecoes`, `/pt/guias/multiverso-explicado` |
| The page of all the Explainers | `/explainers` | `/pt/explicativos` |
| Titles | `/titles`, `/titles/<id>` | `/pt/titulos`, `/pt/titulos/<slug>` |
| Characters | `/characters`, `/characters/<id>` | `/pt/personagens`, `/pt/personagens/<slug>` |

## Internal names that stay

Code, CSS hooks, storage keys and QA checks keep their old names: `spatial`,
`mcu.*`, `watchlist`, `chrono`, `window.MCU_*` (AGENTS.md, "Language"). This
glossary governs what people read, not identifiers.
