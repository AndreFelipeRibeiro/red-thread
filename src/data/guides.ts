// Guides: short, curated paths through the catalogue for a reason ("Catch up
// before Avengers: Doomsday", "Spider-Man", ...). Each stop says why it is
// there. Loaded after data.js. Every stop is essential: optional stops were
// dropped on 2026-11-16 (Andre: a guide is the titles that matter for its
// storyline; what made a title optional was too loose).
//
// DRAFT: the lists, order, weights and wording need Andre's approval before
// this ships (V3 Tasks, "Create curated watch guides"). The Doomsday guide
// follows the ticket's draft (2026-10-29); the other five are Claude's drafts.
//
// Guides 4/4 (2026-11-16): every guide after the animated series was a draft
// until Andre approved them all the same day, when The Avengers and the
// animated series moved shelf (teams, corners). A new guide can wait for
// approval the same way: `draft: true` (and `draftGroup` for a shelf move).
//
// Fields: `group` places the guide on a Guides page shelf (coming, stories,
// characters, teams, corners: "Corners of the universe", which replaced
// animation); `short` is the name on the pill and the meter;
// `color` tints its art; `done` is the line shown when every essential stop is
// seen; event guides name their unreleased `target`. Any other guide can name
// the upcoming title it prepares for with `preparesFor`: from 60 days before
// that title's release (or the target's), the guide is promoted to returning
// visitors. One guide is `evergreen`: promoted when nothing is coming up.
// A Secret Wars guide added later as an event guide needs no code.
// `outside` lists optional works made outside the MCU (OUTSIDE_WORKS ids, in
// outside-data.ts), shown after the stops as "Also worth watching · outside
// the MCU" with `outsideNote` above them (✅ 38 · Outside the MCU in guides).
// Picked by hand, not worked out from a work's meets: a cameo stays out, as a
// stop's would. Each has a reason in both languages and `spoils` as on a stop:
// in First watch a pick whose spoils aren't all Seen is held in one gray row.
// They are never stops: no number, no Seen, not in the guide's time.
//
// Rules for editing:
//   - Ids are permanent: they are used in addresses (?guide=) and progress.
//   - Every stop has a reason a fan would agree with. Shared cast alone is not
//     a reason, so a cameo stays out.
//   - Reasons name what a title introduces or sets up, never how it ends.
//     Event guides say nothing about the unreleased target's plot.
//   - Both languages, written for this app (not studio or press copy).
//   - Stops are in viewing order (release order unless a guide says otherwise).
//   - `reviewed` is the date of the last editorial check; an event guide is
//     re-checked when its target is released.
//
// First watch and Rewatching (Notion "Spoilers: a first-watch mode for Guides,
// Explainers and Settings"; docs/STANDARDS.md, "The two mindsets"). Every
// stop says which titles its reason spoils, `spoils: [titleIds]`, keyed on the
// title it gives away, not the one it describes (the Hawkeye stop spoils
// Endgame):
//   - `spoils: []`: the reason gives nothing away, so `why` is the text in
//     both modes.
//   - `spoils: [...]`: `why` is the full (Rewatching) text and `whyFirst` the
//     First watch one, in both languages: what to watch for, not what
//     happens. In First watch the full text shows once every title in
//     `spoils` is Seen. A guide's `blurbFirst` / `blurbSpoils` work the same.
// `whyFirst` is read by guides-ui.tsx and page-text.ts in First watch.
// qa/test-guides.js checks both versions.

// Where each title sits in the story: 'main' (the Sacred Timeline), 'alternate'
// (another reality: What If…?, Marvel Zombies, Earth-828, Earth-86445) or
// 'anthology' (stand-alone episodes in the main timeline's past). Anything not
// listed is 'main'. Used by guides now, and by "last seen" logic later, so an
// alternate reality is never taken for the main story's "previously on".
window.CONTINUITY = {
  'what-if': 'alternate',
  'what-if-s2': 'alternate',
  'what-if-s3': 'alternate',
  'marvel-zombies': 'alternate',
  'friendly-spidey': 'alternate',
  'friendly-spidey-s2': 'alternate',
  'fantastic-four': 'alternate',
  'eyes-of-wakanda': 'anthology',
};
(window.TITLES || []).forEach((t) => { t.continuity = window.CONTINUITY[t.id] || 'main'; });

const ALL_GUIDES = [
  {
    id: 'before-doomsday',
    kind: 'event',
    group: 'coming',
    target: 'doomsday',
    color: '#8a4a4a',
    reviewed: '2026-11-22',
    name: { en: 'Catch up before Avengers: Doomsday', 'pt-BR': 'Prepare-se para Vingadores: Doutor Destino' },
    short: { en: 'Before Doomsday', 'pt-BR': 'Antes de Doutor Destino' },
    blurb: {
      en: "Twelve films and series that set up December's team-up. Nothing about Doomsday itself.",
      'pt-BR': 'Doze filmes e séries que preparam o encontro de dezembro. Nada sobre o filme em si.',
    },
    done: { en: "Ready for Doomsday.", 'pt-BR': 'Pronto para Vingadores: Doutor Destino.' },
    // The guide's own words on its page (Notion "Findability 18"): who it's
    // for and how long it takes, shown as About this guide and read by
    // crawlers in the page text, with the stops' reasons below it.
    about: {
      en: "For anyone going to see Avengers: Doomsday on December 18 who wants the story so far without rewatching every Marvel film. These twelve stops, ten films and two seasons of Loki, set up the multiverse, the heroes Doomsday brings together and the threads it picks up. In this order they take about 33 hours: about 23 hours of films and 10 of Loki. Nothing here gives away Doomsday's own story; each stop is in the guide for what it sets up.",
      'pt-BR': "Para quem vai ver Vingadores: Doutor Destino em 17 de dezembro e quer saber a história até aqui sem rever todos os filmes da Marvel. Estas doze paradas, dez filmes e duas temporadas de Loki, preparam o multiverso, os heróis que o filme reúne e as histórias que ele retoma. Nesta ordem, levam cerca de 33 horas: umas 23 horas de filmes e 10 de Loki. Nada aqui revela a história de Vingadores: Doutor Destino; cada parada está no guia pelo que prepara.",
    },
    // Its dated states (Notion "Doomsday guide: Now in theaters from release
    // day, then After Doomsday by date"; Explorations 18, A v1 and B v1;
    // Andre, 2026-12-06). `now`: from the release day in the visitor's market
    // (December 17 in Brazil) while the film is in theaters. `after`: from
    // the day it leaves theaters, a story guide on the Stories shelf, with no
    // countdown. Both follow the in-theaters rule Search's empty box follows
    // (src/lib/in-theaters.ts; Notion "Guides: the Doomsday guide follows the
    // in-theaters rule", Andre, 2026-12-20: "Doomsday follows the rule").
    phases: {
      now: {
        blurb: {
          en: 'Twelve films and series that set up Avengers: Doomsday, now in theaters. Nothing about the film itself.',
          'pt-BR': 'Doze filmes e séries que preparam Vingadores: Doutor Destino, já nos cinemas. Nada sobre o filme em si.',
        },
        about: {
          en: "For anyone going to see Avengers: Doomsday, in theaters since December 18, who wants the story so far without rewatching every Marvel film. These twelve stops, ten films and two seasons of Loki, set up the multiverse, the heroes Doomsday brings together and the threads it picks up. In this order they take about 33 hours: about 23 hours of films and 10 of Loki. Nothing here gives away Doomsday's own story; each stop is in the guide for what it sets up.",
          'pt-BR': "Para quem vai ver Vingadores: Doutor Destino, nos cinemas desde 17 de dezembro, e quer saber a história até aqui sem rever todos os filmes da Marvel. Estas doze paradas, dez filmes e duas temporadas de Loki, preparam o multiverso, os heróis que o filme reúne e as histórias que ele retoma. Nesta ordem, levam cerca de 33 horas: umas 23 horas de filmes e 10 de Loki. Nada aqui revela a história de Vingadores: Doutor Destino; cada parada está no guia pelo que prepara.",
        },
      },
      after: {
        group: 'stories',
        name: { en: 'The road to Avengers: Doomsday', 'pt-BR': 'O caminho até Vingadores: Doutor Destino' },
        short: { en: 'Road to Doomsday', 'pt-BR': 'Caminho até Doutor Destino' },
        blurb: {
          en: 'The twelve films and series that led to Avengers: Doomsday, in order.',
          'pt-BR': 'Os doze filmes e séries que levaram a Vingadores: Doutor Destino, em ordem.',
        },
        done: { en: 'You took the road to Doomsday.', 'pt-BR': 'Você percorreu o caminho até Vingadores: Doutor Destino.' },
        about: {
          en: "For anyone who has seen Avengers: Doomsday and wants to trace how it got there, or who still plans to see it. These twelve stops, ten films and two seasons of Loki, set up the multiverse, the heroes Doomsday brings together and the threads it picks up. In this order they take about 33 hours: about 23 hours of films and 10 of Loki.",
          'pt-BR': "Para quem já viu Vingadores: Doutor Destino e quer entender como a história chegou lá, ou ainda vai assistir. Estas doze paradas, dez filmes e duas temporadas de Loki, preparam o multiverso, os heróis que o filme reúne e as histórias que ele retoma. Nesta ordem, levam cerca de 33 horas: umas 23 horas de filmes e 10 de Loki.",
        },
      },
    },
    // Also worth watching · outside the MCU (see the header).
    outsideNote: { en: "Fox's X-Men films, for Professor X, Magneto and the other mutants in Doomsday's cast.", 'pt-BR': "Os filmes dos X-Men da Fox, pelo Professor X, Magneto e os outros mutantes do elenco de Doutor Destino." },
    outside: [
      { id: 'x-men-2000', why: { en: "Where Professor X, Magneto, Cyclops and Mystique begin. All four are in Doomsday's cast.", 'pt-BR': "Onde começam Professor X, Magneto, Ciclope e Mística. Os quatro estão no elenco de Doutor Destino." }, spoils: [] },
      { id: 'x2', why: { en: "Nightcrawler joins them. He's in Doomsday's cast too.", 'pt-BR': "Noturno se junta a eles. Ele também está no elenco de Doutor Destino." }, spoils: [] },
      { id: 'x-men-last-stand', why: { en: "Kelsey Grammer's Beast joins the story. He's in Doomsday's cast too.", 'pt-BR': "O Fera de Kelsey Grammer entra na história. Ele também está no elenco de Doutor Destino." }, spoils: [] },
      { id: 'x-men-days-of-future-past', why: { en: "Professor X and Magneto on the same side, with their younger selves. The original cast's last X-Men film together.", 'pt-BR': "Professor X e Magneto do mesmo lado, com suas versões jovens. O último filme dos X-Men com o elenco original reunido." }, spoils: [] },
    ],
    stops: [
      { id: 'infinity-war', weight: 'essential', why: { en: "Thanos collects the six Infinity Stones and wins: the first half of the story Endgame finishes.", 'pt-BR': "Thanos reúne as seis Joias do Infinito e vence: a primeira metade da história que Ultimato conclui." },
        whyFirst: { en: "Thanos goes after the six Infinity Stones: the first half of the story Endgame finishes.", 'pt-BR': "Thanos vai atrás das seis Joias do Infinito: a primeira metade da história que Ultimato conclui." }, spoils: ['infinity-war'] },
      { id: 'endgame', weight: 'essential', why: { en: "The Avengers undo the Snap at a heavy cost; watch the Encore cut, whose new scenes lead into Doomsday.", 'pt-BR': "Os Vingadores desfazem o Estalo a um preço alto; veja a versão Encore, cujas cenas novas levam a Vingadores: Doutor Destino." },
        whyFirst: { en: "The Avengers' last stand against Thanos; watch the Encore cut, whose new scenes lead into Doomsday.", 'pt-BR': "A última batalha dos Vingadores contra Thanos; veja a versão Encore, cujas cenas novas levam a Vingadores: Doutor Destino." }, spoils: ['infinity-war', 'endgame'],
        seenNote: { en: 'Seen the original? The Encore adds about 4 minutes that lead into Doomsday.', 'pt-BR': 'Já viu o original? A Encore traz cerca de 4 minutos que levam a Vingadores: Doutor Destino.' } },
      { id: 'loki-s1', weight: 'essential', why: { en: "The TVA, branching timelines and He Who Remains: the series where the multiverse breaks open.", 'pt-BR': "A AVT, as linhas do tempo ramificadas e Aquele Que Permanece: a série em que o multiverso se abre." },
        whyFirst: { en: "The TVA and branching timelines: the series where the multiverse breaks open.", 'pt-BR': "A AVT e as linhas do tempo ramificadas: a série em que o multiverso se abre." }, spoils: ['loki-s1'] },
      { id: 'shang-chi', weight: 'essential', why: { en: "Meet Shang-Chi and the legacy of the Ten Rings before he joins Doomsday's lineup.", 'pt-BR': "Conheça Shang-Chi e o legado dos Dez Anéis antes de ele entrar para o elenco de Vingadores: Doutor Destino." }, spoils: [] },
      { id: 'no-way-home', weight: 'essential', why: { en: "Strange's spell for Peter goes wrong and pulls in visitors from other universes.", 'pt-BR': "O feitiço de Strange para Peter dá errado e traz visitantes de outros universos." }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "Incursions: what happens when two universes collide.", 'pt-BR': "Incursões: o que acontece quando dois universos colidem." }, spoils: [] },
      { id: 'wakanda-forever', weight: 'essential', why: { en: "Shuri, M'Baku and Namor: Wakanda and Talokan after T'Challa.", 'pt-BR': "Shuri, M'Baku e Namor: Wakanda e Talokan depois de T'Challa." }, spoils: [] },
      { id: 'loki-s2', weight: 'essential', why: { en: "What became of the multiverse, and of the TVA, after He Who Remains.", 'pt-BR': "O que restou do multiverso, e da AVT, depois de Aquele Que Permanece." },
        whyFirst: { en: "The TVA, and the multiverse, after Loki's first season.", 'pt-BR': "A AVT, e o multiverso, depois da primeira temporada de Loki." }, spoils: ['loki-s1'] },
      { id: 'deadpool-3', weight: 'essential', why: { en: "Fox's X-Men universe meets the MCU, with Gambit and the TVA.", 'pt-BR': 'O universo dos X-Men da Fox encontra o MCU, com Gambit e a AVT.' },
        whyFirst: { en: "Fox's X-Men universe meets the MCU, with Wolverine and the TVA.", 'pt-BR': "O universo dos X-Men da Fox encontra o MCU, com Wolverine e a AVT." }, spoils: ['deadpool-3'] },
      { id: 'cap-brave', weight: 'essential', why: { en: "Sam Wilson's first film as Captain America.", 'pt-BR': "O primeiro filme de Sam Wilson como Capitão América." }, spoils: [] },
      { id: 'thunderbolts', weight: 'essential', why: { en: "Yelena, Bucky and a team of misfits who are part of Doomsday's lineup.", 'pt-BR': "Yelena, Bucky e uma equipe de desajustados que faz parte do elenco de Vingadores: Doutor Destino." }, spoils: [] },
      { id: 'fantastic-four', weight: 'essential', why: { en: "Marvel's First Family, from Earth-828, part of Doomsday's cast.", 'pt-BR': "A Primeira Família da Marvel, da Terra-828, parte do elenco de Vingadores: Doutor Destino." }, spoils: [] },
    ],
  },
  {
    id: 'infinity-saga',
    group: 'stories',
    color: '#7a4060',
    evergreen: true,
    short: { en: 'Infinity Saga', 'pt-BR': 'Saga do Infinito' },
    kind: 'arc',
    reviewed: '2026-11-23',
    name: { en: 'The Infinity Saga essentials', 'pt-BR': 'O essencial da Saga do Infinito' },
    blurb: {
      en: 'The twelve films that carry the story from Iron Man to Endgame.',
      'pt-BR': 'Os doze filmes que levam a história de Homem de Ferro a Ultimato.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone starting the MCU who wants the main story of its first eleven years without watching all 23 films. These twelve films, from Iron Man in 2008 to Avengers: Endgame in 2019, follow the Avengers from their first meeting to the fight over the six Infinity Stones and Thanos's plan to wipe out half of all life. In this order they take about 27 hours. The films left out are worth seeing, but the story holds together without them; each stop below says what it adds. The series Agents of S.H.I.E.L.D. runs alongside the films from 2013 on, if you want more of the agency behind the Avengers.",
      'pt-BR': "Para quem está começando no MCU e quer a história principal dos primeiros onze anos sem ver os 23 filmes. Estes doze filmes, de Homem de Ferro, em 2008, a Vingadores: Ultimato, em 2019, acompanham os Vingadores do primeiro encontro à disputa pelas seis Joias do Infinito e ao plano de Thanos de eliminar metade de toda a vida. Nesta ordem, levam cerca de 27 horas. Os filmes que ficaram de fora valem a pena, mas a história se sustenta sem eles; cada parada abaixo diz o que acrescenta. A série Agentes da S.H.I.E.L.D. corre em paralelo aos filmes a partir de 2013, se você quiser ver mais da agência por trás dos Vingadores.",
    },
    stops: [
      { id: 'iron-man', weight: 'essential', why: { en: "Tony builds the suit: the first step toward the Avengers.", 'pt-BR': "Tony constrói a armadura: o primeiro passo rumo aos Vingadores." }, spoils: [] },
      { id: 'cap-first-avenger', weight: 'essential', why: { en: "The Tesseract, the first Infinity Stone, and Steve's origin.", 'pt-BR': "O Tesseract, a primeira Joia do Infinito, e a origem de Steve." }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "Loki's scepter, another Stone, and the team assembles.", 'pt-BR': "O cetro de Loki, outra Joia, e a equipe se reúne." },
        whyFirst: { en: "Loki comes to Earth, and the team assembles.", 'pt-BR': "Loki chega à Terra, e a equipe se reúne." }, spoils: ['aou'] },
      { id: 'cap-winter-soldier', weight: 'essential', why: { en: "S.H.I.E.L.D. falls; Bucky's return sets up the team's split.", 'pt-BR': "A S.H.I.E.L.D. cai; a volta de Bucky prepara a divisão da equipe." },
        whyFirst: { en: "Steve, S.H.I.E.L.D. and a mysterious assassin, and the first cracks in the team.", 'pt-BR': "Steve, a S.H.I.E.L.D. e um assassino misterioso, e as primeiras rachaduras na equipe." }, spoils: ['cap-first-avenger', 'cap-winter-soldier'] },
      { id: 'gotg', weight: 'essential', why: { en: "Gamora, Nebula and the Power Stone Thanos wants.", 'pt-BR': "Gamora, Nebulosa e a Joia do Poder que Thanos quer." }, spoils: [] },
      { id: 'aou', weight: 'essential', why: { en: "The Mind Stone gives Vision life, and Wanda joins the team.", 'pt-BR': "A Joia da Mente dá vida ao Visão, e Wanda entra para a equipe." },
        whyFirst: { en: "Ultron, the Mind Stone, and two new faces: Wanda and Vision.", 'pt-BR': "Ultron, a Joia da Mente e dois rostos novos: Wanda e Visão." }, spoils: ['aou'] },
      { id: 'civil-war', weight: 'essential', why: { en: "The Avengers split, just before Thanos arrives.", 'pt-BR': "Os Vingadores se dividem, pouco antes de Thanos chegar." }, spoils: [] },
      { id: 'doctor-strange', weight: 'essential', why: { en: "Strange becomes the keeper of the Time Stone.", 'pt-BR': "Strange se torna o guardião da Joia do Tempo." },
        whyFirst: { en: "Strange, the mystic arts and the Eye of Agamotto.", 'pt-BR': "Strange, as artes místicas e o Olho de Agamotto." }, spoils: ['doctor-strange'] },
      { id: 'thor-ragnarok', weight: 'essential', why: { en: "Thor and Loki's journey ends where Infinity War begins.", 'pt-BR': "A jornada de Thor e Loki termina onde Guerra Infinita começa." }, spoils: [] },
      { id: 'black-panther', weight: 'essential', why: { en: "Wakanda, where Infinity War's last stand is fought.", 'pt-BR': "Wakanda, onde se trava a última batalha de Guerra Infinita." },
        whyFirst: { en: "Wakanda, a place Infinity War comes back to.", 'pt-BR': "Wakanda, um lugar para onde Guerra Infinita volta." }, spoils: ['infinity-war'] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Thanos goes after all six Stones.", 'pt-BR': "Thanos vai atrás das seis Joias." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Everything the Saga built comes to its end.", 'pt-BR': "Tudo o que a Saga construiu chega ao fim." }, spoils: [] },
    ],
  },
  {
    id: 'spider-man',
    group: 'characters',
    color: '#a23a3a',
    short: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' },
    kind: 'character',
    character: 'peter',
    reviewed: '2026-12-06',
    name: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' },
    blurb: {
      en: "Tom Holland's Peter Parker, from his first suit to today.",
      'pt-BR': 'O Peter Parker de Tom Holland, do primeiro uniforme até hoje.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Tom Holland's Peter Parker on his own, without the rest of the MCU around him. These seven films start with his first appearance in Captain America: Civil War, go through his own films and the two Avengers films he fights in, and end with Spider-Man: Brand New Day. Together they take about 17 hours. Peter is a supporting player in Civil War, Infinity War and Endgame, but what happens to him there shapes his own films, so they stay in.\n\nAndrew Garfield's and Tobey Maguire's Spider-Men, from the earlier Sony films, return in No Way Home, so it lands harder if you know them, but the guide doesn't require it. Tony Stark is Peter's mentor through the first films, and the Iron Man guide shows that side of the story. Your Friendly Neighborhood Spider-Man, an animated retelling of Peter's first year on another Earth, is in The animated series guide. Frank Castle, the Punisher, comes into Brand New Day after years of his own stories, from Daredevil's second season to The Punisher: One Last Kill, which the Street level guide follows.",
      'pt-BR': "Para quem quer acompanhar o Peter Parker de Tom Holland sem o resto do MCU em volta. Estes sete filmes começam na primeira aparição dele, em Capitão América: Guerra Civil, passam pelos filmes dele e pelos dois filmes dos Vingadores em que ele luta, e terminam em Homem-Aranha: Um Novo Dia. Juntos, levam cerca de 17 horas. Peter é coadjuvante em Guerra Civil, Guerra Infinita e Ultimato, mas o que acontece com ele ali molda os filmes dele, por isso eles ficam.\n\nOs Homens-Aranha de Andrew Garfield e Tobey Maguire, dos filmes anteriores da Sony, voltam em Sem Volta para Casa, então o filme pesa mais se você os conhece, mas o guia não exige isso. Tony Stark é o mentor de Peter nos primeiros filmes, e o guia Homem de Ferro mostra esse lado da história. Seu Amigão da Vizinhança: Homem-Aranha, uma releitura animada do primeiro ano de Peter em outra Terra, está no guia As séries animadas. Frank Castle, o Justiceiro, chega a Um Novo Dia depois de anos de histórias próprias, da segunda temporada de Demolidor a O Justiceiro: Uma Última Morte, que o guia Nas ruas acompanha.",
    },
    // Also worth watching · outside the MCU (see the header).
    outsideNote: { en: "Sony's earlier Spider-Man films and its animated ones.", 'pt-BR': "Os filmes anteriores do Homem-Aranha da Sony e os animados." },
    outside: [
      { id: 'spider-man-2002', why: { en: "Tobey Maguire's Peter and Willem Dafoe's Green Goblin, both back in No Way Home.", 'pt-BR': "O Peter de Tobey Maguire e o Duende Verde de Willem Dafoe, os dois de volta em Sem Volta para Casa." }, spoils: ['no-way-home'] },
      { id: 'spider-man-2', why: { en: "Alfred Molina's Doctor Octopus, who crosses into No Way Home.", 'pt-BR': "O Doutor Octopus de Alfred Molina, que atravessa para Sem Volta para Casa." }, spoils: ['no-way-home'] },
      { id: 'spider-man-3', why: { en: "Sandman's story, before he crosses into No Way Home.", 'pt-BR': "A história do Homem-Areia, antes de ele atravessar para Sem Volta para Casa." }, spoils: ['no-way-home'] },
      { id: 'amazing-spider-man', why: { en: "Andrew Garfield's Peter and the Lizard, both in No Way Home.", 'pt-BR': "O Peter de Andrew Garfield e o Lagarto, os dois em Sem Volta para Casa." }, spoils: ['no-way-home'] },
      { id: 'amazing-spider-man-2', why: { en: "Electro, and the loss Garfield's Peter carries into No Way Home.", 'pt-BR': "Electro, e a perda que o Peter de Garfield leva para Sem Volta para Casa." }, spoils: ['no-way-home'] },
      { id: 'into-the-spider-verse', why: { en: "Miles Morales, and the idea of a Spider-Person on every Earth.", 'pt-BR': "Miles Morales, e a ideia de um Aranha em cada Terra." }, spoils: [] },
      { id: 'across-the-spider-verse', why: { en: "Miles travels the multiverse, with a nod to No Way Home.", 'pt-BR': "Miles viaja pelo multiverso, com uma referência a Sem Volta para Casa." }, spoils: [] },
    ],
    stops: [
      { id: 'civil-war', weight: 'essential', why: { en: "Tony recruits Peter: where his MCU story begins.", 'pt-BR': "Tony recruta Peter: onde começa sua história no MCU." }, spoils: [] },
      { id: 'homecoming', weight: 'essential', why: { en: "Peter tries to prove himself to Tony, and to Queens.", 'pt-BR': "Peter tenta provar seu valor a Tony, e ao Queens." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Peter's first fight far from New York, against Thanos.", 'pt-BR': "A primeira luta de Peter longe de Nova York, contra Thanos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "What Tony's story leaves Peter to carry.", 'pt-BR': "O que a história de Tony deixa para Peter carregar." },
        whyFirst: { en: "Peter's part in the Avengers' fight with Thanos.", 'pt-BR': "O papel de Peter na luta dos Vingadores contra Thanos." }, spoils: ['endgame'] },
      { id: 'far-from-home', weight: 'essential', why: { en: "Peter, missing Tony, meets Mysterio; the ending changes everything.", 'pt-BR': "Peter, sentindo falta de Tony, conhece Mysterio; o final muda tudo." },
        whyFirst: { en: "A school trip to Europe, Nick Fury, and a new hero called Mysterio.", 'pt-BR': "Uma viagem da escola pela Europa, Nick Fury e um novo herói chamado Mysterio." }, spoils: ['endgame', 'far-from-home'] },
      { id: 'no-way-home', weight: 'essential', why: { en: "Peter's identity, the multiverse, and the price he pays.", 'pt-BR': "A identidade de Peter, o multiverso e o preço que ele paga." },
        whyFirst: { en: "Peter asks Doctor Strange for help, and other universes answer.", 'pt-BR': "Peter pede ajuda ao Doutor Estranho, e outros universos respondem." }, spoils: ['far-from-home', 'no-way-home'] },
      { id: 'brand-new-day', weight: 'essential', why: { en: "Peter starts over on his own: where his story stands now.", 'pt-BR': "Peter recomeça sozinho: onde sua história está hoje." },
        whyFirst: { en: "Peter's newest film: where his story stands now.", 'pt-BR': "O filme mais recente de Peter: onde sua história está hoje." }, spoils: ['no-way-home'] },
    ],
  },
  {
    id: 'avengers',
    group: 'teams',
    color: '#4a6da3',
    short: { en: 'The Avengers', 'pt-BR': 'Os Vingadores' },
    kind: 'arc',
    reviewed: '2026-11-22',
    name: { en: 'The Avengers', 'pt-BR': 'Os Vingadores' },
    blurb: {
      en: 'The team films, from the first assembly to Endgame.',
      'pt-BR': 'Os filmes da equipe, da primeira reunião a Ultimato.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants the big team-ups and nothing else. These five films are the ones where the Avengers fight together in the Infinity Saga: the first assembly in New York, Ultron, the split over the Sokovia Accords, and the two-part war with Thanos. In this order they take about 13 hours. Each one leans on the solo films for its characters, but each also tells a complete story, so the guide works as a first watch or as a rewatch of the moments that changed the team.\n\nThis guide is enough to follow the big picture, but you'll meet some characters in the middle of their stories: Black Panther and Spider-Man first appear in Civil War, and Doctor Strange and the Guardians of the Galaxy arrive in Infinity War with their own films behind them. For more context, The Infinity Saga essentials adds the solo films that matter most, and the character guides follow each hero's own arc. Captain America: Civil War isn't an Avengers film by title, but it's here because the team's split shapes everything after it. The newest Avengers films, Doomsday and Secret Wars, have their own guides, and The Thanos arc follows the villain behind the last two stops.",
      'pt-BR': "Para quem quer só os grandes encontros da equipe. Estes cinco filmes são aqueles em que os Vingadores lutam juntos na Saga do Infinito: a primeira reunião em Nova York, Ultron, a divisão por causa dos Acordos de Sokovia e a guerra em duas partes contra Thanos. Nesta ordem, levam cerca de 13 horas. Cada um se apoia nos filmes solo para os personagens, mas também conta uma história completa, então o guia funciona para ver pela primeira vez ou para rever os momentos que mudaram a equipe.\n\nEste guia basta para acompanhar o panorama geral, mas alguns personagens aparecem no meio da história deles: Pantera Negra e Homem-Aranha estreiam em Guerra Civil, e Doutor Estranho e os Guardiões da Galáxia chegam a Guerra Infinita com filmes próprios por trás. Para mais contexto, O essencial da Saga do Infinito acrescenta os filmes solo que mais importam, e os guias de personagens acompanham o arco de cada herói. Capitão América: Guerra Civil não leva Vingadores no título, mas está aqui porque a divisão da equipe molda tudo o que vem depois. Os Vingadores mais recentes, Doutor Destino e Guerras Secretas, têm guias próprios, e O arco de Thanos acompanha o vilão por trás das duas últimas paradas.",
    },
    stops: [
      { id: 'avengers', weight: 'essential', why: { en: "Six heroes become a team for the first time.", 'pt-BR': "Seis heróis viram uma equipe pela primeira vez." }, spoils: [] },
      { id: 'aou', weight: 'essential', why: { en: "Ultron, Vision and the Mind Stone: the first cracks.", 'pt-BR': "Ultron, Visão e a Joia da Mente: as primeiras rachaduras." }, spoils: [] },
      { id: 'civil-war', weight: 'essential', why: { en: 'The team splits over the Sokovia Accords.', 'pt-BR': 'A equipe se divide por causa dos Acordos de Sokovia.' }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "The team, scattered, faces Thanos.", 'pt-BR': "A equipe, dispersa, enfrenta Thanos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: 'The last time the original Avengers assembled.', 'pt-BR': 'A última vez que os Vingadores originais se reuniram.' },
        whyFirst: { en: "The original Avengers reassemble to face Thanos.", 'pt-BR': "Os Vingadores originais se reúnem para enfrentar Thanos." }, spoils: ['endgame'] },
    ],
  },
  {
    id: 'multiverse-saga',
    group: 'stories',
    color: '#603a80',
    short: { en: 'Multiverse Saga', 'pt-BR': 'Saga do Multiverso' },
    kind: 'arc',
    reviewed: '2026-11-18',
    name: { en: 'The Multiverse Saga', 'pt-BR': 'A Saga do Multiverso' },
    blurb: {
      en: 'How the multiverse opened up, on the way to Doomsday and Secret Wars.',
      'pt-BR': 'Como o multiverso se abriu, a caminho de Vingadores: Doutor Destino e Guerras Secretas.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who has lost track of the multiverse since Endgame and wants only the titles that build it. These six stops, four films and two seasons of Loki, show how branching timelines broke open, how other universes started spilling into this one, and who the Multiverse Saga's big threats are. In this order they take about 19 hours: about 9 of films and 10 of Loki. It leads to Avengers: Doomsday and Avengers: Secret Wars, the two films that close the saga.\n\nEach stop opens the multiverse a little wider: Loki's first season sets the rules, No Way Home and Multiverse of Madness show what happens when realities collide, Quantumania brings in Kang, and Deadpool & Wolverine crosses into Fox's X-Men universe. The saga's other films and series are mostly side stories. If you're heading to the theater, the two Catch up guides cover what each film needs, and The animated series covers What If…?, where the multiverse is the whole premise.",
      'pt-BR': "Para quem se perdeu no multiverso depois de Ultimato e quer só os títulos que o constroem. Estas seis paradas, quatro filmes e duas temporadas de Loki, mostram como as linhas do tempo ramificadas se abriram, como outros universos começaram a invadir este e quais são as grandes ameaças da Saga do Multiverso. Nesta ordem, levam cerca de 19 horas: umas 9 de filmes e 10 de Loki. O guia leva a Vingadores: Doutor Destino e Vingadores: Guerras Secretas, os dois filmes que encerram a saga.\n\nCada parada abre o multiverso um pouco mais: a primeira temporada de Loki define as regras, Sem Volta para Casa e Multiverso da Loucura mostram o que acontece quando realidades colidem, Quantumania traz Kang, e Deadpool & Wolverine cruza para o universo dos X-Men da Fox. Os outros filmes e séries da saga são quase todos histórias paralelas. Se você vai ao cinema, os dois guias Prepare-se cobrem o que cada filme pede, e As séries animadas cobre What If…?, em que o multiverso é a premissa inteira.",
    },
    // Also worth watching · outside the MCU (see the header).
    outsideNote: { en: "The Fox and Sony films its crossings build on.", 'pt-BR': "Os filmes da Fox e da Sony em que os cruzamentos se apoiam." },
    outside: [
      { id: 'deadpool-2016', why: { en: "Wade Wilson becomes Deadpool: the story Deadpool & Wolverine carries on.", 'pt-BR': "Wade Wilson vira Deadpool: a história que Deadpool & Wolverine continua." }, spoils: [] },
      { id: 'deadpool-2', why: { en: "Wade's found family, Colossus and Negasonic among them, back in Deadpool & Wolverine.", 'pt-BR': "A família que Wade escolheu, com Colossus e Míssil Adolescente Megassônico, de volta em Deadpool & Wolverine." }, spoils: [] },
      { id: 'logan', why: { en: "Hugh Jackman's Wolverine, years on. Deadpool & Wolverine picks up from it.", 'pt-BR': "O Wolverine de Hugh Jackman, anos depois. Deadpool & Wolverine parte dele." }, spoils: [] },
      { id: 'into-the-spider-verse', why: { en: "A Spider-Person on every Earth: the multiverse idea, told outside the MCU.", 'pt-BR': "Um Aranha em cada Terra: a ideia do multiverso, contada fora do MCU." }, spoils: [] },
    ],
    stops: [
      { id: 'loki-s1', weight: 'essential', why: { en: "The TVA and the Sacred Timeline: how the multiverse opens up.", 'pt-BR': "A AVT e a Linha do Tempo Sagrada: como o multiverso se abre." }, spoils: [] },
      { id: 'no-way-home', weight: 'essential', why: { en: "A spell gone wrong lets other universes' villains in.", 'pt-BR': "Um feitiço que dá errado traz vilões de outros universos." }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "Incursions: what happens when universes collide.", 'pt-BR': "Incursões: o que acontece quando universos colidem." }, spoils: [] },
      { id: 'quantumania', weight: 'essential', why: { en: "Kang the Conqueror, a variant of the man behind the TVA.", 'pt-BR': "Kang, o Conquistador, uma variante do homem por trás da AVT." },
        whyFirst: { en: "Kang the Conqueror, trapped in the Quantum Realm.", 'pt-BR': "Kang, o Conquistador, preso no Reino Quântico." }, spoils: ['loki-s1'] },
      { id: 'loki-s2', weight: 'essential', why: { en: "The TVA races to keep the timelines from collapsing.", 'pt-BR': "A AVT corre para impedir que as linhas do tempo desabem." }, spoils: [] },
      { id: 'deadpool-3', weight: 'essential', why: { en: "The TVA and a dying universe, Deadpool style.", 'pt-BR': "A AVT e um universo à beira do fim, ao estilo Deadpool." }, spoils: [] },
    ],
  },
  {
    id: 'animated',
    group: 'corners',
    color: '#a06030',
    preparesFor: 'friendly-spidey-s2',
    short: { en: 'Animated series', 'pt-BR': 'Séries animadas' },
    kind: 'arc',
    reviewed: '2026-12-06',
    name: { en: 'The animated series', 'pt-BR': 'As séries animadas' },
    blurb: {
      en: "Marvel Studios' animated stories, mostly from other realities.",
      'pt-BR': 'As histórias animadas da Marvel Studios, quase todas de outras realidades.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Marvel Studios' animated side, which many viewers skip. These eight series, three seasons of What If…?, two of I Am Groot, Your Friendly Neighborhood Spider-Man, Eyes of Wakanda and Marvel Zombies, mostly happen in other realities or long ago, so none of them is needed to follow the live-action story. Together they take about 25 hours, in short episodes that are easy to dip into. What If…? asks how familiar stories would change with one different choice; the others give their heroes room the films don't.\n\nStart anywhere. Each season of What If…? is a set of stand-alone episodes, though the third season brings several of its threads together, so the three are best watched in order. I Am Groot is the lightest: ten shorts of a few minutes each with Baby Groot, set around the first two Guardians films, nearly all of them just after Vol. 2. Your Friendly Neighborhood Spider-Man retells Peter Parker's first year as a hero on another Earth, Eyes of Wakanda follows Wakandan agents across history, and Marvel Zombies turns one of What If…?'s darkest episodes into a full story. Marvel Zombies is also the most violent of the eight, made for older viewers. If you like these heroes' live-action versions, the Spider-Man, Black Panther and Guardians guides follow them on the main timeline.",
      'pt-BR': "Para quem quer o lado animado da Marvel Studios, que muita gente pula. Estas oito séries, as três temporadas de What If…?, as duas de Eu Sou Groot, Seu Amigão da Vizinhança: Homem-Aranha, Olhos de Wakanda e Marvel Zumbis, se passam quase todas em outras realidades ou no passado distante, então nenhuma é necessária para acompanhar a história em live-action. Juntas, levam cerca de 25 horas, em episódios curtos e fáceis de ver aos poucos. What If…? imagina como histórias conhecidas mudariam com uma escolha diferente; as outras dão aos heróis um espaço que os filmes não dão.\n\nComece por qualquer uma. Cada temporada de What If…? reúne episódios independentes, mas a terceira junta vários fios das anteriores, então vale ver as três em ordem. Eu Sou Groot é a mais leve: dez curtas de poucos minutos com o Bebê Groot, passados na época dos dois primeiros filmes dos Guardiões, quase todos logo depois do Vol. 2. Seu Amigão da Vizinhança: Homem-Aranha reconta o primeiro ano de Peter Parker como herói em outra Terra, Olhos de Wakanda acompanha agentes wakandanos ao longo da história e Marvel Zumbis transforma um dos episódios mais sombrios de What If…? numa história completa. Marvel Zumbis é também a mais violenta das oito, feita para um público adulto. Se você gosta das versões em live-action desses heróis, os guias Homem-Aranha, Pantera Negra e Guardiões os acompanham na linha do tempo principal.",
    },
    stops: [
      { id: 'what-if', weight: 'essential', why: { en: "The Watcher's multiverse: familiar heroes, other choices.", 'pt-BR': "O multiverso do Vigia: heróis conhecidos, outras escolhas." }, spoils: [] },
      { id: 'i-am-groot', weight: 'essential', why: { en: "Baby Groot's first steps, in shorts of a few minutes each.", 'pt-BR': "Os primeiros passos do Bebê Groot, em curtas de poucos minutos." }, spoils: [] },
      { id: 'i-am-groot-s2', weight: 'essential', why: { en: "More Baby Groot, now exploring the galaxy aboard the Guardians' ship.", 'pt-BR': "Mais Bebê Groot, agora explorando a galáxia na nave dos Guardiões." }, spoils: [] },
      { id: 'what-if-s2', weight: 'essential', why: { en: "New realities, and the Watcher stops just watching.", 'pt-BR': "Novas realidades, e o Vigia deixa de só observar." },
        whyFirst: { en: "New realities, and new heroes from across the multiverse.", 'pt-BR': "Novas realidades, e novos heróis de todo o multiverso." }, spoils: ['what-if'] },
      { id: 'what-if-s3', weight: 'essential', why: { en: "The Watcher's story comes to its end.", 'pt-BR': "A história do Vigia chega ao fim." },
        whyFirst: { en: "The final season, which brings several of the earlier threads together.", 'pt-BR': "A última temporada, que junta vários fios das anteriores." }, spoils: ['what-if-s3'] },
      { id: 'friendly-spidey', weight: 'essential', why: { en: "A different Peter's first year, with a different mentor.", 'pt-BR': "O primeiro ano de outro Peter, com outro mentor." }, spoils: [] },
      { id: 'eyes-of-wakanda', weight: 'essential', why: { en: "Wakanda's warriors guarding its secrets across history.", 'pt-BR': "Guerreiros de Wakanda protegendo seus segredos ao longo da história." }, spoils: [] },
      { id: 'marvel-zombies', weight: 'essential', why: { en: "The zombie world from What If…?, now a story of its own.", 'pt-BR': "O mundo zumbi de What If…?, agora com história própria." }, spoils: [] },
    ],
  },

  // ---- DRAFT (Guides 4/4, 2026-11-16): new guides for Andre's approval ------
  // Characters
  {
    id: 'iron-man',
    group: 'characters',
    color: '#9a3c2c',
    short: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' },
    kind: 'character',
    character: 'tony',
    reviewed: '2026-11-18',
    name: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' },
    blurb: {
      en: "Robert Downey Jr.'s Tony Stark, from the cave to the Infinity Saga's end.",
      'pt-BR': 'O Tony Stark de Robert Downey Jr., da caverna ao fim da Saga do Infinito.',
    },
    // First watch: until every title in blurbSpoils is Seen (Notion "Spoilers:
    // a first-watch mode…").
    blurbFirst: { en: "Robert Downey Jr.'s Tony Stark, from the cave to the fight with Thanos.", 'pt-BR': "O Tony Stark de Robert Downey Jr., da caverna à luta contra Thanos." },
    blurbSpoils: ['endgame'],
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Tony Stark's story from start to finish. These eight films follow him from the cave where he builds his first suit, through his own trilogy, four Avengers films and Captain America: Civil War, to the fight with Thanos. In this order they take about 19 hours. It is the arc the Infinity Saga is built around: the man who starts the MCU in 2008 and, eleven years later, closes its first saga. Each stop says what it changes for him.\n\nIron Man 2 and Iron Man 3 are easy to skip, but each changes Tony: one sets up S.H.I.E.L.D. and Black Widow, the other deals with his anxiety after the Battle of New York. The short All Hail the King follows Trevor Slattery after Iron Man 3. Spider-Man: Homecoming, where Tony mentors Peter, isn't a stop; the Spider-Man guide follows that side of him. Captain America: Civil War is here because Tony's clash with Steve is the turning point between the two.",
      'pt-BR': "Para quem quer a história de Tony Stark do começo ao fim. Estes oito filmes o acompanham da caverna onde ele constrói a primeira armadura, passando pela trilogia dele, quatro filmes dos Vingadores e Capitão América: Guerra Civil, até a luta contra Thanos. Nesta ordem, levam cerca de 19 horas. É o arco em torno do qual a Saga do Infinito se constrói: o homem que abre o MCU em 2008 e, onze anos depois, encerra a primeira saga. Cada parada diz o que ela muda para ele.\n\nHomem de Ferro 2 e Homem de Ferro 3 são fáceis de pular, mas cada um muda Tony: um prepara a S.H.I.E.L.D. e a Viúva Negra, o outro trata da ansiedade dele depois da Batalha de Nova York. O curta Todos Saúdem o Rei acompanha Trevor Slattery depois de Homem de Ferro 3. Homem-Aranha: De Volta ao Lar, em que Tony é mentor de Peter, não é uma parada; o guia Homem-Aranha acompanha esse lado dele. Capitão América: Guerra Civil está aqui porque o confronto de Tony com Steve é a virada entre os dois.",
    },
    stops: [
      { id: 'iron-man', weight: 'essential', why: { en: "Tony builds the suit and tells the world who he is.", 'pt-BR': "Tony constrói a armadura e conta ao mundo quem é." },
        whyFirst: { en: "Tony builds the suit and becomes Iron Man.", 'pt-BR': "Tony constrói a armadura e se torna o Homem de Ferro." }, spoils: ['iron-man'] },
      { id: 'iron-man-2', weight: 'essential', why: { en: "Tony's legacy, his father, and the first Avengers recruiting.", 'pt-BR': "O legado de Tony, seu pai, e o primeiro recrutamento dos Vingadores." }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "Tony learns to fight for a team, not just himself.", 'pt-BR': "Tony aprende a lutar em equipe, não só por si." }, spoils: [] },
      { id: 'iron-man-3', weight: 'essential', why: { en: "After New York, Tony faces his anxiety without the suit.", 'pt-BR': "Depois de Nova York, Tony enfrenta a ansiedade sem a armadura." }, spoils: [] },
      { id: 'aou', weight: 'essential', why: { en: "Tony's fear of the next threat builds Ultron.", 'pt-BR': "O medo de Tony da próxima ameaça cria Ultron." }, spoils: [] },
      { id: 'civil-war', weight: 'essential', why: { en: "Tony's guilt puts him against Steve.", 'pt-BR': "A culpa de Tony o coloca contra Steve." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "The threat Tony feared since New York arrives.", 'pt-BR': "A ameaça que Tony temia desde Nova York chega." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Where Tony's story has been heading all along.", 'pt-BR': "Para onde a história de Tony sempre caminhou." },
        whyFirst: { en: "Tony and the Avengers take on Thanos again.", 'pt-BR': "Tony e os Vingadores enfrentam Thanos de novo." }, spoils: ['endgame'] },
    ],
  },
  {
    id: 'captain-america',
    group: 'characters',
    color: '#34507e',
    short: { en: 'Captain America', 'pt-BR': 'Capitão América' },
    kind: 'character',
    character: 'steve',
    reviewed: '2026-11-22',
    // Renamed from "Captain America: Steve to Sam", which spoiled Endgame
    // (Andre, 2026-12-16). The slugs stay as they are.
    name: { en: 'Captain America', 'pt-BR': 'Capitão América' },
    blurb: {
      en: 'Steve Rogers takes up the shield, and Sam Wilson carries it on.',
      'pt-BR': 'Steve Rogers assume o escudo, e Sam Wilson o leva adiante.',
    },
    // First watch: until every title in blurbSpoils is Seen (Notion "Spoilers:
    // a first-watch mode…").
    blurbFirst: { en: "Two men and one shield: Steve Rogers and Sam Wilson.", 'pt-BR': "Dois homens e um escudo: Steve Rogers e Sam Wilson." },
    blurbSpoils: ['endgame'],
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants the shield's whole story. These nine stops follow Steve Rogers from a skinny volunteer in 1940s Brooklyn to the end of his time as Captain America, then Sam Wilson as he decides whether to take up the shield and what it means to carry it. Eight films and one series, The Falcon and the Winter Soldier, take about 24 and a half hours in this order. Bucky Barnes runs through most of it, so the guide is also the story of the friendship at the center of both men's arcs.\n\nIf you want only Steve's arc, stop after Endgame: the last two stops are Sam's, and The Falcon and the Winter Soldier is where he decides to become Captain America. Chris Evans is also in the cast of Avengers: Doomsday. Sam carries the shield into Avengers: Doomsday, which the Catch up before Avengers: Doomsday guide prepares for, and Bucky's story goes on in Thunderbolts*. Peggy Carter's own story goes on after The First Avenger, in a short, Agent Carter (One-Shot), and in the two seasons of Agent Carter.",
      'pt-BR': "Para quem quer a história completa do escudo. Estas nove paradas acompanham Steve Rogers, de voluntário franzino no Brooklyn dos anos 1940 até o fim da sua época como Capitão América, e depois Sam Wilson, que decide se vai assumir o escudo e o que significa carregá-lo. Oito filmes e uma série, Falcão e o Soldado Invernal, levam cerca de 24 horas e meia nesta ordem. Bucky Barnes atravessa quase tudo, então o guia também conta a amizade no centro da história dos dois.\n\nSe você quer só o arco de Steve, pare depois de Ultimato: as duas últimas paradas são de Sam, e Falcão e o Soldado Invernal é onde ele decide se tornar o Capitão América. Chris Evans também está no elenco de Vingadores: Doutor Destino. Sam leva o escudo para Vingadores: Doutor Destino, para o qual o guia Prepare-se para Vingadores: Doutor Destino prepara, e a história de Bucky continua em *Os Novos Vingadores. A história da própria Peggy Carter continua depois de O Primeiro Vingador, em um curta, Agente Carter (One-Shot), e nas duas temporadas de Agente Carter.",
    },
    stops: [
      { id: 'cap-first-avenger', weight: 'essential', why: { en: "Steve becomes Captain America alongside Bucky.", 'pt-BR': "Steve vira Capitão América ao lado de Bucky." }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "A man out of his time finds a team to lead.", 'pt-BR': "Um homem fora do seu tempo encontra uma equipe para liderar." }, spoils: [] },
      { id: 'cap-winter-soldier', weight: 'essential', why: { en: "Steve meets Sam, and Bucky comes back as an enemy.", 'pt-BR': "Steve conhece Sam, e Bucky volta como inimigo." },
        whyFirst: { en: "Steve meets Sam, and a mysterious assassin, the Winter Soldier, strikes.", 'pt-BR': "Steve conhece Sam, e um assassino misterioso, o Soldado Invernal, ataca." }, spoils: ['cap-first-avenger', 'cap-winter-soldier'] },
      { id: 'aou', weight: 'essential', why: { en: 'Steve leads the team against Ultron, and Sokovia sets up the Accords.', 'pt-BR': 'Steve lidera a equipe contra Ultron, e Sokovia prepara os Acordos.' }, spoils: [] },
      { id: 'civil-war', weight: 'essential', why: { en: "Steve chooses Bucky over the Accords.", 'pt-BR': "Steve escolhe Bucky em vez dos Acordos." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Steve comes out of hiding to face Thanos.", 'pt-BR': "Steve sai das sombras para enfrentar Thanos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Steve's last stand, and the question of the shield.", 'pt-BR': "A última luta de Steve, e a questão do escudo." },
        whyFirst: { en: "Steve leads the Avengers against Thanos.", 'pt-BR': "Steve lidera os Vingadores contra Thanos." }, spoils: ['endgame'] },
      { id: 'falcon-winter', weight: 'essential', why: { en: "Sam weighs whether to take up the shield.", 'pt-BR': "Sam pondera se deve assumir o escudo." }, spoils: [] },
      { id: 'cap-brave', weight: 'essential', why: { en: "Sam's first film as Captain America.", 'pt-BR': "O primeiro filme de Sam como Capitão América." }, spoils: [] },
    ],
  },
  {
    id: 'thor',
    group: 'characters',
    color: '#566f8f',
    short: { en: 'Thor', 'pt-BR': 'Thor' },
    kind: 'character',
    character: 'thor',
    reviewed: '2026-11-22',
    name: { en: 'Thor', 'pt-BR': 'Thor' },
    blurb: {
      en: "Chris Hemsworth's Thor, from Asgard's heir to a god finding his way.",
      'pt-BR': 'O Thor de Chris Hemsworth, de herdeiro de Asgard a um deus em busca do seu caminho.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Thor on his own path. These seven films take him from the arrogant heir banished from Asgard, through three Avengers films and the loss of his home, to a god working out who he is without a throne. In this order they take about 16 hours. The tone shifts a lot along the way, from near-Shakespearean drama to the comedy of Thor: Ragnarok and Thor: Love and Thunder, and the guide shows how each turn changes him.\n\nThor: The Dark World is easy to skip on a rewatch, but it sets up the Aether and Loki's next turn. Thor: Ragnarok remakes the character, and Endgame and Love and Thunder follow what that change costs him; Natalie Portman's Jane Foster returns in Love and Thunder. Thor is part of Avengers: Doomsday's cast. The Loki guide tells much of the same family story from his brother's side, and the Hulk guide covers their time together on Sakaar.",
      'pt-BR': "Para quem quer acompanhar o caminho de Thor. Estes sete filmes o levam do herdeiro arrogante banido de Asgard, passando por três filmes dos Vingadores e pela perda de seu lar, até um deus que tenta descobrir quem é sem um trono. Nesta ordem, levam cerca de 16 horas. O tom muda bastante pelo caminho, do drama quase shakespeariano à comédia de Thor: Ragnarok e Thor: Amor e Trovão, e o guia mostra como cada virada o transforma.\n\nThor: O Mundo Sombrio é fácil de pular numa revisão, mas prepara o Éter e a próxima virada de Loki. Thor: Ragnarok reinventa o personagem, e Ultimato e Amor e Trovão mostram o que essa mudança custa a ele; a Jane Foster de Natalie Portman volta em Amor e Trovão. Thor está no elenco de Vingadores: Doutor Destino. O guia Loki conta boa parte da mesma história de família do ponto de vista do irmão, e o guia Hulk cobre o tempo dos dois juntos em Sakaar.",
    },
    stops: [
      { id: 'thor', weight: 'essential', why: { en: "Banished to Earth, Thor has to earn his hammer back.", 'pt-BR': "Banido para a Terra, Thor precisa reconquistar o martelo." }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "Thor chases Loki to Earth and fights beside humans.", 'pt-BR': "Thor persegue Loki até a Terra e luta ao lado de humanos." }, spoils: [] },
      { id: 'thor-dark-world', weight: 'essential', why: { en: "The Dark Elves, the Aether, and Thor and Loki's uneasy alliance.", 'pt-BR': 'Os Elfos Negros, o Éter e a aliança desconfortável entre Thor e Loki.' }, spoils: [] },
      { id: 'thor-ragnarok', weight: 'essential', why: { en: "Thor loses everything, and finds out who he is without it.", 'pt-BR': "Thor perde tudo, e descobre quem é sem isso." },
        whyFirst: { en: "Stranded on Sakaar without his hammer, Thor has to find his way home.", 'pt-BR': "Preso em Sakaar sem o martelo, Thor precisa achar o caminho de casa." }, spoils: ['thor-ragnarok'] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Thor's quest for a weapon that can stop Thanos.", 'pt-BR': "A busca de Thor por uma arma capaz de deter Thanos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "A Thor nobody expected, and where he goes next.", 'pt-BR': "Um Thor que ninguém esperava, e para onde ele vai." },
        whyFirst: { en: "Thor fights beside the Avengers against Thanos again.", 'pt-BR': "Thor volta a lutar ao lado dos Vingadores contra Thanos." }, spoils: ['endgame'] },
      { id: 'thor-love', weight: 'essential', why: { en: "Thor finds Jane again, wielding his old hammer.", 'pt-BR': "Thor reencontra Jane, empunhando seu antigo martelo." }, spoils: [] },
    ],
  },
  {
    id: 'hulk',
    group: 'characters',
    color: '#3f6b45',
    short: { en: 'Hulk', 'pt-BR': 'Hulk' },
    kind: 'character',
    character: 'bruce',
    reviewed: '2026-11-22',
    name: { en: 'Hulk', 'pt-BR': 'Hulk' },
    blurb: {
      en: 'Bruce Banner and the other guy, learning to live together.',
      'pt-BR': 'Bruce Banner e o outro cara, aprendendo a conviver.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Bruce Banner's story, which is spread across other heroes' films. He has one film of his own, The Incredible Hulk; after that he appears in four Avengers films and Thor: Ragnarok, where Banner and the Hulk fight over who stays in control. These six films take about 14 hours in this order. Mark Ruffalo takes over the role from The Avengers on, and the guide follows the slow truce between the scientist and the other guy.\n\nEdward Norton plays Banner in The Incredible Hulk, and some of its threads, like General Ross, come back years later; it's here because it's the only film about Banner alone. The short The Consultant picks up Emil Blonsky's story after it. A second Hulk film was never made, so his biggest changes happen in the gaps: between Age of Ultron and Thor: Ragnarok he's stuck as the Hulk for two years, and by Endgame the two have become one. She-Hulk: Attorney at Law, with his cousin Jennifer Walters, isn't a stop, but it picks up after Endgame if you want more. He also turns up in Spider-Man: Brand New Day.",
      'pt-BR': "Para quem quer a história de Bruce Banner, espalhada pelos filmes de outros heróis. Ele tem um filme próprio, O Incrível Hulk; depois aparece em quatro filmes dos Vingadores e em Thor: Ragnarok, em que Banner e o Hulk disputam quem fica no controle. Estes seis filmes levam cerca de 14 horas nesta ordem. Mark Ruffalo assume o papel a partir de Os Vingadores, e o guia acompanha a trégua lenta entre o cientista e o outro cara.\n\nEdward Norton interpreta Banner em O Incrível Hulk, e algumas histórias do filme, como a do general Ross, voltam anos depois; ele está aqui porque é o único filme só sobre Banner. O curta O Consultor retoma a história de Emil Blonsky depois dele. Um segundo filme do Hulk nunca foi feito, então as maiores mudanças dele acontecem nos intervalos: entre Era de Ultron e Thor: Ragnarok, ele fica preso como Hulk por dois anos, e em Ultimato os dois já viraram um só. Mulher-Hulk: Defensora de Heróis, com a prima Jennifer Walters, não é uma parada, mas continua depois de Ultimato para quem quiser mais. Ele também aparece em Homem-Aranha: Um Novo Dia.",
    },
    stops: [
      { id: 'incredible-hulk', weight: 'essential', why: { en: 'Bruce, played here by Edward Norton, on the run from General Ross.', 'pt-BR': 'Bruce, aqui vivido por Edward Norton, em fuga do General Ross.' }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "Bruce learns to count on the Hulk, not fight him.", 'pt-BR': "Bruce aprende a contar com o Hulk, não lutar contra ele." }, spoils: [] },
      { id: 'aou', weight: 'essential', why: { en: "Bruce fears what the Hulk does, and grows close to Natasha.", 'pt-BR': "Bruce teme o que o Hulk faz, e se aproxima de Natasha." }, spoils: [] },
      { id: 'thor-ragnarok', weight: 'essential', why: { en: "The Hulk in charge, two years and a galaxy away.", 'pt-BR': "O Hulk no comando, dois anos e uma galáxia depois." },
        whyFirst: { en: "The Hulk, a galaxy away, as a gladiator on Sakaar.", 'pt-BR': "O Hulk, a uma galáxia de distância, como gladiador em Sakaar." }, spoils: ['thor-ragnarok'] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Bruce crashes back to Earth with Thanos's warning.", 'pt-BR': "Bruce cai de volta na Terra com o aviso sobre Thanos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Bruce and the Hulk, finally on the same side.", 'pt-BR': "Bruce e o Hulk, enfim do mesmo lado." },
        whyFirst: { en: "Bruce and the Hulk in the fight with Thanos.", 'pt-BR': "Bruce e o Hulk na luta contra Thanos." }, spoils: ['endgame'] },
    ],
  },
  {
    id: 'black-widow',
    group: 'characters',
    color: '#5a3a46',
    short: { en: 'Black Widow', 'pt-BR': 'Viúva Negra' },
    kind: 'character',
    character: 'natasha',
    reviewed: '2026-11-18',
    name: { en: 'Black Widow: Natasha and Yelena', 'pt-BR': 'Viúva Negra: Natasha e Yelena' },
    blurb: {
      en: 'Natasha Romanoff, then the sister who picks up the story.',
      'pt-BR': 'Natasha Romanoff, e depois a irmã que continua a história.',
    },
    // First watch: until every title in blurbSpoils is Seen (Notion "Spoilers:
    // a first-watch mode…").
    blurbFirst: { en: "Natasha Romanoff, and Yelena, the sister she grew up with.", 'pt-BR': "Natasha Romanoff, e Yelena, a irmã com quem ela cresceu." },
    blurbSpoils: ['endgame'],
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Natasha Romanoff's story and what comes after it. The first five stops follow Natasha from S.H.I.E.L.D. agent to Avenger, ending with Black Widow, her own film, which looks back at the Red Room and the family she left behind. The last two follow Yelena Belova, the sister she grew up with, as she grieves and finds a team of her own in Thunderbolts*. Six films and Hawkeye take about 19 hours in this order. Black Widow is set between Civil War and Infinity War, but here it comes after Endgame, where it lands best as a farewell.\n\nHawkeye is a series, and Yelena only arrives in its last episodes, but the guide keeps it whole because Clint and Kate's story ties into hers. If you're coming for Thunderbolts*, the Thunderbolts* guide covers every member of the team, not just Yelena. Natasha's first appearance, in Iron Man 2, isn't a stop: The Avengers introduces her better, and nothing in Iron Man 2 is needed for her story later.",
      'pt-BR': "Para quem quer a história de Natasha Romanoff e o que vem depois dela. As cinco primeiras paradas acompanham Natasha de agente da S.H.I.E.L.D. a Vingadora e terminam em Viúva Negra, o filme dela, que revisita a Sala Vermelha e a família que ela deixou para trás. As duas últimas seguem Yelena Belova, a irmã com quem ela cresceu, enquanto vive o luto e encontra a própria equipe em *Os Novos Vingadores. Seis filmes e Gavião Arqueiro levam cerca de 19 horas nesta ordem. Viúva Negra se passa entre Guerra Civil e Guerra Infinita, mas aqui vem depois de Ultimato, onde funciona melhor como despedida.\n\nGavião Arqueiro é uma série, e Yelena só chega nos últimos episódios, mas o guia a mantém inteira porque a história de Clint e Kate se liga à dela. Se você veio por *Os Novos Vingadores, o guia *Os Novos Vingadores cobre todos os integrantes da equipe, não só Yelena. A primeira aparição de Natasha, em Homem de Ferro 2, não é uma parada: Os Vingadores a apresenta melhor, e nada de Homem de Ferro 2 faz falta para a história dela depois.",
    },
    stops: [
      { id: 'avengers', weight: 'essential', why: { en: "Natasha joins the team, with a past she won't talk about.", 'pt-BR': "Natasha entra na equipe, com um passado que ela não conta." }, spoils: [] },
      { id: 'cap-winter-soldier', weight: 'essential', why: { en: "Natasha's secrets meet S.H.I.E.L.D.'s.", 'pt-BR': "Os segredos de Natasha encontram os da S.H.I.E.L.D." }, spoils: [] },
      { id: 'civil-war', weight: 'essential', why: { en: "Natasha torn between the team and the Accords.", 'pt-BR': "Natasha dividida entre a equipe e os Acordos." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Natasha keeps what's left of the team together.", 'pt-BR': "Natasha mantém unido o que restou da equipe." },
        whyFirst: { en: "Natasha and the Avengers, back in the fight with Thanos.", 'pt-BR': "Natasha e os Vingadores, de volta à luta contra Thanos." }, spoils: ['infinity-war'] },
      { id: 'black-widow', weight: 'essential', why: { en: "Natasha's Red Room past, and the sister she left behind.", 'pt-BR': "O passado de Natasha na Sala Vermelha, e a irmã que ela deixou." }, spoils: [] },
      { id: 'hawkeye', weight: 'essential', why: { en: "Yelena comes after Clint for what happened to Natasha.", 'pt-BR': "Yelena vai atrás de Clint pelo que houve com Natasha." },
        whyFirst: { en: "Clint and Kate's Christmas, and Yelena's arrival.", 'pt-BR': "O Natal de Clint e Kate, e a chegada de Yelena." }, spoils: ['endgame'] },
      { id: 'thunderbolts', weight: 'essential', why: { en: "Yelena finds a new team, and a reason to keep going.", 'pt-BR': "Yelena encontra uma nova equipe, e um motivo para seguir." },
        whyFirst: { en: "Yelena and a team of misfits, forced to work together.", 'pt-BR': "Yelena e uma equipe de desajustados, obrigados a trabalhar juntos." }, spoils: ['endgame'] },
    ],
  },
  {
    id: 'doctor-strange',
    group: 'characters',
    color: '#5c3f7a',
    short: { en: 'Doctor Strange', 'pt-BR': 'Doutor Estranho' },
    kind: 'character',
    character: 'strange',
    reviewed: '2026-11-18',
    name: { en: 'Doctor Strange', 'pt-BR': 'Doutor Estranho' },
    blurb: {
      en: 'A surgeon becomes a master of the mystic arts, and the multiverse gets in the way.',
      'pt-BR': 'Um cirurgião vira mestre das artes místicas, e o multiverso entra no caminho.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Stephen Strange's story. These five films follow him from a surgeon whose hands are ruined to a master of the mystic arts, through the war with Thanos and two brushes with the multiverse: the spell that goes wrong in Spider-Man: No Way Home and the universe-hopping of Doctor Strange in the Multiverse of Madness. In this order they take about 12 hours. Each stop says what it adds to him: his powers, his choices, and the price of meddling with time and other realities.\n\nStrange is a supporting character in Infinity War and No Way Home, but both turn on his choices: the deal he makes with Thanos and the spell he casts for Peter. Doctor Strange itself works as a stand-alone introduction. Multiverse of Madness, directed by Sam Raimi, leans into horror more than any MCU film before it and picks up after WandaVision, so watch that series first if you can, or follow the Wanda Maximoff guide. The mystic arts guide puts Strange next to the MCU's other magic, from Wanda to Agatha Harkness and Moon Knight.",
      'pt-BR': "Para quem quer a história de Stephen Strange. Estes cinco filmes o acompanham de cirurgião com as mãos arruinadas a mestre das artes místicas, passando pela guerra contra Thanos e por dois encontros com o multiverso: o feitiço que dá errado em Homem-Aranha: Sem Volta para Casa e as viagens entre universos de Doutor Estranho no Multiverso da Loucura. Nesta ordem, levam cerca de 12 horas. Cada parada diz o que acrescenta a ele: os poderes, as escolhas e o preço de mexer com o tempo e com outras realidades.\n\nStrange é coadjuvante em Guerra Infinita e Sem Volta para Casa, mas os dois giram em torno das escolhas dele: o acordo que faz com Thanos e o feitiço que lança para Peter. Doutor Estranho funciona sozinho como introdução. Multiverso da Loucura, dirigido por Sam Raimi, aposta no terror mais do que qualquer filme do MCU antes dele e começa depois de WandaVision, então veja a série antes se puder, ou siga o guia Wanda Maximoff. O guia As artes místicas coloca Strange ao lado da outra magia do MCU, de Wanda a Agatha Harkness e o Cavaleiro da Lua.",
    },
    stops: [
      { id: 'doctor-strange', weight: 'essential', why: { en: "A surgeon loses the use of his hands and finds the mystic arts.", 'pt-BR': "Um cirurgião perde o controle das mãos e encontra as artes místicas." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Strange swore to guard the Time Stone; Thanos wants it.", 'pt-BR': "Strange jurou proteger a Joia do Tempo; Thanos a quer." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Why Strange made the choice he did.", 'pt-BR': "Por que Strange fez a escolha que fez." },
        whyFirst: { en: "Strange's part in the fight with Thanos.", 'pt-BR': "O papel de Strange na luta contra Thanos." }, spoils: ['infinity-war', 'endgame'] },
      { id: 'no-way-home', weight: 'essential', why: { en: "Strange's spell for Peter cracks the multiverse open.", 'pt-BR': "O feitiço de Strange para Peter abre fendas no multiverso." }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "Strange crosses universes and meets other versions of himself.", 'pt-BR': "Strange atravessa universos e encontra outras versões de si." }, spoils: [] },
    ],
  },
  {
    id: 'wanda',
    group: 'characters',
    color: '#8a2f3e',
    short: { en: 'Wanda', 'pt-BR': 'Wanda' },
    kind: 'character',
    character: 'wanda',
    reviewed: '2026-11-18',
    name: { en: 'Wanda Maximoff', 'pt-BR': 'Wanda Maximoff' },
    blurb: {
      en: 'From Sokovia to Westview: how Wanda became the Scarlet Witch.',
      'pt-BR': 'De Sokovia a Westview: como Wanda virou a Feiticeira Escarlate.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants to understand how Wanda Maximoff became the Scarlet Witch. These five stops follow her from Sokovia, where she first fights the Avengers, through one loss after another, to WandaVision, where her grief remakes a whole town, and on to Doctor Strange in the Multiverse of Madness. Four films and one series take about 15 hours in this order. WandaVision is the heart of it: the films before it show what she has lost, and the one after shows where that leads.\n\nWandaVision is easy to start and hard to stop: its early episodes copy sitcoms from different decades before the mystery takes over. Vision is the other half of it, and his story runs from Age of Ultron to Infinity War, so those stops matter for him too; VisionQuest, the series about him, came out in October 2026. After Multiverse of Madness, Agatha All Along follows the witch Wanda met in Westview. The mystic arts guide puts Wanda among the MCU's other magic, and the Doctor Strange guide follows the hero she faces last.",
      'pt-BR': "Para quem quer entender como Wanda Maximoff se tornou a Feiticeira Escarlate. Estas cinco paradas a acompanham desde Sokovia, onde ela enfrenta os Vingadores pela primeira vez, passando por uma perda atrás da outra, até WandaVision, em que o luto dela refaz uma cidade inteira, e depois Doutor Estranho no Multiverso da Loucura. Quatro filmes e uma série levam cerca de 15 horas nesta ordem. WandaVision é o centro: os filmes de antes mostram o que ela perdeu, e o de depois mostra aonde isso leva.\n\nWandaVision é fácil de começar e difícil de parar: os primeiros episódios imitam sitcoms de décadas diferentes antes de o mistério tomar conta. Visão é a outra metade, e a história dele vai de Era de Ultron a Guerra Infinita, então essas paradas importam para ele também; VisionQuest, a série sobre ele, estreou em outubro de 2026. Depois de Multiverso da Loucura, Agatha Desde Sempre acompanha a bruxa que Wanda conheceu em Westview. O guia As artes místicas coloca Wanda entre a outra magia do MCU, e o guia Doutor Estranho acompanha o herói que ela enfrenta por último.",
    },
    stops: [
      { id: 'aou', weight: 'essential', why: { en: "Wanda's grudge against Tony, and how she joins the Avengers.", 'pt-BR': "A mágoa de Wanda contra Tony, e como ela entra nos Vingadores." },
        whyFirst: { en: "Wanda's first meeting with the Avengers, as their enemy.", 'pt-BR': "O primeiro encontro de Wanda com os Vingadores, como inimiga." }, spoils: ['aou'] },
      { id: 'civil-war', weight: 'essential', why: { en: "Wanda's mistake starts the fight over the Accords.", 'pt-BR': "O erro de Wanda dá início à briga pelos Acordos." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Wanda and Vision, and the Stone in his head.", 'pt-BR': "Wanda e Visão, e a Joia na cabeça dele." }, spoils: [] },
      { id: 'wandavision', weight: 'essential', why: { en: "Wanda's grief builds a sitcom town, and her power shows.", 'pt-BR': "O luto de Wanda cria uma cidade de sitcom, e seu poder aparece." },
        whyFirst: { en: "Wanda and Vision in a sitcom suburb where nothing is what it seems.", 'pt-BR': "Wanda e Visão num subúrbio de sitcom onde nada é o que parece." }, spoils: ['infinity-war', 'wandavision'] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "Wanda goes after the life she lost, at any cost.", 'pt-BR': "Wanda vai atrás da vida que perdeu, a qualquer custo." },
        whyFirst: { en: "Wanda's story crosses into Doctor Strange's multiverse.", 'pt-BR': "A história de Wanda cruza o multiverso do Doutor Estranho." }, spoils: ['wandavision', 'multiverse-madness'] },
    ],
  },
  {
    id: 'loki',
    group: 'characters',
    color: '#3f6a46',
    short: { en: 'Loki', 'pt-BR': 'Loki' },
    kind: 'character',
    character: 'loki',
    reviewed: '2026-11-22',
    name: { en: 'Loki', 'pt-BR': 'Loki' },
    blurb: {
      en: "Tom Hiddleston's Loki, from Asgard's outsider to the TVA.",
      'pt-BR': 'O Loki de Tom Hiddleston, de excluído de Asgard à AVT.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Loki's whole story, from villain to something much stranger. The first five stops are films: the jealous brother in Thor, the invader in The Avengers, the uneasy ally of Thor: The Dark World and Thor: Ragnarok, and the 2012 Loki who slips away in Avengers: Endgame. The two seasons of Loki follow that version into the TVA, where he faces what he is and what he could become. In this order they take about 22 hours: about 11 of films and 10 of the series.\n\nThe Loki of the series isn't the one who dies at the start of Infinity War: he's the 2012 version who escapes in Endgame, so the films show who he was, and the series shows who he becomes. Season 2 brings his arc to a close, and Loki is part of Avengers: Doomsday's cast. The Multiverse Saga guide follows what the series sets loose, and the Thor guide tells the same family story from his brother's side.",
      'pt-BR': "Para quem quer a história completa de Loki, de vilão a algo bem mais estranho. As cinco primeiras paradas são filmes: o irmão invejoso em Thor, o invasor em Os Vingadores, o aliado incerto de Thor: O Mundo Sombrio e Thor: Ragnarok, e o Loki de 2012 que escapa em Vingadores: Ultimato. As duas temporadas de Loki levam essa versão para a AVT, onde ele encara o que é e o que pode se tornar. Nesta ordem, levam cerca de 22 horas: umas 11 de filmes e 10 da série.\n\nO Loki da série não é o que morre no começo de Guerra Infinita: é a versão de 2012 que escapa em Ultimato, então os filmes mostram quem ele foi, e a série mostra quem ele se torna. A segunda temporada fecha o arco dele, e Loki está no elenco de Vingadores: Doutor Destino. O guia A Saga do Multiverso acompanha o que a série liberta, e o guia Thor conta a mesma história de família do ponto de vista do irmão.",
    },
    stops: [
      { id: 'thor', weight: 'essential', why: { en: "Loki learns he was adopted, and it breaks him.", 'pt-BR': "Loki descobre que foi adotado, e isso o quebra." },
        whyFirst: { en: "The jealous younger brother, and a secret about his past.", 'pt-BR': "O irmão mais novo e invejoso, e um segredo sobre o passado dele." }, spoils: ['thor'] },
      { id: 'avengers', weight: 'essential', why: { en: "Loki invades New York with Thanos's army.", 'pt-BR': "Loki invade Nova York com o exército de Thanos." }, spoils: [] },
      { id: 'thor-dark-world', weight: 'essential', why: { en: 'Loki and Thor, an uneasy alliance.', 'pt-BR': 'Loki e Thor, uma aliança desconfortável.' }, spoils: [] },
      { id: 'thor-ragnarok', weight: 'essential', why: { en: "Loki and Thor, brothers again on Sakaar.", 'pt-BR': "Loki e Thor, irmãos de novo em Sakaar." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "A 2012 Loki slips away with the Tesseract.", 'pt-BR': "Um Loki de 2012 escapa com o Tesseract." },
        whyFirst: { en: "Endgame sets up the Loki the series follows.", 'pt-BR': "Ultimato prepara o Loki que a série acompanha." }, spoils: ['endgame'] },
      { id: 'loki-s1', weight: 'essential', why: { en: "That Loki, caught by the TVA, faces who he is.", 'pt-BR': "Esse Loki, preso pela AVT, encara quem ele é." }, spoils: [] },
      { id: 'loki-s2', weight: 'essential', why: { en: "Loki tries to keep the TVA, and time, from falling apart.", 'pt-BR': "Loki tenta impedir que a AVT, e o tempo, desmoronem." }, spoils: [] },
    ],
  },
  {
    id: 'ant-man',
    group: 'characters',
    color: '#7a3434',
    short: { en: 'Ant-Man', 'pt-BR': 'Homem-Formiga' },
    kind: 'character',
    character: 'scott',
    reviewed: '2026-11-22',
    name: { en: 'Ant-Man', 'pt-BR': 'Homem-Formiga' },
    blurb: {
      en: "Scott Lang's heists, family and trips to the Quantum Realm.",
      'pt-BR': 'Os golpes, a família e as viagens de Scott Lang ao Reino Quântico.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Scott Lang's story, the MCU's lightest corner. These five films follow an ex-con who just wants to be a good dad as he becomes Ant-Man, gets pulled into the Avengers' split, teams up with Hope van Dyne as the Wasp, finds in the Quantum Realm the key to undoing the Snap, and later gets stranded there with his family. In this order they take about 11 and a half hours. The heists and the jokes carry the films, but the Quantum Realm they explore matters well beyond his own films.\n\nIf you only have time for a few, the first film and Ant-Man and the Wasp are the heart of it; Captain America: Civil War shows him with the Avengers for the first time, and Endgame is where his time in the Quantum Realm pays off. Ant-Man and the Wasp: Quantumania introduces Kang the Conqueror, so it also belongs to the Multiverse Saga. Cassie Lang, Scott's daughter, grows up across these films, and she carries on in The next generation guide, alongside other young heroes picking up where their mentors left off.",
      'pt-BR': "Para quem quer a história de Scott Lang, o canto mais leve do MCU. Estes cinco filmes acompanham um ex-presidiário que só quer ser um bom pai enquanto ele vira o Homem-Formiga, entra na divisão dos Vingadores, se junta a Hope van Dyne, a Vespa, encontra no Reino Quântico a chave para desfazer o Estalo e depois fica preso lá com a família. Nesta ordem, levam cerca de 11 horas e meia. Os golpes e as piadas carregam os filmes, mas o Reino Quântico que eles exploram importa muito além dos filmes dele.\n\nSe você só tem tempo para alguns, o primeiro filme e Homem-Formiga e a Vespa são o coração do guia; Capitão América: Guerra Civil o mostra com os Vingadores pela primeira vez, e Ultimato é onde o tempo dele no Reino Quântico faz diferença. Homem-Formiga e a Vespa: Quantumania apresenta Kang, o Conquistador, e por isso também faz parte da Saga do Multiverso. Cassie Lang, a filha de Scott, cresce ao longo desses filmes e segue no guia A nova geração, ao lado de outros jovens heróis que continuam o que seus mentores começaram.",
    },
    stops: [
      { id: 'ant-man', weight: 'essential', why: { en: "Scott takes Hank Pym's suit and learns of the Quantum Realm.", 'pt-BR': "Scott veste o traje de Hank Pym e descobre o Reino Quântico." }, spoils: [] },
      { id: 'civil-war', weight: 'essential', why: { en: "Scott joins Steve's side in the airport fight.", 'pt-BR': 'Scott fica do lado de Steve na luta do aeroporto.' }, spoils: [] },
      { id: 'ant-man-wasp', weight: 'essential', why: { en: "Scott and Hope go after Janet in the Quantum Realm.", 'pt-BR': "Scott e Hope vão atrás de Janet no Reino Quântico." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Scott's time in the Quantum Realm gives the Avengers an idea.", 'pt-BR': "O tempo de Scott no Reino Quântico dá uma ideia aos Vingadores." },
        whyFirst: { en: "Scott and the Quantum Realm, in the Avengers' fight with Thanos.", 'pt-BR': "Scott e o Reino Quântico, na luta dos Vingadores contra Thanos." }, spoils: ['endgame'] },
      { id: 'quantumania', weight: 'essential', why: { en: "The family pulled into the Quantum Realm, where Kang waits.", 'pt-BR': "A família tragada pelo Reino Quântico, onde Kang espera." }, spoils: [] },
    ],
  },
  {
    id: 'black-panther',
    group: 'characters',
    color: '#4a3a6a',
    short: { en: 'Black Panther', 'pt-BR': 'Pantera Negra' },
    kind: 'character',
    character: 'tchalla',
    preparesFor: 'black-panther-3',
    reviewed: '2026-12-06',
    name: { en: "Black Panther: T'Challa and Shuri", 'pt-BR': 'Pantera Negra: T’Challa e Shuri' },
    blurb: {
      en: "Wakanda's kings and its next protector.",
      'pt-BR': 'Os reis de Wakanda e sua próxima protetora.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Wakanda's story. These four films follow T'Challa from his first appearance in Captain America: Civil War, where his father is killed, to Black Panther, where he takes the throne and opens Wakanda to the world, and on through the war with Thanos. Black Panther: Wakanda Forever then follows Shuri as she takes up the mantle after T'Challa. In this order they take about 10 hours. With so few stops, each one matters, and the reasons below say why.\n\nChadwick Boseman played T'Challa until his death in 2020, and Wakanda Forever was rewritten around that loss, so the last stop is as much a tribute as a sequel. It also introduces Namor and the underwater kingdom of Talokan, and Namor, Shuri and M'Baku all return in Avengers: Doomsday, which the Catch up before Avengers: Doomsday guide prepares for. If you want more of Wakanda, Eyes of Wakanda, in The animated series guide, tells stories of Wakandan agents from across its history. If you only have time for one film, make it Black Panther; Civil War and Infinity War are here because each gives T'Challa an important moment alongside the Avengers.",
      'pt-BR': "Para quem quer a história de Wakanda. Estes quatro filmes acompanham T'Challa desde a primeira aparição, em Capitão América: Guerra Civil, em que o pai dele é morto, até Pantera Negra, em que ele assume o trono e abre Wakanda para o mundo, e depois pela guerra contra Thanos. Pantera Negra: Wakanda Para Sempre segue Shuri, que assume o manto depois de T'Challa. Nesta ordem, levam cerca de 10 horas. Com tão poucas paradas, cada uma conta, e os motivos abaixo dizem por quê.\n\nChadwick Boseman interpretou T'Challa até sua morte, em 2020, e Wakanda Para Sempre foi reescrito em torno dessa perda, então a última parada é tanto uma homenagem quanto uma continuação. O filme também apresenta Namor e o reino submarino de Talokan, e Namor, Shuri e M'Baku voltam em Vingadores: Doutor Destino, para o qual o guia Prepare-se para Vingadores: Doutor Destino prepara. Para mais de Wakanda, Olhos de Wakanda, no guia As séries animadas, conta histórias de agentes wakandanos ao longo da história. Se você só tem tempo para um filme, que seja Pantera Negra; Guerra Civil e Guerra Infinita estão aqui porque cada um dá a T'Challa um momento importante ao lado dos Vingadores.",
    },
    stops: [
      { id: 'civil-war', weight: 'essential', why: { en: "T'Challa's first appearance, chasing his father's killer.", 'pt-BR': "A primeira aparição de T'Challa, atrás do assassino do pai." }, spoils: [] },
      { id: 'black-panther', weight: 'essential', why: { en: "T'Challa becomes king and decides Wakanda's place in the world.", 'pt-BR': "T'Challa vira rei e decide o lugar de Wakanda no mundo." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "Wakanda opens its gates to fight Thanos.", 'pt-BR': "Wakanda abre os portões para enfrentar Thanos." }, spoils: [] },
      { id: 'wakanda-forever', weight: 'essential', why: { en: "Shuri carries Wakanda forward.", 'pt-BR': "Shuri leva Wakanda adiante." }, spoils: [] },
    ],
  },
  {
    id: 'captain-marvel',
    group: 'characters',
    color: '#8a5a2c',
    short: { en: 'Captain Marvel', 'pt-BR': 'Capitã Marvel' },
    kind: 'character',
    character: 'carol',
    reviewed: '2026-11-22',
    name: { en: 'Captain Marvel', 'pt-BR': 'Capitã Marvel' },
    blurb: {
      en: "Carol Danvers, and the heroes who look up to her.",
      'pt-BR': 'Carol Danvers, e as heroínas que se inspiram nela.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Carol Danvers and the heroes who look up to her. Captain Marvel tells her origin in the 1990s, and Avengers: Endgame brings her into the fight with Thanos. WandaVision introduces Monica Rambeau, the girl Carol knew, now grown and gaining powers of her own, and Ms. Marvel introduces Kamala Khan, Carol's biggest fan. The three of them team up in The Marvels. Three films and two series take about 18 hours in this order, and each stop shows a different side of what it means to carry the name.\n\nThe two series are the stops most likely to be skipped, but they're where Monica and Kamala get their powers, so The Marvels makes much more sense after them. WandaVision is mainly Wanda's story, with Monica's part running through it, so it's worth watching whole. Ms. Marvel is lighter and aimed at a younger audience: a teenager's coming-of-age with superpowers. Carol's own story so far is short, and Endgame shows how she fits among the Avengers. For more of Wanda, the Wanda Maximoff guide follows her through the same series, and Kamala carries on in The next generation.",
      'pt-BR': "Para quem quer Carol Danvers e as heroínas que se inspiram nela. Capitã Marvel conta a origem dela nos anos 1990, e Vingadores: Ultimato a leva para a luta contra Thanos. WandaVision apresenta Monica Rambeau, a menina que Carol conheceu, agora adulta e ganhando poderes, e Ms. Marvel apresenta Kamala Khan, a maior fã de Carol. As três se juntam em As Marvels. Três filmes e duas séries levam cerca de 18 horas nesta ordem, e cada parada mostra um lado diferente do que é carregar esse nome.\n\nAs duas séries são as paradas que mais gente pula, mas é nelas que Monica e Kamala ganham seus poderes, então As Marvels faz muito mais sentido depois delas. WandaVision é sobretudo a história de Wanda, com a parte de Monica atravessando a série, por isso vale ver inteira. Ms. Marvel é mais leve e voltada para um público mais jovem: o amadurecimento de uma adolescente com superpoderes. A história de Carol até aqui é curta, e Ultimato mostra como ela se encaixa entre os Vingadores. Para mais de Wanda, o guia Wanda Maximoff a acompanha pela mesma série, e Kamala continua em A nova geração.",
    },
    stops: [
      { id: 'captain-marvel', weight: 'essential', why: { en: "Carol, in the 1990s, finds out who she was before the Kree.", 'pt-BR': "Carol, nos anos 1990, descobre quem era antes dos Kree." }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "Carol answers Fury's call.", 'pt-BR': "Carol atende ao chamado de Fury." }, spoils: [] },
      { id: 'wandavision', weight: 'essential', why: { en: 'Introduces Monica Rambeau as an adult.', 'pt-BR': 'Apresenta Monica Rambeau adulta.' }, spoils: [] },
      { id: 'ms-marvel', weight: 'essential', why: { en: "Kamala Khan, Carol's biggest fan, gets powers of her own.", 'pt-BR': "Kamala Khan, a maior fã de Carol, ganha poderes próprios." }, spoils: [] },
      { id: 'marvels', weight: 'essential', why: { en: "Carol, Monica and Kamala swap places, and team up.", 'pt-BR': "Carol, Monica e Kamala trocam de lugar e se unem." }, spoils: [] },
    ],
  },
  // Teams (The Avengers above is the fourth)
  {
    id: 'guardians',
    group: 'teams',
    color: '#4e3a7a',
    short: { en: 'Guardians', 'pt-BR': 'Guardiões' },
    kind: 'arc',
    reviewed: '2026-12-06',
    name: { en: 'Guardians of the Galaxy', 'pt-BR': 'Guardiões da Galáxia' },
    blurb: {
      en: "A trilogy about a found family, and where they turn up in between.",
      'pt-BR': 'Uma trilogia sobre uma família escolhida, e por onde eles passam no caminho.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants the Guardians of the Galaxy on their own. Their trilogy tells one story about a group of outcasts who become a family, and this guide adds the two Avengers films where they cross paths with Thanos, since what happens there explains where Vol. 3 begins, and The Guardians of the Galaxy Holiday Special, a short Christmas story set just before it. These five films and a special take about 13 hours in this order. Expect space, jokes and a soundtrack of old pop songs, with a lot more heart than the first film lets on.\n\nJames Gunn directed all three Guardians films and the Holiday Special, and wrote or co-wrote each, which is why they share a voice and a soundtrack, and Vol. 3 closes this version of the team. In Infinity War and Endgame the Guardians share the screen with Thor and the Avengers, so those two stops show them in the bigger story rather than on their own. Thor: Love and Thunder features them briefly, but it isn't needed. If Thanos is the part you want, The Thanos arc follows him through the same films, and the Cosmic guide takes in the rest of the MCU's space stories.",
      'pt-BR': "Para quem quer os Guardiões da Galáxia por conta própria. A trilogia conta uma única história sobre um grupo de desajustados que vira família, e este guia acrescenta os dois filmes dos Vingadores em que eles cruzam o caminho de Thanos, já que o que acontece ali explica onde o Vol. 3 começa, e o Especial de Festas, uma história curta de Natal que se passa pouco antes dele. Estes cinco filmes e um especial levam cerca de 13 horas nesta ordem. Espere espaço, piadas e uma trilha de canções pop antigas, com muito mais emoção do que o primeiro filme deixa transparecer.\n\nJames Gunn dirigiu os três filmes dos Guardiões e o Especial de Festas, e escreveu ou coescreveu cada um, por isso eles têm a mesma voz e a mesma trilha, e o Vol. 3 encerra esta versão da equipe. Em Guerra Infinita e Ultimato, os Guardiões dividem a tela com Thor e os Vingadores, então essas duas paradas os mostram na história maior, e não por conta própria. Thor: Amor e Trovão também os traz rapidamente, mas não é necessário. Se o que você quer é Thanos, O arco de Thanos o acompanha pelos mesmos filmes, e o guia O lado cósmico reúne o resto das histórias espaciais do MCU.",
    },
    stops: [
      { id: 'gotg', weight: 'essential', why: { en: "Five outlaws become a team, and Gamora runs from Thanos.", 'pt-BR': "Cinco foras da lei viram equipe, e Gamora foge de Thanos." }, spoils: [] },
      { id: 'gotg-2', weight: 'essential', why: { en: "Peter Quill meets his father, and the team becomes a family.", 'pt-BR': "Peter Quill conhece o pai, e a equipe vira família." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: "The Guardians find Thor, and Gamora faces Thanos.", 'pt-BR': "Os Guardiões encontram Thor, e Gamora enfrenta Thanos." },
        whyFirst: { en: "The Guardians meet Thor, and then the Avengers.", 'pt-BR': "Os Guardiões encontram Thor, e depois os Vingadores." }, spoils: ['infinity-war'] },
      { id: 'endgame', weight: 'essential', why: { en: 'Where the team stands after Infinity War, and the Gamora Vol. 3 follows.', 'pt-BR': 'Como a equipe fica depois de Guerra Infinita, e a Gamora que o Vol. 3 acompanha.' },
        whyFirst: { en: "The Guardians in the fight with Thanos, on the way to Vol. 3.", 'pt-BR': "Os Guardiões na luta contra Thanos, a caminho do Vol. 3." }, spoils: ['infinity-war', 'endgame'] },
      { id: 'gotg-holiday', weight: 'essential', why: { en: "Christmas on Knowhere, the team's new home, just before Vol. 3.", 'pt-BR': "Natal em Lugar Nenhum, o novo lar da equipe, pouco antes do Vol. 3." }, spoils: [] },
      { id: 'gotg-3', weight: 'essential', why: { en: "Rocket's past catches up with the team.", 'pt-BR': 'O passado de Rocket alcança a equipe.' }, spoils: [] },
    ],
  },
  {
    id: 'thunderbolts',
    group: 'teams',
    color: '#4c4c56',
    short: { en: 'Thunderbolts*', 'pt-BR': '*Os Novos Vingadores' },
    kind: 'arc',
    reviewed: '2026-11-22',
    name: { en: 'Thunderbolts*', 'pt-BR': '*Os Novos Vingadores' },
    blurb: {
      en: 'Where each of the misfits came from, before they end up in one room.',
      'pt-BR': 'De onde vem cada um dos desajustados, antes de acabarem na mesma sala.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone heading into Thunderbolts* who wants to know where each member came from. Bucky Barnes comes from the Captain America films, where he returns as the Winter Soldier; Ghost comes from Ant-Man and the Wasp; John Walker from The Falcon and the Winter Soldier; Yelena Belova and Alexei Shostakov, the Red Guardian, from Black Widow, and Yelena's story goes on in Hawkeye. Thunderbolts* puts them all in one room. Four films and two series take about 19 hours in this order. None of it is homework for the film, but each stop makes a character land harder.\n\nThe team is made of people the MCU has shown as villains or rivals: Bucky as a brainwashed assassin, Ghost as a thief hunting Scott Lang, John Walker as the Captain America who went wrong. That's the point of Thunderbolts*, and it's why their earlier stories are worth seeing. Valentina Allegra de Fontaine, who brings them together, first appears in The Falcon and the Winter Soldier. Yelena, Bucky, Walker, Ghost and the Red Guardian all return in Avengers: Doomsday. For Yelena's whole story, the Black Widow guide follows her from her sister's film on.",
      'pt-BR': "Para quem vai ver *Os Novos Vingadores e quer saber de onde vem cada integrante. Bucky Barnes vem dos filmes do Capitão América, em que volta como o Soldado Invernal; Fantasma vem de Homem-Formiga e a Vespa; John Walker, de Falcão e o Soldado Invernal; Yelena Belova e Alexei Shostakov, o Guardião Vermelho, de Viúva Negra, e a história de Yelena continua em Gavião Arqueiro. *Os Novos Vingadores reúne todos numa sala. Quatro filmes e duas séries levam cerca de 19 horas nesta ordem. Nada disso é obrigatório para o filme, mas cada parada faz um personagem pesar mais.\n\nA equipe é feita de pessoas que o MCU já mostrou como vilões ou rivais: Bucky como um assassino com lavagem cerebral, Fantasma como uma ladra atrás de Scott Lang, John Walker como o Capitão América que deu errado. Esse é o ponto de *Os Novos Vingadores, e é por isso que as histórias anteriores deles valem a pena. Valentina Allegra de Fontaine, que reúne o grupo, aparece primeiro em Falcão e o Soldado Invernal. Yelena, Bucky, Walker, Fantasma e o Guardião Vermelho voltam em Vingadores: Doutor Destino. Para a história completa de Yelena, o guia Viúva Negra a acompanha desde o filme da irmã.",
    },
    stops: [
      { id: 'cap-winter-soldier', weight: 'essential', why: { en: 'Introduces Bucky as the Winter Soldier.', 'pt-BR': 'Apresenta Bucky como o Soldado Invernal.' },
        whyFirst: { en: "Introduces the Winter Soldier.", 'pt-BR': "Apresenta o Soldado Invernal." }, spoils: ['cap-first-avenger', 'cap-winter-soldier'] },
      { id: 'ant-man-wasp', weight: 'essential', why: { en: 'Introduces Ghost.', 'pt-BR': 'Apresenta a Fantasma.' }, spoils: [] },
      { id: 'falcon-winter', weight: 'essential', why: { en: "John Walker's fall, and Valentina's first offer.", 'pt-BR': "A queda de John Walker, e a primeira oferta de Valentina." },
        whyFirst: { en: "John Walker, the new Captain America, and Valentina's first offer.", 'pt-BR': "John Walker, o novo Capitão América, e a primeira oferta de Valentina." }, spoils: ['falcon-winter'] },
      { id: 'black-widow', weight: 'essential', why: { en: "Yelena, Red Guardian and Taskmaster, before the team.", 'pt-BR': "Yelena, Guardião Vermelho e Treinadora, antes da equipe." }, spoils: [] },
      { id: 'hawkeye', weight: 'essential', why: { en: 'Yelena after Black Widow, looking for answers.', 'pt-BR': 'Yelena depois de Viúva Negra, em busca de respostas.' },
        whyFirst: { en: "Yelena after Black Widow, on a mission in New York.", 'pt-BR': "Yelena depois de Viúva Negra, numa missão em Nova York." }, spoils: ['endgame'] },
      { id: 'thunderbolts', weight: 'essential', why: { en: "Valentina's castoffs, forced to work together.", 'pt-BR': "Os descartados de Valentina, obrigados a trabalhar juntos." }, spoils: [] },
    ],
  },
  {
    id: 'next-generation',
    group: 'teams',
    color: '#7a4f2c',
    short: { en: 'Next generation', 'pt-BR': 'Nova geração' },
    kind: 'arc',
    reviewed: '2026-11-22',
    name: { en: 'The next generation', 'pt-BR': 'A nova geração' },
    blurb: {
      en: 'The young heroes the MCU has been gathering since Endgame.',
      'pt-BR': 'Os jovens heróis que o MCU vem reunindo desde Ultimato.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants to meet the heroes likely to carry the MCU forward. These seven stops introduce Kate Bishop, America Chavez, Kamala Khan, Cassie Lang, Billy Maximoff and Riri Williams, most of them teenagers or not much older, each picking something up from an older hero. Three films and four series take about 27 hours in this order. Some of them have already crossed paths; this guide gathers the titles where each one steps up, so you know them when they meet.\n\nMost of these stops are series, and each introduces its hero over a whole season, so the guide is longer than its seven stops suggest. Hawkeye passes the bow to Kate, Ms. Marvel and The Marvels give Kamala her start, Multiverse of Madness brings in America Chavez, Quantumania grows Cassie up, Agatha All Along introduces Billy, and Ironheart follows Riri after Wakanda Forever. Apart from The Marvels, which follows Ms. Marvel, none depends on the others, so you can follow the heroes you like best. Their mentors' guides, like Captain Marvel and Ant-Man, show what each one is inheriting.",
      'pt-BR': "Para quem quer conhecer os heróis que devem levar o MCU adiante. Estas sete paradas apresentam Kate Bishop, America Chavez, Kamala Khan, Cassie Lang, Billy Maximoff e Riri Williams, quase todos adolescentes ou pouco mais velhos, cada um herdando algo de um herói mais experiente. Três filmes e quatro séries levam cerca de 27 horas nesta ordem. Alguns deles já se cruzaram; este guia reúne os títulos em que cada um assume seu papel, para você reconhecê-los quando se encontrarem.\n\nQuase todas estas paradas são séries, e cada uma apresenta seu herói ao longo de uma temporada inteira, então o guia é mais longo do que as sete paradas sugerem. Gavião Arqueiro passa o arco para Kate, Ms. Marvel e As Marvels dão a largada a Kamala, Multiverso da Loucura traz America Chavez, Quantumania faz Cassie crescer, Agatha Desde Sempre apresenta Billy e Coração de Ferro acompanha Riri depois de Wakanda Para Sempre. Fora As Marvels, que vem depois de Ms. Marvel, nenhuma depende das outras, então você pode seguir os heróis de que mais gostar. Os guias dos mentores, como Capitã Marvel e Homem-Formiga, mostram o que cada um está herdando.",
    },
    stops: [
      { id: 'hawkeye', weight: 'essential', why: { en: "Kate Bishop learns from Clint, and earns the name.", 'pt-BR': "Kate Bishop aprende com Clint, e conquista o nome." }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "America Chavez, who opens doors between universes.", 'pt-BR': "America Chavez, que abre portas entre universos." }, spoils: [] },
      { id: 'ms-marvel', weight: 'essential', why: { en: "Kamala Khan finds her powers, and her heritage.", 'pt-BR': "Kamala Khan descobre seus poderes, e suas origens." }, spoils: [] },
      { id: 'quantumania', weight: 'essential', why: { en: 'Cassie Lang suits up.', 'pt-BR': 'Cassie Lang veste o uniforme.' }, spoils: [] },
      { id: 'marvels', weight: 'essential', why: { en: "Kamala's first mission with her heroes, and a team in sight.", 'pt-BR': "A primeira missão de Kamala com suas heroínas, e uma equipe à vista." }, spoils: [] },
      { id: 'agatha', weight: 'essential', why: { en: 'Billy Maximoff, grown up.', 'pt-BR': 'Billy Maximoff, crescido.' },
        whyFirst: { en: "Teen, a young witch who joins Agatha on the Witches' Road.", 'pt-BR': "O Jovem, um bruxo adolescente que se junta a Agatha no Caminho das Bruxas." }, spoils: ['wandavision', 'agatha'] },
      { id: 'ironheart', weight: 'essential', why: { en: "Riri Williams builds her own armor, Tony's heir.", 'pt-BR': "Riri Williams constrói sua própria armadura, herdeira de Tony." }, spoils: [] },
    ],
  },
  // Corners of the universe (the animated series above is the fourth)
  {
    id: 'cosmic',
    group: 'corners',
    color: '#2f4a7a',
    short: { en: 'Cosmic', 'pt-BR': 'Cósmico' },
    kind: 'arc',
    reviewed: '2026-11-18',
    name: { en: 'Cosmic', 'pt-BR': 'O lado cósmico' },
    blurb: {
      en: 'Beyond Earth: the Kree, the Skrulls, the Eternals and the Guardians.',
      'pt-BR': 'Além da Terra: os Kree, os Skrulls, os Eternos e os Guardiões.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who prefers the MCU's space side to its street fights. These five films leave Earth behind or bring the universe to it: the Guardians of the Galaxy, Carol Danvers between the Kree and the Skrulls, the Eternals and the Celestials who made them, The Marvels, and the Fantastic Four facing Galactus on Earth-828. In this order they take about 10 hours. They're only loosely connected, so most work on their own, but together they map the larger universe the Avengers only glimpse.\n\nGuardians of the Galaxy and Captain Marvel are easy starting points; Eternals is the most different, a slower, sweeping story across thousands of years of human history. The Fantastic Four: First Steps happens in its own reality, Earth-828, in a retro future inspired by the 1960s, and the Fantastic Four are part of Doomsday's cast. The Marvels connects Carol's corner of space to Monica and Kamala on Earth. Only The Marvels leans on another stop: it follows on from Captain Marvel. For more of the Guardians, their own guide adds the rest of their trilogy, and The Infinity Stones guide shows how the cosmic objects of the early films tie together.",
      'pt-BR': "Para quem prefere o lado espacial do MCU às lutas nas ruas. Estes cinco filmes deixam a Terra para trás ou trazem o universo até ela: os Guardiões da Galáxia, Carol Danvers entre os Kree e os Skrulls, os Eternos e os Celestiais que os criaram, As Marvels e o Quarteto Fantástico enfrentando Galactus na Terra-828. Nesta ordem, levam cerca de 10 horas. Eles se ligam de forma solta, então a maioria funciona sozinha, mas juntos mostram o universo maior que os Vingadores só vislumbram.\n\nGuardiões da Galáxia e Capitã Marvel são bons pontos de partida; Eternos é o mais diferente, uma história mais lenta e grandiosa que atravessa milhares de anos da história humana. Quarteto Fantástico: Primeiros Passos se passa numa realidade própria, a Terra-828, num futuro retrô inspirado nos anos 1960, e o Quarteto faz parte do elenco de Vingadores: Doutor Destino. As Marvels liga o canto do espaço de Carol a Monica e Kamala na Terra. Só As Marvels depende de outra parada: o filme continua a história de Capitã Marvel. Para mais dos Guardiões, o guia deles acrescenta o resto da trilogia, e o guia As Joias do Infinito mostra como os objetos cósmicos dos primeiros filmes se ligam.",
    },
    stops: [
      { id: 'gotg', weight: 'essential', why: { en: "The galaxy beyond Earth: the Nova Corps, Xandar, the Collector.", 'pt-BR': "A galáxia além da Terra: a Tropa Nova, Xandar, o Colecionador." }, spoils: [] },
      { id: 'captain-marvel', weight: 'essential', why: { en: "The Kree–Skrull war, already raging in the 1990s.", 'pt-BR': "A guerra Kree–Skrull, já em curso nos anos 1990." }, spoils: [] },
      { id: 'eternals', weight: 'essential', why: { en: "The Celestials, the cosmic beings who shaped worlds.", 'pt-BR': "Os Celestiais, seres cósmicos que moldaram mundos." }, spoils: [] },
      { id: 'marvels', weight: 'essential', why: { en: "The Kree's broken homeworld strikes back.", 'pt-BR': "O mundo natal dos Kree, em ruínas, contra-ataca." }, spoils: [] },
      { id: 'fantastic-four', weight: 'essential', why: { en: "Galactus and the Silver Surfer: the cosmos at its biggest.", 'pt-BR': "Galactus e a Surfista Prateada: o cosmos em escala máxima." }, spoils: [] },
    ],
  },
  {
    id: 'street-level',
    group: 'corners',
    color: '#6a2a2a',
    short: { en: 'Street level', 'pt-BR': 'Nas ruas' },
    kind: 'arc',
    reviewed: '2026-12-27',
    name: { en: 'Street level', 'pt-BR': 'Nas ruas' },
    blurb: {
      en: "New York's neighborhood heroes, far from the cosmic fights.",
      'pt-BR': 'Os heróis de bairro de Nova York, longe das lutas cósmicas.',
    },
    // Rewritten when Netflix's series joined the MCU's list (Notion "Netflix's
    // six Marvel series join the MCU", 2026-12-27; draft for Andre's review).
    // Daredevil and The Punisher used to be this guide's picks outside the MCU.
    about: {
      en: "For anyone who wants the MCU at street level, far from the cosmic fights. These eleven stops, ten seasons of TV and a special, trade world-ending threats for personal ones. Most of them follow Matt Murdock, a blind lawyer who fights crime as Daredevil, and Frank Castle, the Punisher, from their first Netflix seasons to Daredevil: Born Again and The Punisher: One Last Kill. Along the way, Hawkeye pairs Clint Barton with Kate Bishop at Christmas, and Echo takes Maya Lopez home to Oklahoma. Together they take about 88 and a half hours. The fights are smaller and the stakes are personal, and apart from Hawkeye everything here is rougher than most of the MCU, so it suits older viewers.\n\nShort on time? Start at Hawkeye: the last five stops take about 24 hours, and Born Again is made so you can start fresh. The Defenders is here because Daredevil's third season picks up from it. Its other three heroes, Jessica Jones, Luke Cage and Danny Rand, each have a series of their own, which you'll find on the Titles page. Matt also appears in Spider-Man: No Way Home and She-Hulk: Attorney at Law, and Kate carries on in The next generation guide. Jessica, Luke and Danny join Matt in Born Again's third season, which is on the way.",
      'pt-BR': "Para quem quer o MCU nas ruas, longe das lutas cósmicas. Estas onze paradas, dez temporadas de séries e um especial, trocam ameaças ao mundo por ameaças pessoais. A maioria acompanha Matt Murdock, um advogado cego que combate o crime como Demolidor, e Frank Castle, o Justiceiro, das primeiras temporadas na Netflix até Demolidor: Renascido e O Justiceiro: Uma Última Morte. No caminho, Gavião Arqueiro junta Clint Barton e Kate Bishop no Natal, e Echo leva Maya Lopez de volta a Oklahoma. Juntas, levam cerca de 88 horas e meia. As lutas são menores e o que está em jogo é pessoal, e, fora Gavião Arqueiro, tudo aqui é mais pesado que a maior parte do MCU, por isso serve melhor a um público adulto.\n\nPouco tempo? Comece em Gavião Arqueiro: as últimas cinco paradas levam cerca de 24 horas, e Demolidor: Renascido foi feita para você começar do zero. Os Defensores está aqui porque a terceira temporada de Demolidor continua a partir dela. Os outros três heróis, Jessica Jones, Luke Cage e Danny Rand, têm cada um sua própria série, que você encontra na página Títulos. Matt também aparece em Homem-Aranha: Sem Volta para Casa e Mulher-Hulk: Defensora de Heróis, e Kate continua no guia A nova geração. Jessica, Luke e Danny se juntam a Matt na terceira temporada de Demolidor: Renascido, que está a caminho.",
    },
    stops: [
      { id: 'daredevil-netflix', weight: 'essential', why: { en: "Blind lawyer Matt Murdock becomes Daredevil, and Wilson Fisk wants the city.", 'pt-BR': "O advogado cego Matt Murdock se torna o Demolidor, e Wilson Fisk quer a cidade." }, spoils: [] },
      { id: 'daredevil-netflix-s2', weight: 'essential', why: { en: "Frank Castle arrives as the Punisher, and Elektra comes back into Matt's life.", 'pt-BR': "Frank Castle chega como o Justiceiro, e Elektra volta à vida de Matt." }, spoils: [] },
      { id: 'the-defenders', weight: 'essential', why: { en: "Matt teams up with Jessica Jones, Luke Cage and Danny Rand.", 'pt-BR': "Matt se junta a Jessica Jones, Luke Cage e Danny Rand." }, spoils: [] },
      { id: 'the-punisher-netflix', weight: 'essential', why: { en: "Frank Castle's own series, and the truth about what happened to his family.", 'pt-BR': "A série do próprio Frank Castle, e a verdade sobre o que aconteceu com sua família." }, spoils: [] },
      { id: 'daredevil-netflix-s3', weight: 'essential', why: { en: "Fisk plots his way out of prison, and Matt has to decide who he is.", 'pt-BR': "Fisk trama sua saída da prisão, e Matt precisa decidir quem ele é." },
        whyFirst: { en: "Matt has to decide who he is, with or without the mask.", 'pt-BR': "Matt precisa decidir quem ele é, com ou sem a máscara." }, spoils: ['daredevil-netflix'] },
      { id: 'the-punisher-netflix-s2', weight: 'essential', why: { en: "Frank protects a teenager on the run.", 'pt-BR': "Frank protege uma adolescente em fuga." }, spoils: [] },
      { id: 'hawkeye', weight: 'essential', why: { en: "Clint and Kate against a New York gang, and who runs it.", 'pt-BR': "Clint e Kate contra uma gangue de Nova York, e quem a comanda." },
        whyFirst: { en: "Clint and Kate against a New York gang, at Christmas.", 'pt-BR': "Clint e Kate contra uma gangue de Nova York, no Natal." }, spoils: ['hawkeye'] },
      { id: 'echo', weight: 'essential', why: { en: "Maya Lopez goes home, with Kingpin on her trail.", 'pt-BR': "Maya Lopez volta para casa, com o Rei do Crime no seu encalço." },
        whyFirst: { en: "Maya Lopez goes home, with a crime empire on her trail.", 'pt-BR': "Maya Lopez volta para casa, com um império do crime no seu encalço." }, spoils: ['hawkeye'] },
      { id: 'daredevil-born-again', weight: 'essential', why: { en: "Matt Murdock and Wilson Fisk, back in Hell's Kitchen.", 'pt-BR': "Matt Murdock e Wilson Fisk, de volta a Hell's Kitchen." }, spoils: [] },
      { id: 'daredevil-born-again-s2', weight: 'essential', why: { en: "New York under Mayor Fisk, and Daredevil fighting back.", 'pt-BR': "Nova York sob o prefeito Fisk, e o Demolidor reagindo." }, spoils: [] },
      { id: 'punisher-one-last-kill', weight: 'essential', why: { en: "Frank Castle, the Punisher, in a story of his own.", 'pt-BR': "Frank Castle, o Justiceiro, numa história só dele." }, spoils: [] },
    ],
  },
  {
    id: 'mystic',
    group: 'corners',
    color: '#4a2a5a',
    short: { en: 'The mystic arts', 'pt-BR': 'Artes místicas' },
    kind: 'arc',
    reviewed: '2026-12-06',
    name: { en: 'The mystic arts', 'pt-BR': 'As artes místicas' },
    blurb: {
      en: 'Sorcerers, witches, monsters and gods of the night.',
      'pt-BR': 'Feiticeiros, bruxas, monstros e deuses da noite.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone drawn to the MCU's magic and its stranger, darker corners. These six stops cover sorcery, witchcraft, Egyptian gods and monsters: Doctor Strange learning the mystic arts, Wanda's grief turning into the Scarlet Witch's power in WandaVision, Marc Spector serving the moon god Khonshu in Moon Knight, the multiverse at its most horror-tinged in Doctor Strange in the Multiverse of Madness, monster hunters gathering at Bloodstone Manor in Werewolf by Night, and Agatha Harkness on the Witches' Road. Two films, three series and a special take about 22 hours in this order. Moon Knight and Werewolf by Night stand apart from the rest, so they work on their own.\n\nWatch WandaVision before Multiverse of Madness; Agatha All Along picks up Agatha Harkness after WandaVision, with songs written for the show. Moon Knight and Werewolf by Night have no ties to the others, so they can be watched at any point. Moon Knight is the darkest of the six; Werewolf by Night, an hour-long homage to old black-and-white monster films, is the shortest. Doctor Strange is the most traditional introduction to magic in the MCU. If you want more of either main character, the Doctor Strange and Wanda Maximoff guides follow them through the rest of the MCU.",
      'pt-BR': "Para quem gosta da magia do MCU e dos cantos mais estranhos e sombrios dele. Estas seis paradas passam por feitiçaria, bruxaria, deuses egípcios e monstros: Doutor Estranho aprendendo as artes místicas, o luto de Wanda virando o poder da Feiticeira Escarlate em WandaVision, Marc Spector servindo ao deus da lua Khonshu em Cavaleiro da Lua, o multiverso no seu tom mais de terror em Doutor Estranho no Multiverso da Loucura, caçadores de monstros reunidos na Mansão Bloodstone em Lobisomem na Noite e Agatha Harkness no Caminho das Bruxas. Dois filmes, três séries e um especial levam cerca de 22 horas nesta ordem. Cavaleiro da Lua e Lobisomem na Noite ficam à parte do resto, então funcionam sozinhos.\n\nAssista a WandaVision antes de Multiverso da Loucura; Agatha Desde Sempre retoma Agatha Harkness depois de WandaVision, com canções compostas para a série. Cavaleiro da Lua e Lobisomem na Noite não têm ligação com os outros, então podem ser vistos a qualquer momento. Cavaleiro da Lua é a mais sombria das seis paradas; Lobisomem na Noite, uma homenagem de uma hora aos velhos filmes de monstro em preto e branco, é a mais curta. Doutor Estranho é a introdução mais tradicional à magia no MCU. Para mais de qualquer um dos dois protagonistas, os guias Doutor Estranho e Wanda Maximoff os acompanham pelo resto do MCU.",
    },
    stops: [
      { id: 'doctor-strange', weight: 'essential', why: { en: "Kamar-Taj and the Ancient One: where the mystic arts begin.", 'pt-BR': "Kamar-Taj e a Anciã: onde começam as artes místicas." }, spoils: [] },
      { id: 'wandavision', weight: 'essential', why: { en: "Chaos magic, and the witch living next door.", 'pt-BR': "Magia do caos, e a bruxa que mora ao lado." },
        whyFirst: { en: "Chaos magic, and a sitcom suburb where nothing is what it seems.", 'pt-BR': "Magia do caos, e um subúrbio de sitcom onde nada é o que parece." }, spoils: ['wandavision'] },
      { id: 'moon-knight', weight: 'essential', why: { en: "Egyptian gods, and a man sharing his life with another.", 'pt-BR': "Deuses egípcios, e um homem que divide a vida com outro." }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: "The Darkhold, the book that corrupts the Scarlet Witch.", 'pt-BR': "O Darkhold, o livro que corrompe a Feiticeira Escarlate." },
        whyFirst: { en: "The Darkhold, a book of dark magic, and the multiverse at its most horror-tinged.", 'pt-BR': "O Darkhold, um livro de magia sombria, e o multiverso no seu tom mais de terror." }, spoils: ['wandavision', 'multiverse-madness'] },
      { id: 'werewolf-by-night', weight: 'essential', why: { en: "Monster hunters, the Bloodstone and a werewolf: the MCU's horror corner.", 'pt-BR': "Caçadores de monstros, a Bloodstone e um lobisomem: o canto de terror do MCU." }, spoils: [] },
      { id: 'agatha', weight: 'essential', why: { en: "Agatha and her coven walk the Witches' Road.", 'pt-BR': "Agatha e seu coven percorrem o Caminho das Bruxas." }, spoils: [] },
    ],
  },
  // Story threads
  {
    id: 'infinity-stones',
    group: 'stories',
    color: '#6a5a2a',
    short: { en: 'Infinity Stones', 'pt-BR': 'Joias do Infinito' },
    kind: 'arc',
    reviewed: '2026-11-18',
    name: { en: 'The Infinity Stones', 'pt-BR': 'As Joias do Infinito' },
    blurb: {
      en: 'One stop for each stone, from its first appearance to Thanos.',
      'pt-BR': 'Uma parada para cada joia, da primeira aparição até Thanos.',
    },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants to know where each Infinity Stone came from before Thanos comes for them. Each of the first five films brings one stone into the story: the Space Stone in the Tesseract, the Mind Stone in Loki's scepter, the Reality Stone as the Aether, the Power Stone on Morag and the Time Stone in the Eye of Agamotto. Avengers: Infinity War finds the sixth, the Soul Stone, and puts them all in one gauntlet. These six films take about 13 hours in this order.\n\nThe stones arrive across the Infinity Saga out of order, and some are named as stones only later: the Tesseract gets its story in Captain America: The First Avenger, and Loki's scepter is revealed to hold the Mind Stone only in Age of Ultron. The Soul Stone stays hidden until Infinity War, on Vormir. Endgame isn't a stop here, because it's about the stones being gathered again rather than found, but The Infinity Saga essentials includes it. The Thanos arc follows the man who wants all six, and the Cosmic guide takes in the rest of the MCU's space stories.",
      'pt-BR': "Para quem quer saber de onde veio cada Joia do Infinito antes de Thanos ir atrás delas. Cada um dos cinco primeiros filmes traz uma joia para a história: a Joia do Espaço no Tesseract, a Joia da Mente no cetro de Loki, a Joia da Realidade como o Éter, a Joia do Poder em Morag e a Joia do Tempo no Olho de Agamotto. Vingadores: Guerra Infinita encontra a sexta, a Joia da Alma, e reúne todas numa manopla. Estes seis filmes levam cerca de 13 horas nesta ordem.\n\nAs joias chegam fora de ordem ao longo da Saga do Infinito, e algumas só são chamadas de joias mais tarde: o Tesseract ganha sua história em Capitão América: O Primeiro Vingador, e só em Era de Ultron se revela que o cetro de Loki guarda a Joia da Mente. A Joia da Alma fica escondida até Guerra Infinita, em Vormir. Ultimato não é uma parada aqui, porque trata de reunir as joias de novo, e não de encontrá-las, mas O essencial da Saga do Infinito o inclui. O arco de Thanos acompanha quem quer as seis, e o guia O lado cósmico reúne o resto das histórias espaciais do MCU.",
    },
    stops: [
      { id: 'cap-first-avenger', weight: 'essential', why: { en: 'Space: the Tesseract.', 'pt-BR': 'Espaço: o Tesseract.' }, spoils: [] },
      { id: 'avengers', weight: 'essential', why: { en: "Mind: Loki's scepter.", 'pt-BR': 'Mente: o cetro de Loki.' }, spoils: [] },
      { id: 'thor-dark-world', weight: 'essential', why: { en: 'Reality: the Aether.', 'pt-BR': 'Realidade: o Éter.' }, spoils: [] },
      { id: 'gotg', weight: 'essential', why: { en: 'Power: the Orb.', 'pt-BR': 'Poder: o Orbe.' }, spoils: [] },
      { id: 'doctor-strange', weight: 'essential', why: { en: 'Time: the Eye of Agamotto.', 'pt-BR': 'Tempo: o Olho de Agamotto.' }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: 'Soul, and Thanos comes for all six.', 'pt-BR': 'Alma, e Thanos vem atrás das seis.' }, spoils: [] },
    ],
  },
  {
    id: 'thanos',
    group: 'stories',
    color: '#5a3a6a',
    short: { en: 'Thanos', 'pt-BR': 'Thanos' },
    kind: 'arc',
    reviewed: '2026-11-18',
    name: { en: 'The Thanos arc', 'pt-BR': 'O arco de Thanos' },
    blurb: {
      en: 'The Mad Titan, from a smile in a credits scene to the snap.',
      'pt-BR': 'O Titã Louco, de um sorriso na cena pós-créditos ao Estalo.',
    },
    // First watch: until every title in blurbSpoils is Seen (Notion "Spoilers:
    // a first-watch mode…").
    blurbFirst: { en: "The Mad Titan, from a smile in a credits scene to the Infinity Stones.", 'pt-BR': "O Titã Louco, de um sorriso na cena pós-créditos às Joias do Infinito." },
    blurbSpoils: ['infinity-war'],
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone who wants Thanos's story without the years of teasing around it. He shows up in a credits scene in 2012, but his story really runs through three films: Guardians of the Galaxy, where his daughters Gamora and Nebula show what kind of father he is; Avengers: Infinity War, where he collects the Infinity Stones; and Avengers: Endgame, where the Avengers fight to undo what he did. These three films take about seven and a half hours in this order. Infinity War is told largely from his side, which is why he stands apart from most MCU villains.\n\nHe's first teased in The Avengers' credits, then seen briefly in Guardians of the Galaxy and Age of Ultron, where he puts on the gauntlet and decides to do the job himself. Infinity War is his film: he goes after the six stones, and his choices drive the story. Endgame is the Avengers' answer. Josh Brolin plays him from Guardians of the Galaxy on, through motion capture. The Infinity Stones guide traces where each stone came from, and The Infinity Saga essentials gives the full eleven years around him, if three films feel too short.",
      'pt-BR': "Para quem quer a história de Thanos sem os anos de provocação em volta dela. Ele aparece numa cena pós-créditos em 2012, mas a história dele de fato passa por três filmes: Guardiões da Galáxia, em que as filhas Gamora e Nebulosa mostram que tipo de pai ele é; Vingadores: Guerra Infinita, em que ele reúne as Joias do Infinito; e Vingadores: Ultimato, em que os Vingadores lutam para desfazer o que ele fez. Estes três filmes levam cerca de sete horas e meia nesta ordem. Guerra Infinita é contado em boa parte do ponto de vista dele, por isso ele se destaca entre os vilões do MCU.\n\nEle é provocado primeiro na cena pós-créditos de Os Vingadores, depois aparece rapidamente em Guardiões da Galáxia e Era de Ultron, quando coloca a manopla e decide fazer o trabalho ele mesmo. Guerra Infinita é o filme dele: ele vai atrás das seis joias, e as escolhas dele movem a história. Ultimato é a resposta dos Vingadores. Josh Brolin o interpreta a partir de Guardiões da Galáxia, com captura de movimento. O guia As Joias do Infinito mostra de onde veio cada joia, e O essencial da Saga do Infinito traz os onze anos inteiros em volta dele, se três filmes parecerem pouco.",
    },
    stops: [
      { id: 'gotg', weight: 'essential', why: { en: "His daughters Gamora and Nebula, and his hunt for the Power Stone.", 'pt-BR': "As filhas Gamora e Nebulosa, e a caçada dele à Joia do Poder." }, spoils: [] },
      { id: 'infinity-war', weight: 'essential', why: { en: 'His film: Thanos goes after the stones.', 'pt-BR': 'O filme dele: Thanos vai atrás das joias.' }, spoils: [] },
      { id: 'endgame', weight: 'essential', why: { en: "What his victory costs, and the Avengers' answer.", 'pt-BR': "O preço da vitória dele, e a resposta dos Vingadores." },
        whyFirst: { en: "The Avengers' answer to Thanos.", 'pt-BR': "A resposta dos Vingadores a Thanos." }, spoils: ['infinity-war'] },
    ],
  },
  // Event guide after Doomsday, made like it
  {
    id: 'before-secret-wars',
    kind: 'event',
    group: 'coming',
    target: 'secret-wars',
    color: '#5a2f4a',
    reviewed: '2026-12-23',
    name: { en: 'Catch up before Avengers: Secret Wars', 'pt-BR': 'Prepare-se para Vingadores: Guerras Secretas' },
    short: { en: 'Before Secret Wars', 'pt-BR': 'Antes de Guerras Secretas' },
    blurb: {
      en: 'The multiverse story so far, on the way to the end of the Multiverse Saga. Nothing about Secret Wars itself.',
      'pt-BR': 'A história do multiverso até aqui, a caminho do fim da Saga do Multiverso. Nada sobre Guerras Secretas em si.',
    },
    done: { en: 'Ready for Secret Wars.', 'pt-BR': 'Pronto para Guerras Secretas.' },
    // Draft for Andre's review (Findability 18, 2026-12-03).
    about: {
      en: "For anyone going to see Avengers: Secret Wars on December 17, 2027 who wants the multiverse story that leads to it. These six stops, four films and two seasons of Loki, follow the multiverse from the TVA's first branching timelines to the collisions between universes, and end with Avengers: Doomsday. Together they take about 19 and a half hours. Nothing here gives away Secret Wars' own story; each stop is in the guide for what it sets up.\n\nIf you've followed the MCU since Endgame, most of this will be familiar: the guide is a refresher of what matters for the multiverse. If you're further behind, start with Catch up before Avengers: Doomsday, which covers the heroes and story threads that lead into Doomsday, then come back here. The Multiverse Saga guide covers similar ground, with Ant-Man and the Wasp: Quantumania and Deadpool & Wolverine in place of The Fantastic Four: First Steps and Doomsday. Spoilers for Secret Wars are kept out, and the stops may change as more about the film is announced.",
      'pt-BR': "Para quem vai ver Vingadores: Guerras Secretas em 16 de dezembro de 2027 e quer a história do multiverso que leva até lá. Estas seis paradas, quatro filmes e duas temporadas de Loki, acompanham o multiverso das primeiras linhas do tempo ramificadas da AVT às colisões entre universos, e terminam em Vingadores: Doutor Destino. Juntas, levam cerca de 19 horas e meia. Nada aqui revela a história de Vingadores: Guerras Secretas; cada parada está no guia pelo que prepara.\n\nSe você acompanha o MCU desde Ultimato, quase tudo aqui vai soar familiar: o guia é uma revisão do que importa para o multiverso. Se está mais atrasado, comece por Prepare-se para Vingadores: Doutor Destino, que cobre os heróis e as histórias que levam a Doutor Destino, e depois volte aqui. O guia A Saga do Multiverso percorre um caminho parecido, com Homem-Formiga e a Vespa: Quantumania e Deadpool & Wolverine no lugar de Quarteto Fantástico: Primeiros Passos e Vingadores: Doutor Destino. Não há spoilers de Guerras Secretas, e as paradas podem mudar conforme mais detalhes do filme forem anunciados.",
    },
    stops: [
      { id: 'loki-s1', weight: 'essential', why: { en: "The TVA, and the first sign the timelines can break.", 'pt-BR': "A AVT, e o primeiro sinal de que as linhas do tempo podem se partir." }, spoils: [] },
      { id: 'no-way-home', weight: 'essential', why: { en: 'Visitors from other universes reach Peter Parker.', 'pt-BR': 'Visitantes de outros universos chegam até Peter Parker.' }, spoils: [] },
      { id: 'multiverse-madness', weight: 'essential', why: { en: 'Incursions: when universes collide.', 'pt-BR': 'Incursões: quando universos colidem.' }, spoils: [] },
      { id: 'loki-s2', weight: 'essential', why: { en: "What holds the multiverse together now, and at what cost.", 'pt-BR': "O que mantém o multiverso de pé agora, e a que preço." },
        whyFirst: { en: "The TVA races to keep the timelines from collapsing.", 'pt-BR': "A AVT corre para impedir que as linhas do tempo desabem." }, spoils: ['loki-s2'] },
      { id: 'fantastic-four', weight: 'essential', why: { en: "The Fantastic Four's Earth, another universe in play.", 'pt-BR': "A Terra do Quarteto Fantástico, outro universo em jogo." }, spoils: [] },
      { id: 'doomsday', weight: 'essential', why: { en: 'The first half of the finale.', 'pt-BR': 'A primeira metade do final.' }, spoils: [] },
    ],
  },
];

// Drafts (none right now) show only where Andre reviews them: on localhost,
// on Vercel previews (*.vercel.app), or when a QA check asks
// (window.__GUIDE_DRAFTS). Never on redthread.tv until approved, when the
// `draft` flags (and `draftGroup`, which moves a guide to its new shelf) are
// removed. Ids stay permanent either way.
const draftsShown = (() => {
  try {
    if ((window as unknown as { __GUIDE_DRAFTS?: boolean }).__GUIDE_DRAFTS === true) return true;
    // The dev server and `npm run preview` (localhost:8126); the QA checks
    // serve from 127.0.0.1 and see what production sees. No import.meta here:
    // the link-preview build step loads this file outside the bundle.
    const host = window.location.hostname;
    return host === 'localhost' || /\.vercel\.app$/.test(host);
  } catch (e) { return false; }
})();
// Typed here, not imported: the link-preview step loads this file on its own.
type MaybeDraft = (typeof ALL_GUIDES)[number] & { draft?: boolean; draftGroup?: string };
// A guide's dated state (`phases` above): 'now' from its target's release
// day in the visitor's market while it is in theaters, 'after' from the day it
// leaves theaters (window.MCU_IN_THEATERS, src/lib/in-theaters.ts), both at
// local midnight; null otherwise. Read on every use, so the page turns on the
// day without a deploy (a page left open turns on its next render).
const dayStart = (iso: string | null | undefined) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null;
};
type Phased = { target?: string; phases?: { now?: Record<string, unknown>; after?: Record<string, unknown> } };
function guidePhase(g: Phased, now = Date.now()): 'now' | 'after' | null {
  const ph = g.phases;
  if (!ph) return null;
  const t = g.target ? (window.TITLES || []).find((x) => x.id === g.target) : null;
  const day = t ? (window.MCU_I18N && window.MCU_I18N.releaseDay ? window.MCU_I18N.releaseDay(t) : t.release) : null;
  const start = dayStart(day);
  if (start === null || now < start) return null;
  const rule = window.MCU_IN_THEATERS;
  const end = rule && day ? dayStart(rule.leavesTheaters(day)) : null;
  if (ph.after && end !== null && now >= end) return 'after';
  return ph.now ? 'now' : null;
}
window.MCU_guidePhase = guidePhase;
// The fields a phase changes read through it: a phase's value, else the
// guide's own.
for (const g of ALL_GUIDES as (Phased & Record<string, unknown>)[]) {
  if (!g.phases) continue;
  const base: Record<string, unknown> = {};
  const keys = new Set([...Object.keys(g.phases.now || {}), ...Object.keys(g.phases.after || {})]);
  for (const k of keys) {
    base[k] = g[k];
    Object.defineProperty(g, k, {
      enumerable: true, configurable: true,
      get() {
        const p = guidePhase(g);
        const over = p && g.phases![p];
        return over && k in over ? over[k] : base[k];
      },
    });
  }
}
window.GUIDES = (ALL_GUIDES as MaybeDraft[])
  .filter((g) => draftsShown || !g.draft)
  .map((g) => (draftsShown && g.draftGroup ? { ...g, group: g.draftGroup } : g));
