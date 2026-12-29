// How magic works in the MCU (Notion "How magic works in the MCU", V7 Batch
// 10): the explainer's words. The board is "44 · Magic · Round 7" in
// Explorations, approved by Andre on 2026-12-27 ("Approve the design"); its
// English is the board's, word for word but for what the ticket's Trail lists.
// Andre approved the Portuguese on 2026-12-27, and on 2026-12-28 the fact
// check's lines and the ones written from his comments, in both languages.
//
// Plain data, no React and no window, like explainers-data.ts, which lists it.
// The page is explainer.tsx's own (`layout: 'kinds'`): a chapter for each kind
// of magic, its people as profiles, and the hero's cards name the kinds.
//
// First watch: every piece says which titles it gives away and opens as those
// are marked Seen, one by one, so a chapter fills in bit by bit. A chapter's
// `spoils` is all of its pieces' titles. The page puts one "Show it" per title
// in a chapter, on the first thing it opens (explainer.tsx, placeWaits).
//
// Avengers: Doomsday (`until`) is stricter: it waits for the film to be Seen in
// Rewatching too, or for "Show it". In First watch only its own chapter says
// that it's there, since a note anywhere else would hint at who comes back.

import type { Explainer, Loc } from './explainers-data';

const t = (en: string, pt: string): Loc => ({ en, 'pt-BR': pt });
const same = (s: string): Loc => ({ en: s, 'pt-BR': s });

const DS = 'doctor-strange';
const RAG = 'thor-ragnarok';
const IW = 'infinity-war';
const CM = 'captain-marvel';
const EG = 'endgame';
const WV = 'wandavision';
const LOKI = 'loki-s1';
const WI = 'what-if';
const SC = 'shang-chi';
const NWH = 'no-way-home';
const MOM = 'multiverse-madness';
const MK = 'moon-knight';
const TL = 'thor-love';
const AGA = 'agatha';
const IH = 'ironheart';
const DOOMSDAY = ['doomsday'];

// The facts' labels.
const FROM = t('Comes from', 'De onde vem');
const COST = t('What it costs', 'O que custa');
const KNOWN = t('Best known for', 'Mais conhecido por');
const KNOWN_SHE = t('Best known for', 'Mais conhecida por');
const HE_CAN = t('What he can do', 'O que ele faz');
const SHE_CAN = t('What she can do', 'O que ela faz');
const DOES = t('What it does', 'O que faz');
const USES = t('Who uses it', 'Quem usa');
const SEE = t('See it in', 'Onde ver');

const OTHER_DIMENSIONS = t('Other dimensions', 'Outras dimensões');
const DS_ONLY = t('Doctor Strange', 'Doutor Estranho');
const DS_IW = t('Doctor Strange and Avengers: Infinity War', 'Doutor Estranho e Vingadores: Guerra Infinita');
const WV_MOM = t('WandaVision and Doctor Strange in the Multiverse of Madness', 'WandaVision e Doutor Estranho no Multiverso da Loucura');

const ONE_SORCERER = t('one more sorcerer', 'mais um feiticeiro');

export const MAGIC: Explainer = {
  id: 'how-magic-works',
  wide: { file: 'wide-magic', y: 12 },
  layout: 'kinds',
  published: '2026-12-28',
  minutes: 15,
  title: t('How magic works in the MCU', 'Como funciona a magia no MCU'),
  findAs: ['Magic in the MCU', 'Every kind of magic in the MCU', 'Where magic comes from in the MCU', 'Magia no MCU', 'Os tipos de magia do MCU', 'De onde vem a magia no MCU'],
  intro: t(
    'Magic in the MCU isn’t one thing. A sorcerer studies it, a witch starts out with it, and Moon Knight borrows it from a god. Here are the seven kinds: who uses them, what they can do, where they come from and what they cost.',
    'A magia do MCU não é uma coisa só. Um feiticeiro estuda para usá-la, uma bruxa já nasce com ela, e o Cavaleiro da Lua a recebe emprestada de um deus. Estes são os sete tipos: quem usa, o que cada um faz, de onde vem e quanto custa.',
  ),
  introSpoils: [],
  dek: t(
    'Sorcerers, witches and everyone else with a spell to cast, and where their power comes from.',
    'Feiticeiros, bruxas e todos os outros que lançam feitiços, e de onde vem o poder deles.',
  ),
  dekSpoils: [],
  promo: t(
    'Sorcerers, witches and everyone else with a spell to cast: where their power comes from, what it can do, and what it costs.',
    'Feiticeiros, bruxas e todos os outros que lançam feitiços: de onde vem o poder deles, o que ele faz e quanto custa.',
  ),
  promoSpoils: [],
  // The Spoilers card names these; the rest of what the page gives away is
  // named once these are Seen.
  notice: [WV, MOM, AGA],
  art: [DS, WV, AGA],
  // The tile is four people, 2 by 2. Too small for a phone card and a link's
  // row, which take one poster (`small`).
  pictures: {
    cover: 'magic-cover.jpg', coverFirst: 'magic-cover.jpg', small: DS,
    card: [DS, WV, AGA], cardFirst: [DS, WV, AGA],
    spoils: [WV],
  },
  index: [],
  spineNotes: [],
  sagas: [],
  who: {
    title: t('Kinds of magic', 'Tipos de magia'),
    cards: [
      { chapter: 0, name: t('The mystic arts', 'As artes místicas'), card: 'magic-hero-strange.jpg', line: t('Doctor Strange, Wong', 'Doutor Estranho, Wong') },
      { chapter: 1, name: t('Dark magic', 'Magia sombria'), card: 'magic-kaecilius.jpg', line: t('Kaecilius, the Ancient One', 'Kaecilius, a Anciã'),
        first: { line: same('Kaecilius'), needs: [DS] } },
      { chapter: 2, name: t('Witchcraft', 'Bruxaria'), card: 'magic-hero-agatha.jpg', line: same('Agatha, Lilia, Rio') },
      { chapter: 3, name: t('Chaos magic', 'Magia do caos'), card: 'magic-hero-wanda.jpg', line: same('Wanda Maximoff, Billy'),
        first: { line: same('Wanda Maximoff'), needs: [WV, AGA] } },
      { chapter: 4, name: t('Asgardian magic', 'Magia asgardiana'), card: 'magic-hero-loki.jpg', line: same('Loki, Sylvie, Frigga'),
        first: { line: same('Loki, Frigga'), needs: [LOKI] } },
      { chapter: 5, name: t('Necromancy', 'Necromancia'), card: 'magic-hero-necromancy.jpg', line: t('Hela, Doctor Strange', 'Hela, Doutor Estranho') },
      { chapter: 6, name: t('Divine magic', 'Magia divina'), card: 'magic-moon-knight.jpg', line: t('Moon Knight, Layla', 'Cavaleiro da Lua, Layla'),
        first: { line: t('Moon Knight', 'Cavaleiro da Lua'), needs: [MK] } },
    ],
  },
  chapters: [
    // ---- 1 -----------------------------------------------------------------
    {
      title: t('The mystic arts', 'As artes místicas'),
      spoils: [DS, EG, NWH],
      blocks: [
        { p: t(
          'Sorcerers aren’t born with magic. They study it at Kamar-Taj, in Nepal, until they can draw energy from other dimensions and shape it. The Ancient One compares a spell to a program: a set of instructions.',
          'Feiticeiros não nascem com magia. Eles estudam em Kamar-Taj, no Nepal, até conseguir puxar energia de outras dimensões e dar forma a ela. A Anciã compara um feitiço a um programa: uma série de instruções.',
        ) },
        { p: t(
          'It starts with Agamotto, the first of them. He made the Eye that Doctor Strange wears, and he built the three Sanctums that protect Earth, in New York, London and Hong Kong. Everyone since has been studying what he worked out.',
          'Tudo começa com Agamotto, o primeiro deles. Ele fez o Olho que o Doutor Estranho usa e construiu os três Sanctums que protegem a Terra, em Nova York, Londres e Hong Kong. Desde então, todos estudam o que ele descobriu.',
        ) },
        { clip: 'magic-memory-spell', needs: [NWH], caption: t(
          'Spider-Man: No Way Home. Strange casts a spell to make the world forget that Peter Parker is Spider-Man.',
          'Homem-Aranha: Sem Volta para Casa. O Doutor Estranho lança um feitiço para o mundo esquecer que Peter Parker é o Homem-Aranha.',
        ) },
        { groups: [{
          title: t('What sorcerers can do', 'O que os feiticeiros fazem'),
          sub: t('Some of what they learn at Kamar-Taj.', 'Parte do que eles aprendem em Kamar-Taj.'),
          items: [
            { how: t('To fight', 'Para lutar'), name: t('Shields and weapons', 'Escudos e armas'), portrait: 'magic-shields.jpg', seenIn: DS, spoils: [],
              blurb: t(
                'Energy from another dimension, held in shape by hand. It can be a shield, a whip or a blade, and it’s gone when they let go.',
                'Energia de outra dimensão, moldada com as mãos. Pode ser um escudo, um chicote ou uma lâmina, e some quando eles soltam.',
              ) },
            { how: t('To travel', 'Para viajar'), name: t('Doorways', 'Portais'), portrait: 'magic-doorways.jpg', seenIn: EG, seenInFirst: DS, spoils: [EG],
              blurb: t(
                'A ring of sparks that opens onto somewhere else. In the last battle against Thanos, they bring whole armies through.',
                'Um anel de faíscas que se abre para outro lugar. Na última batalha contra Thanos, eles trazem exércitos inteiros.',
              ),
              blurbFirst: t(
                'A ring of sparks that opens onto somewhere else. It can be the next room or the other side of the world.',
                'Um anel de faíscas que se abre para outro lugar. Pode ser a sala ao lado ou o outro lado do mundo.',
              ) },
            { how: t('To leave the body', 'Para sair do corpo'), name: t('The astral form', 'A forma astral'), portrait: 'magic-astral.jpg', seenIn: DS, spoils: [DS],
              blurb: t(
                'The soul steps out and moves around without the body. Strange reads this way while he sleeps, and fights this way while Christine Palmer operates on him.',
                'A alma sai e se move sem o corpo. Strange lê assim enquanto dorme, e luta assim enquanto Christine Palmer o opera.',
              ),
              blurbFirst: t(
                'The soul steps out and moves around without the body. Strange uses it to keep reading while he sleeps.',
                'A alma sai e se move sem o corpo. Strange usa isso para continuar lendo enquanto dorme.',
              ) },
            { how: t('To train', 'Para treinar'), name: t('The Mirror Dimension', 'A Dimensão Espelhada'), portrait: 'magic-mirror.jpg', seenIn: NWH, spoils: [NWH],
              blurb: t(
                'A copy of the world where nothing they do touches the real one. They train in it and trap people in it, until Spider-Man traps Strange there.',
                'Uma cópia do mundo onde nada do que eles fazem afeta o real. Eles treinam e prendem pessoas nela, até o Homem-Aranha prender Strange lá.',
              ),
              blurbFirst: t(
                'A copy of the world where nothing they do touches the real one. They train in it, and trap people in it.',
                'Uma cópia do mundo onde nada do que eles fazem afeta o real. Eles treinam nela, e prendem pessoas nela.',
              ) },
          ],
        }] },
        { profiles: [
          { id: 'strange', char: 'strange', picture: 'magic-strange.jpg', name: t('Doctor Strange', 'Doutor Estranho'), by: same('Benedict Cumberbatch'), spoils: [DS],
            text: t(
              'A surgeon whose hands are ruined in a car crash. He goes to Kamar-Taj to heal them, and learns magic instead. He could still use it to fix his hands, but he chooses to stay a sorcerer and protect the world.',
              'Um cirurgião que tem as mãos destruídas em um acidente de carro. Ele vai a Kamar-Taj para curá-las e acaba aprendendo magia. Ainda poderia usá-la para recuperar as mãos, mas escolhe continuar feiticeiro e proteger o mundo.',
            ),
            textFirst: t(
              'A surgeon whose hands are ruined in a car crash. He comes to Kamar-Taj to have them healed, and finds out what else he could learn there.',
              'Um cirurgião que tem as mãos destruídas em um acidente de carro. Ele chega a Kamar-Taj para curá-las, e descobre o que mais poderia aprender ali.',
            ),
            facts: [
              { label: FROM, value: OTHER_DIMENSIONS },
              { label: COST, hold: true, value: t('His old life: his work as a surgeon, and Christine Palmer', 'A antiga vida dele: o trabalho como cirurgião e Christine Palmer') },
              { label: KNOWN, value: t(
                'Doctor Strange and Doctor Strange in the Multiverse of Madness, though he’s in seven more',
                'Doutor Estranho e Doutor Estranho no Multiverso da Loucura, embora apareça em mais sete',
              ) },
            ] },
          { id: 'wong', char: 'wong', picture: 'magic-wong.jpg', name: same('Wong'), by: same('Benedict Wong'), spoils: [NWH],
            text: t(
              'The Sorcerer Supreme, the head of all the sorcerers, is Wong and not Doctor Strange. He starts out as Kamar-Taj’s librarian, and gets the job while Strange is gone in the Blip.',
              'O Mago Supremo, o líder de todos os feiticeiros, é Wong, e não o Doutor Estranho. Ele começa como bibliotecário de Kamar-Taj e assume o cargo durante O Blip, enquanto Strange está ausente.',
            ),
            textFirst: t(
              'He looks after Kamar-Taj’s library when Strange first arrives, and ends up fighting beside him.',
              'Ele cuida da biblioteca de Kamar-Taj quando Strange chega, e acaba lutando ao lado dele.',
            ),
            facts: [
              { label: FROM, value: OTHER_DIMENSIONS },
              { label: KNOWN, value: t('Doctor Strange in the Multiverse of Madness and She-Hulk', 'Doutor Estranho no Multiverso da Loucura e Mulher-Hulk') },
            ] },
        ] },
        { aside: {
          title: t('Can anyone learn it?', 'Qualquer um pode aprender?'),
          body: t(
            'Ned Leeds says there’s magic in his family, and Strange brushes it off. Then Ned puts on a sling ring and opens a doorway with no training. It can be taken away too: at the end of Doctor Strange, Mordo pulls the magic out of a man who was using it to walk.',
            'Ned Leeds diz que há magia na família dele, e Strange não dá bola. Depois Ned coloca um anel de acesso e abre um portal sem nenhum treino. A magia também pode ser tirada: no fim de Doutor Estranho, Mordo arranca a de um homem que a usava para andar.',
          ),
        }, needs: [NWH, DS] },
        { aside: {
          title: t('What if a spell goes wrong?', 'E se um feitiço der errado?'),
          body: t(
            'Peter Parker keeps changing what he wants while Strange is casting, and the spell breaks. People from other universes who know he’s Spider-Man start turning up in this one. Mordo gave the warning years earlier. He left Kamar-Taj after Strange and the Ancient One broke their own rules, and told Strange that the bill always comes due.',
            'Peter Parker fica mudando o pedido enquanto Strange lança o feitiço, e tudo dá errado. Pessoas de outros universos que sabem que ele é o Homem-Aranha começam a aparecer neste. Mordo tinha avisado anos antes. Ele deixou Kamar-Taj depois que Strange e a Anciã quebraram as próprias regras, e disse a Strange que a conta sempre chega.',
          ),
        }, needs: [NWH, DS] },
      ],
    },
    // ---- 2 -----------------------------------------------------------------
    {
      title: t('Dark magic', 'Magia sombria'),
      spoils: [DS, WI, MOM, IH],
      blocks: [
        { p: t(
          'Dark magic can come from the Dark Dimension, a place outside time. Nothing there gets old and nothing dies. Bring its magic back to Earth and the rules stop applying to you: you don’t age, you’re stronger, and matter and space bend when you tell them to.',
          'A magia sombria pode vir da Dimensão Negra, um lugar fora do tempo. Lá nada envelhece e nada morre. Traga essa magia para a Terra e as regras deixam de valer para você: você não envelhece, fica mais forte, e a matéria e o espaço se dobram quando você manda.',
        ), pFirst: t(
          'Dark magic can come from the Dark Dimension, a place outside time. Nothing there gets old and nothing dies. The price is Dormammu, who rules it and wants every other world to join it.',
          'A magia sombria pode vir da Dimensão Negra, um lugar fora do tempo. Lá nada envelhece e nada morre. O preço é Dormammu, que manda nela e quer que todos os outros mundos façam parte dela.',
        ), spoils: [DS] },
        { p: t(
          'The price is Dormammu, who rules it and wants every other world to join it. The people he gives power to are meant to let him in, by bringing down the Sanctums.',
          'O preço é Dormammu, que manda nela e quer que todos os outros mundos façam parte dela. As pessoas a quem ele dá poder têm de abrir caminho para ele, derrubando os Sanctums.',
        ), needs: [DS] },
        { clip: 'magic-dormammu', needs: [DS], caption: t(
          'Doctor Strange. Strange meets Dormammu in the Dark Dimension, and won’t leave.',
          'Doutor Estranho. Strange encontra Dormammu na Dimensão Negra, e não vai embora.',
        ) },
        { more: [ONE_SORCERER], profiles: [
          { id: 'ancient-one', picture: 'magic-ancient-one.jpg', name: t('The Ancient One', 'A Anciã'), by: same('Tilda Swinton'), needs: [DS], spoils: [],
            text: t(
              'The Sorcerer Supreme who led Kamar-Taj until her death in Doctor Strange. She was centuries old, and she hid how she’d lived that long: she drew on the Dark Dimension, a power she forbade her students to use. She never served Dormammu.',
              'A Maga Suprema que comandou Kamar-Taj até morrer em Doutor Estranho. Tinha séculos de idade e escondia como tinha vivido tanto: usava o poder da Dimensão Negra, que proibia os alunos de usar. Nunca serviu a Dormammu.',
            ),
            facts: [
              { label: FROM, value: t('The Dark Dimension', 'A Dimensão Negra') },
              { label: COST, value: t('Her students. Kaecilius turns on her, and Mordo walks away.', 'Os alunos. Kaecilius se volta contra ela, e Mordo vai embora.') },
              { label: KNOWN_SHE, value: t('Doctor Strange and Avengers: Endgame', 'Doutor Estranho e Vingadores: Ultimato') },
            ] },
          { id: 'kaecilius', picture: 'magic-kaecilius.jpg', name: same('Kaecilius'), by: same('Mads Mikkelsen'), spoils: [DS],
            text: t(
              'He came to Kamar-Taj after losing everyone he loved. He thinks time is what’s cruel, so he wants to give Earth to a place that doesn’t have any, where nobody would die again.',
              'Ele chegou a Kamar-Taj depois de perder todos que amava. Acha que o cruel é o tempo, então quer entregar a Terra a um lugar que não tem tempo, onde ninguém mais morreria.',
            ),
            textFirst: t(
              'A student who turned against Kamar-Taj. He came there after losing everyone he loved. He thinks time is what’s cruel, so he wants to give Earth to a place that doesn’t have any.',
              'Um aluno que se voltou contra Kamar-Taj. Chegou lá depois de perder todos que amava. Acha que o cruel é o tempo, então quer entregar a Terra a um lugar que não tem tempo.',
            ),
            facts: [
              { label: FROM, value: t('The Dark Dimension, through Dormammu', 'A Dimensão Negra, por meio de Dormammu') },
              { label: COST, value: t('The skin around his eyes cracks. Then he gets the eternal life he asked for, and it’s torment.', 'A pele em volta dos olhos racha. Depois ele ganha a vida eterna que pediu, e ela é um tormento.'),
                first: t('The skin around his eyes cracks.', 'A pele em volta dos olhos racha.') },
              { label: KNOWN, value: DS_ONLY },
            ] },
        ] },
        { aside: {
          title: t('How do you beat a place with no time?', 'Como se vence um lugar sem tempo?'),
          body: t(
            'Strange brings some with him. He uses the Eye of Agamotto to trap himself and Dormammu in a loop, and dies again and again until Dormammu agrees to leave Earth alone.',
            'Strange leva um pouco de tempo com ele. Usa o Olho de Agamotto para se prender com Dormammu em um ciclo, e morre de novo e de novo até Dormammu aceitar deixar a Terra em paz.',
          ),
        }, needs: [DS] },
        { groups: [{
          title: t('Dark magic from somewhere else', 'Magia sombria de outros lugares'),
          sub: t('The Dark Dimension isn’t the only way in.', 'A Dimensão Negra não é o único caminho.'),
          items: [
            { how: t('A book', 'Um livro'), name: t('The Darkhold', 'O Darkhold'), portrait: 'magic-darkhold.jpg', seenIn: MOM, spoils: [MOM],
              blurb: t(
                'A copy of the spells that Chthon, the first demon, carved into a mountain. It corrupts whoever reads it. Wanda ends up destroying it in every universe.',
                'Uma cópia dos feitiços que Chthon, o primeiro demônio, gravou em uma montanha. Corrompe quem o lê. Wanda acaba destruindo o livro em todos os universos.',
              ),
              blurbFirst: t('A book of dark spells, and a very old one. It corrupts whoever reads it.', 'Um livro de feitiços sombrios, e muito antigo. Corrompe quem o lê.') },
            { how: t('A spell', 'Um feitiço'), name: same('Dreamwalking'), portrait: 'magic-dreamwalking.jpg', seenIn: MOM, needs: [MOM],
              blurb: t(
                'A Darkhold spell that puts you inside another you, in another universe. Wanda uses it to hunt America Chavez. Two other Stranges use it so much that universes collide, which is called an incursion.',
                'Um feitiço do Darkhold que coloca você dentro de outra versão sua, em outro universo. Wanda o usa para caçar America Chavez. Dois outros Stranges o usam tanto que universos colidem, o que se chama incursão.',
              ) },
            { how: t('A deal', 'Um acordo'), howFirst: t('A cloak', 'Uma capa'), name: t('The Hood', 'O Capuz'), portrait: 'magic-hood.jpg', seenIn: IH, spoils: [IH],
              blurb: t(
                'Mephisto gives Parker Robbins a cloak that turns him invisible and bends a bullet’s path. The more he uses it, the more dark veins spread across his back.',
                'Mephisto dá a Parker Robbins uma capa que o deixa invisível e desvia balas. Quanto mais ele a usa, mais veias escuras se espalham pelas costas dele.',
              ),
              blurbFirst: t(
                'Parker Robbins wears a cloak that turns him invisible and bends a bullet’s path. The more he uses it, the more dark veins spread across his back.',
                'Parker Robbins usa uma capa que o deixa invisível e desvia balas. Quanto mais ele a usa, mais veias escuras se espalham pelas costas dele.',
              ) },
            { how: t('Stolen power', 'Poder roubado'), howFirst: t('Another Strange', 'Outro Strange'), name: t('Strange Supreme', 'Strange Supremo'), portrait: 'magic-supreme.jpg', seenIn: WI, seenNote: t('season 1', 'temporada 1'), spoils: [WI],
              blurb: t(
                'To bring Christine Palmer back, he spends centuries absorbing magical creatures. His whole universe collapses, and she dies again.',
                'Para trazer Christine Palmer de volta, ele passa séculos absorvendo criaturas mágicas. O universo inteiro dele desaba, e ela morre de novo.',
              ),
              blurbFirst: t(
                'In his universe, Strange loses Christine Palmer instead of the use of his hands. He turns to dark magic to bring her back.',
                'No universo dele, Strange perde Christine Palmer, e não o movimento das mãos. Ele recorre à magia sombria para trazê-la de volta.',
              ) },
          ],
        }] },
        { aside: {
          title: t('Doctor Doom’s spells', 'Os feitiços do Doutor Destino'),
          body: t(
            'Doom uses dark magic. The inside of his mask is covered in writing, and the workshop that made a replica says it comes from the Darkhold. His last spell takes the life of Steve Rogers’ son, and it turns what’s left of two worlds into Battleworld.',
            'Destino usa magia sombria. A parte de dentro da máscara é coberta de inscrições, e a oficina que fez uma réplica diz que elas vêm do Darkhold. O último feitiço dele custa a vida do filho de Steve Rogers, e transforma o que resta de dois mundos no Battleworld.',
          ),
        }, needs: [MOM], until: DOOMSDAY },
      ],
    },
    // ---- 3 -----------------------------------------------------------------
    {
      title: t('Witchcraft', 'Bruxaria'),
      spoils: [WV, AGA],
      blocks: [
        { p: t(
          'Witches start with power of their own. What they learn is the craft: potions, runes, rituals and spells said out loud. Each of them is best at one part of it, and they’re stronger in a coven.',
          'As bruxas já começam com um poder próprio. O que elas aprendem é o ofício: poções, runas, rituais e feitiços ditos em voz alta. Cada uma é melhor em uma parte, e elas são mais fortes em um coven.',
        ) },
        { p: t(
          'Because the power is in them, it can be taken from them. It can be blocked, bound or drained, and Agatha has done all three.',
          'Como o poder está nelas, pode ser tirado delas. Pode ser bloqueado, amarrado ou drenado, e Agatha já fez os três.',
        ), needs: [WV, AGA] },
        { clip: 'magic-agatha-wanda', needs: [WV], caption: t(
          'WandaVision. Wanda chases Agatha into the sky, and Agatha turns to face her.',
          'WandaVision. Wanda persegue Agatha pelo céu, e Agatha se vira para enfrentá-la.',
        ) },
        { profiles: [
          { id: 'agatha', char: 'agatha', picture: 'magic-agatha.jpg', name: same('Agatha Harkness'), by: same('Kathryn Hahn'), spoils: [WV, AGA],
            text: t(
              'In Salem in 1693, a coven led by her own mother tries her for practicing dark magic. When they turn their power on her, she absorbs it, and they die. She can only do this when another witch’s magic hits her, so she provokes people.',
              'Em Salem, em 1693, um coven liderado pela própria mãe a julga por praticar magia sombria. Quando elas voltam o poder contra Agatha, ela o absorve, e elas morrem. Agatha só consegue fazer isso quando a magia de outra bruxa a atinge, então provoca as pessoas.',
            ),
            textFirst: t(
              'A witch who has been around for centuries. When Agatha All Along starts, her magic is gone, and she needs a coven to get it back.',
              'Uma bruxa que vive há séculos. No começo de Agatha Desde Sempre, ela está sem magia, e precisa de um coven para recuperá-la.',
            ),
            facts: [
              { label: FROM, value: t('Herself, and any witch she can take it from', 'Dela mesma, e de qualquer bruxa de quem consiga tirar'), first: t('Herself', 'Dela mesma') },
              { label: SHE_CAN, value: t('Cast illusions, move things without touching them and walk people through their own memories', 'Cria ilusões, move coisas sem tocar nelas e conduz as pessoas pelas próprias memórias'),
                first: t('Cast illusions and move things without touching them', 'Cria ilusões e move coisas sem tocar nelas') },
              { label: COST, hold: true, value: t('Her life. She gives it up to save Billy, and comes back as a ghost.', 'A vida. Ela a entrega para salvar Billy, e volta como fantasma.') },
              { label: KNOWN_SHE, value: t('WandaVision and Agatha All Along', 'WandaVision e Agatha Desde Sempre'),
                first: t('Agatha All Along. Watch WandaVision first.', 'Agatha Desde Sempre. Assista antes a WandaVision.') },
            ] },
        ] },
        { aside: {
          title: t('What is the Witches’ Road?', 'O que é o Caminho das Bruxas?'),
          body: t(
            'Witches tell stories about a road full of trials. A coven opens it by singing, and whoever reaches the end gets what they’re missing. Agatha and her son made up the song about it. After he died, she spent centuries using the story to trick other witches out of their power. Then, in Agatha All Along, the Road is really there.',
            'As bruxas contam histórias de um caminho cheio de provações. Um coven o abre cantando, e quem chega ao fim recebe o que lhe falta. Agatha e o filho inventaram a canção sobre ele. Depois que ele morreu, ela passou séculos usando a história para enganar outras bruxas e tirar o poder delas. Até que, em Agatha Desde Sempre, o Caminho existe de verdade.',
          ),
          bodyFirst: t(
            'Witches tell stories about a road full of trials. A coven opens it by singing, and whoever reaches the end gets what they’re missing.',
            'As bruxas contam histórias de um caminho cheio de provações. Um coven o abre cantando, e quem chega ao fim recebe o que lhe falta.',
          ),
        }, spoils: [AGA] },
        { groups: [{
          title: t('Her coven', 'O coven dela'),
          sub: t('Walking the Road takes a witch for each part of the craft. These are four of them.', 'Percorrer o Caminho exige uma bruxa para cada parte do ofício. Estas são quatro delas.'),
          items: [
            { how: t('Divination', 'Adivinhação'), name: same('Lilia Calderu'), portrait: 'magic-lilia.jpg', seenIn: AGA, spoils: [AGA],
              blurb: t(
                'She sees things before they happen, and lives parts of her own life out of order. All she saw was death, so she shut it out.',
                'Ela vê as coisas antes que aconteçam, e vive partes da própria vida fora de ordem. Só via morte, então parou de olhar.',
              ),
              blurbFirst: t('She tells fortunes for a living, and she really does see things before they happen.', 'Ela ganha a vida lendo a sorte, e vê mesmo as coisas antes que aconteçam.') },
            { how: t('Potions', 'Poções'), name: same('Jennifer Kale'), portrait: 'magic-jennifer.jpg', seenIn: AGA, spoils: [AGA],
              blurb: t(
                'A healer who has to sell skin care after somebody binds her magic. The person who did it turns out to be Agatha.',
                'Uma curandeira que passa a vender cosméticos depois que alguém amarra sua magia. No fim das contas, foi Agatha.',
              ),
              blurbFirst: t('A healer who has to sell skin care after somebody binds her magic.', 'Uma curandeira que passa a vender cosméticos depois que alguém amarra sua magia.') },
            { how: t('Protection', 'Proteção'), name: same('Alice Wu-Gulliver'), portrait: 'magic-alice.jpg', seenIn: AGA, spoils: [AGA],
              blurb: t(
                'Her family is cursed. Her mother, a rock star, hid a spell to protect her inside a hit song.',
                'A família dela é amaldiçoada. A mãe, uma estrela do rock, escondeu em um sucesso um feitiço para protegê-la.',
              ),
              blurbFirst: t('Her mother was a rock star who believed the family was cursed. Alice isn’t so sure.', 'A mãe dela era uma estrela do rock que acreditava que a família era amaldiçoada. Alice não tem tanta certeza.') },
            { how: t('Green magic', 'Magia verde'), name: same('Rio Vidal'), portrait: 'magic-rio.jpg', seenIn: AGA, spoils: [AGA],
              blurb: t(
                'She looks after everything that grows and everything that dies. She’s Death, and the first green witch.',
                'Ela cuida de tudo o que cresce e de tudo o que morre. É a Morte, e a primeira bruxa verde.',
              ),
              blurbFirst: t('Her magic is with plants, and everything else that grows. She and Agatha go back a long way.', 'A magia dela é com as plantas, e com tudo o mais que cresce. Ela e Agatha se conhecem há muito tempo.') },
          ],
        }] },
        { aside: {
          title: t('How to block a witch', 'Como bloquear uma bruxa'),
          body: t(
            'Agatha tells Wanda that inside a set of runes, only the witch who drew them can use magic. In their last fight, Wanda’s shots seem to miss. She’s drawing runes on the walls around them.',
            'Agatha conta a Wanda que, dentro de um conjunto de runas, só a bruxa que as desenhou pode usar magia. Na última luta das duas, os ataques de Wanda parecem errar o alvo. Ela está desenhando runas nas paredes em volta.',
          ),
        }, needs: [WV] },
        { aside: {
          title: t('Doctor Doom’s three witches', 'As três bruxas do Doutor Destino'),
          body: t(
            'The Haazareth Three are a coven from Latveria, and they work for Doom. They can pass for people they aren’t. One of them pretends to be Mobius, and another one kills Professor X.',
            'As Três Haazareth são um coven da Latvéria, e trabalham para Destino. Conseguem se passar por outras pessoas. Uma delas finge ser Mobius, e outra mata o Professor X.',
          ),
        }, until: DOOMSDAY },
      ],
    },
    // ---- 4 -----------------------------------------------------------------
    {
      title: t('Chaos magic', 'Magia do caos'),
      spoils: [WV, MOM, AGA],
      blocks: [
        { p: t(
          'Chaos magic can make something out of nothing. In the MCU it’s the Scarlet Witch’s magic, and Agatha thought she was only a myth until she saw what Wanda Maximoff could do. Other witches rely on spells and a coven. The Scarlet Witch doesn’t need either.',
          'A magia do caos consegue criar algo do nada. No MCU, é a magia da Feiticeira Escarlate, e Agatha achava que ela era só um mito até ver do que Wanda Maximoff era capaz. As outras bruxas dependem de feitiços e de um coven. A Feiticeira Escarlate não precisa de nenhum dos dois.',
        ), pFirst: t(
          'Chaos magic can make something out of nothing. In the MCU it’s Wanda Maximoff’s magic. In Avengers: Age of Ultron, nobody calls it that. WandaVision is the series that explains where it comes from.',
          'A magia do caos consegue criar algo do nada. No MCU, é a magia de Wanda Maximoff. Em Vingadores: Era de Ultron, ninguém chama isso de magia. WandaVision é a série que explica de onde ela vem.',
        ), spoils: [WV] },
        { p: t(
          'For a long time, nobody calls it magic. In Avengers: Age of Ultron, Wanda’s powers seem to come from Hydra, which experimented on her with the Mind Stone. WandaVision shows that she already had magic as a child, years before that.',
          'Por muito tempo, ninguém chama isso de magia. Em Vingadores: Era de Ultron, os poderes de Wanda parecem vir da Hydra, que fez experimentos nela com a Joia da Mente. WandaVision mostra que ela já tinha magia quando criança, anos antes disso.',
        ), needs: [WV] },
        { clip: 'magic-scarlet-witch', needs: [WV, MOM], caption: t(
          'Doctor Strange in the Multiverse of Madness. Wanda, by now the Scarlet Witch.',
          'Doutor Estranho no Multiverso da Loucura. Wanda, a esta altura já a Feiticeira Escarlate.',
        ) },
        { profiles: [
          { id: 'wanda', char: 'wanda', picture: 'magic-wanda.jpg', pictureFirst: 'magic-wanda-first.jpg', name: same('Wanda Maximoff'), by: same('Elizabeth Olsen'), spoils: [WV, MOM],
            text: t(
              'In Westview, she takes over a town without meaning to. She builds a house, brings back Vision and has two sons, and she can’t say how she did any of it.',
              'Em Westview, ela toma conta de uma cidade sem querer. Constrói uma casa, traz Visão de volta e tem dois filhos, e não sabe dizer como fez nada disso.',
            ),
            textFirst: t(
              'She and her twin brother, Pietro, get their powers from Hydra’s experiments. In WandaVision, she’s living with Vision in a suburb that looks like an old sitcom, and nothing there is what it seems.',
              'Ela e o irmão gêmeo, Pietro, ganham seus poderes nos experimentos da Hydra. Em WandaVision, ela vive com Visão em um subúrbio que parece uma sitcom antiga, e nada ali é o que parece.',
            ),
            facts: [
              { label: FROM, hold: true, value: t('Herself. The Mind Stone made it stronger.', 'Dela mesma. A Joia da Mente a deixou mais forte.') },
              { label: COST, hold: true, value: t('A whole town feels her grief. Later she reads the Darkhold, and it corrupts her.', 'Uma cidade inteira sente o luto dela. Mais tarde ela lê o Darkhold, e ele a corrompe.') },
              { label: KNOWN_SHE, value: WV_MOM },
            ] },
          { id: 'billy', char: 'billy', picture: 'magic-billy.jpg', name: same('Billy Maximoff'), by: same('Joe Locke'), needs: [WV, AGA], spoils: [],
            text: t(
              'Wanda’s son, living in another boy’s body. He wants the Witches’ Road to be real so badly that he makes it, without knowing he’s done it.',
              'Filho de Wanda, vivendo no corpo de outro garoto. Ele quer tanto que o Caminho das Bruxas exista que acaba criando o Caminho, sem saber que fez isso.',
            ),
            facts: [
              { label: FROM, value: t('Himself, the way Wanda’s comes from her', 'Dele mesmo, como a de Wanda vem dela') },
              { label: COST, value: t('Some people don’t survive the Road.', 'Algumas pessoas não sobrevivem ao Caminho.') },
              { label: KNOWN, value: t('Agatha All Along', 'Agatha Desde Sempre') },
            ] },
        ] },
        { aside: {
          title: t('Is she stronger than Doctor Strange?', 'Ela é mais forte que o Doutor Estranho?'),
          body: t(
            'Sam Raimi, who directed them both in Doctor Strange in the Multiverse of Madness, says her magic is stronger than almost anyone’s in the film, and that Strange has the knowledge. In the film, she breaks through Kamar-Taj and all its sorcerers.',
            'Sam Raimi, que dirigiu os dois em Doutor Estranho no Multiverso da Loucura, diz que a magia dela é mais forte que a de quase todos no filme, e que Strange tem o conhecimento. No filme, ela atravessa as defesas de Kamar-Taj e todos os seus feiticeiros.',
          ),
        }, needs: [WV, MOM] },
        { aside: {
          title: t('Who takes it from her', 'Quem tira a magia dela'),
          body: t(
            'Doctor Doom beats Wanda, takes her magic for himself and locks her in his tower.',
            'O Doutor Destino derrota Wanda, toma a magia dela e a tranca na torre dele.',
          ),
        }, needs: [WV, MOM], until: DOOMSDAY },
      ],
    },
    // ---- 5 -----------------------------------------------------------------
    {
      title: t('Asgardian magic', 'Magia asgardiana'),
      spoils: [LOKI, RAG, IW, EG],
      blocks: [
        { p: t(
          'On Earth, magic was a secret for a long time. On Asgard it’s how the place runs. Thor tells Jane Foster that where he comes from, magic and science are the same thing.',
          'Na Terra, a magia foi um segredo por muito tempo. Em Asgard, é como tudo funciona. Thor diz a Jane Foster que, de onde ele vem, magia e ciência são a mesma coisa.',
        ) },
        { p: t(
          'So it isn’t kept for a school or a coven. It’s in the tables that healers use, the weapons and the Bifrost. With his last breath, Heimdall uses what he calls dark magic to send Hulk back to Earth.',
          'Por isso ela não fica restrita a uma escola ou a um coven. Está nas mesas dos curandeiros, nas armas e na Bifrost. No último suspiro, Heimdall usa o que chama de magia sombria para mandar o Hulk de volta à Terra.',
        ), pFirst: t(
          'So it isn’t kept for a school or a coven. It’s in the tables that healers use, the weapons and the Bifrost.',
          'Por isso ela não fica restrita a uma escola ou a um coven. Está nas mesas dos curandeiros, nas armas e na Bifrost.',
        ), spoils: [IW] },
        { clip: 'magic-alioth', needs: [LOKI], caption: t(
          'Loki, season 1. Loki and Sylvie enchant Alioth, the monster that guards the end of time.',
          'Loki, primeira temporada. Loki e Sylvie encantam Alioth, o monstro que guarda o fim dos tempos.',
        ) },
        { profiles: [
          { id: 'loki', char: 'loki', picture: 'magic-loki.jpg', name: same('Loki'), by: same('Tom Hiddleston'), spoils: [RAG, EG],
            text: t(
              'His mother, Frigga, taught him, and she says she was raised by witches. He uses magic mostly to fool people. They attack him, only to find it’s an illusion and the real Loki is behind them.',
              'Quem ensinou foi a mãe, Frigga, que diz ter sido criada por bruxas. Ele usa a magia principalmente para enganar os outros. Quem o ataca descobre que era uma ilusão, e que o verdadeiro Loki está logo atrás.',
            ),
            textFirst: t(
              'His mother, Frigga, taught him. He uses magic mostly to fool people. They attack him, only to find it’s an illusion and the real Loki is behind them.',
              'Quem ensinou foi a mãe, Frigga. Ele usa a magia principalmente para enganar os outros. Quem o ataca descobre que era uma ilusão, e que o verdadeiro Loki está logo atrás.',
            ),
            facts: [
              { label: FROM, value: t('His mother’s lessons', 'Das lições da mãe') },
              { label: HE_CAN, value: t('Make illusions, pass for anyone, hide people from sight and make Valkyrie relive her worst memory', 'Cria ilusões, se passa por qualquer um, esconde pessoas e faz Valquíria reviver sua pior lembrança'),
                first: t('Make illusions, pass for anyone and hide people from sight', 'Cria ilusões, se passa por qualquer um e esconde pessoas') },
              { label: KNOWN, value: t('Thor, The Avengers and Loki', 'Thor, Os Vingadores e Loki') },
            ] },
          { id: 'sylvie', char: 'sylvie', picture: 'magic-sylvie.jpg', name: same('Sylvie'), by: same('Sophia Di Martino'), needs: [LOKI], spoils: [],
            text: t(
              'A version of Loki from another timeline, taken from Asgard as a child. She had nobody to teach her, so she taught herself something he couldn’t do.',
              'Uma versão de Loki de outra linha do tempo, levada de Asgard quando criança. Não teve quem a ensinasse, então aprendeu sozinha algo que ele não sabia fazer.',
            ),
            facts: [
              { label: FROM, value: t('Teaching herself, on the run', 'Do que aprendeu sozinha, em fuga') },
              { label: SHE_CAN, value: t('Touch someone, get inside their mind and take over. She calls it enchantment.', 'Toca em alguém, entra na mente da pessoa e assume o controle. Ela chama isso de encantamento.') },
              { label: KNOWN_SHE, value: t('Both seasons of Loki', 'As duas temporadas de Loki') },
            ] },
        ] },
      ],
    },
    // ---- 6 -----------------------------------------------------------------
    {
      title: t('Necromancy', 'Necromancia'),
      spoils: [RAG, MOM, WV, WI, AGA, IH],
      blocks: [
        { p: t(
          'Necromancy is magic that uses the dead. It doesn’t belong to one place or one school. A sorcerer does it, and so does a goddess.',
          'Necromancia é a magia que usa os mortos. Não pertence a um lugar nem a uma escola. Um feiticeiro faz, e uma deusa também.',
        ), pFirst: t(
          'Necromancy is magic that uses the dead. It doesn’t belong to one place or one school.',
          'Necromancia é a magia que usa os mortos. Não pertence a um lugar nem a uma escola.',
        ), spoils: [MOM] },
        { p: t(
          'Neither of them brings anyone back the way they were. What gets up is a soldier, a wolf, or a body for somebody else to use.',
          'Nenhum dos dois traz alguém de volta como era. O que se levanta é um soldado, um lobo ou um corpo para outra pessoa usar.',
        ), needs: [RAG, MOM] },
        { clip: 'magic-damned-souls', needs: [MOM], caption: t(
          'Doctor Strange in the Multiverse of Madness. Strange wears the souls of the damned as a cloak.',
          'Doutor Estranho no Multiverso da Loucura. Strange veste as almas dos condenados como uma capa.',
        ) },
        { more: [ONE_SORCERER], profiles: [
          { id: 'dead-strange', picture: 'magic-dead-strange.jpg', name: t('Doctor Strange, in a dead body', 'Doutor Estranho, em um corpo morto'), by: same('Benedict Cumberbatch'), needs: [MOM], spoils: [],
            text: t(
              'He’s stuck in another universe, so he uses the Darkhold to get inside the corpse of another Strange and move it from there. When the souls of the damned come to punish him for it, he wears them as a cloak.',
              'Preso em outro universo, ele usa o Darkhold para entrar no cadáver de outro Strange e movê-lo de lá. Quando as almas dos condenados vêm puni-lo por isso, ele as veste como uma capa.',
            ),
            facts: [
              { label: FROM, value: t('The Darkhold', 'Do Darkhold') },
              { label: COST, value: t('A third eye opens in his forehead.', 'Um terceiro olho se abre na testa dele.') },
              { label: SEE, value: t('Doctor Strange in the Multiverse of Madness', 'Doutor Estranho no Multiverso da Loucura') },
            ] },
          { id: 'hela', picture: 'magic-hela.jpg', name: same('Hela'), by: same('Cate Blanchett'), spoils: [RAG],
            text: t(
              'Thor’s older sister, and the goddess of death. She uses the Eternal Flame, a fire kept in Odin’s vault, to raise the soldiers who once fought for her, and her wolf, Fenris.',
              'A irmã mais velha de Thor, e a deusa da morte. Usa a Chama Eterna, um fogo guardado no cofre de Odin, para reerguer os soldados que um dia lutaram por ela, e seu lobo, Fenris.',
            ),
            textFirst: t(
              'The goddess of death, locked away by Odin for a very long time. She can raise the soldiers who once fought for her.',
              'A deusa da morte, presa por Odin durante muito tempo. Ela consegue reerguer os soldados que um dia lutaram por ela.',
            ),
            facts: [
              { label: FROM, value: t('Asgard itself. The longer she’s there, the stronger she gets.', 'Da própria Asgard. Quanto mais tempo ela fica lá, mais forte se torna.'), first: t('Asgard itself', 'Da própria Asgard') },
              { label: COST, hold: true, value: t('Asgard. Destroying it is the only way to stop her.', 'Asgard. Destruí-la é a única forma de detê-la.') },
              { label: KNOWN_SHE, value: same('Thor: Ragnarok') },
            ] },
        ] },
        { aside: {
          title: t('Can magic bring someone back?', 'A magia pode trazer alguém de volta?'),
          body: t('People keep trying, and there’s always a catch.', 'Muita gente tenta, e sempre há um porém.'),
          parts: [
            { needs: [WV], text: t(
              'The Vision that Wanda makes in WandaVision disappears when her spell ends.',
              'O Visão que Wanda cria em WandaVision desaparece quando o feitiço dela acaba.',
            ) },
            { needs: [WI], text: t(
              'In What If…?, Strange Supreme gets Christine Palmer back for a moment, and it costs him his universe.',
              'Em What If…?, Strange Supremo consegue Christine Palmer de volta por um instante, e isso custa o universo dele.',
            ) },
            { needs: [WV, AGA], text: t(
              'Billy moves into the body of a boy who has just died, and Death calls him an abomination.',
              'Billy passa para o corpo de um garoto que acabou de morrer, e a Morte o chama de abominação.',
            ) },
            { needs: [IH], text: t(
              'In Ironheart, a demon called Mephisto gives Riri Williams her best friend back, and dark veins start to spread up Riri’s arm.',
              'Em Coração de Ferro, um demônio chamado Mephisto devolve a melhor amiga de Riri Williams, e veias escuras começam a se espalhar pelo braço de Riri.',
            ) },
          ],
        }, spoils: [] },
        { aside: {
          title: t('Doctor Doom does it too', 'O Doutor Destino também faz'),
          body: t(
            'He can call up the souls of the damned. He sends them after Steve Rogers, and they carry him to the top of Doom’s tower.',
            'Ele consegue invocar as almas dos condenados. Manda que vão atrás de Steve Rogers, e elas o carregam até o alto da torre de Destino.',
          ),
        }, needs: [MOM], until: DOOMSDAY },
      ],
    },
    // ---- 7 -----------------------------------------------------------------
    {
      title: t('Divine magic', 'Magia divina'),
      spoils: [MK, SC, TL],
      blocks: [
        { p: t(
          'Some gods lend their magic to a person. The person gets strength, armor and a body that heals. The god gets somebody to act for them on Earth. In Moon Knight, that person is called an avatar.',
          'Alguns deuses emprestam sua magia a uma pessoa. A pessoa ganha força, armadura e um corpo que se cura. O deus ganha alguém para agir por ele na Terra. Em Cavaleiro da Lua, essa pessoa é chamada de avatar.',
        ) },
        { p: t(
          'It never stops being the god’s, though. When the other Egyptian gods lock Khonshu inside a statue, Marc Spector goes back to being an ordinary man until Khonshu is freed.',
          'Mas a magia nunca deixa de ser do deus. Quando os outros deuses egípcios prendem Khonshu em uma estátua, Marc Spector volta a ser um homem comum até Khonshu ser libertado.',
        ), needs: [MK] },
        { clip: 'magic-moon-knight', needs: [MK], caption: t(
          'Moon Knight. Khonshu saves Marc, and the suit wraps around him for the first time.',
          'Cavaleiro da Lua. Khonshu salva Marc, e o traje o envolve pela primeira vez.',
        ) },
        { profiles: [
          { id: 'moon-knight', char: 'marc', picture: 'magic-moon-knight.jpg', name: t('Moon Knight', 'Cavaleiro da Lua'), by: same('Oscar Isaac'), spoils: [MK],
            text: t(
              'Marc Spector is dying in the desert when Khonshu, the god of the moon, offers to save him. He shares his body with Steven Grant, and the magic gives each of them a different suit.',
              'Marc Spector está morrendo no deserto quando Khonshu, o deus da lua, se oferece para salvá-lo. Ele divide o corpo com Steven Grant, e a magia dá a cada um deles um traje diferente.',
            ),
            textFirst: t(
              'Marc Spector serves Khonshu, the god of the moon. He shares his body with Steven Grant, and the magic gives each of them a different suit.',
              'Marc Spector serve a Khonshu, o deus da lua. Ele divide o corpo com Steven Grant, e a magia dá a cada um deles um traje diferente.',
            ),
            facts: [
              { label: FROM, value: t('Khonshu', 'De Khonshu') },
              { label: COST, value: t('He has to serve Khonshu in return.', 'Em troca, ele tem de servir a Khonshu.') },
              { label: KNOWN, value: t('Moon Knight', 'Cavaleiro da Lua') },
            ] },
        ] },
        { groups: [{
          title: t('Also on loan', 'Também por empréstimo'),
          sub: t('Four more people using somebody else’s magic.', 'Mais quatro pessoas que usam a magia de outro.'),
          subHeld: t('Three more people using somebody else’s magic.', 'Mais três pessoas que usam a magia de outro.'),
          items: [
            { how: t('From Taweret', 'De Taweret'), name: same('Layla El-Faouly'), seenIn: MK, needs: [MK],
              blurb: t(
                'The goddess of women and children asks Layla to be her avatar. She says yes, but only for now.',
                'A deusa das mulheres e das crianças pede que Layla seja seu avatar. Ela aceita, mas só por enquanto.',
              ) },
            { how: t('From Ammit', 'De Ammit'), name: same('Arthur Harrow'), seenIn: MK, spoils: [MK],
              blurb: t(
                'Khonshu’s avatar before Marc. He changes sides, and judges people with a staff that holds some of Ammit’s power.',
                'O avatar de Khonshu antes de Marc. Ele muda de lado, e julga as pessoas com um cajado que guarda parte do poder de Ammit.',
              ),
              blurbFirst: t('He judges people with a staff that holds some of Ammit’s power.', 'Ele julga as pessoas com um cajado que guarda parte do poder de Ammit.') },
            { how: t('From Thor', 'De Thor'), name: same('Jane Foster'), seenIn: TL, spoils: [TL],
              blurb: t(
                'Thor once asked his hammer to look after her. It makes her a god while she holds it, and leaves her weaker against her cancer.',
                'Thor um dia pediu ao martelo que cuidasse dela. Ele faz de Jane uma deusa enquanto ela o segura, e a deixa mais fraca contra o câncer.',
              ),
              blurbFirst: t('She picks up Thor’s hammer, and it makes her a god while she holds it.', 'Ela pega o martelo de Thor, e ele faz dela uma deusa enquanto o segura.') },
            { how: t('From a dragon', 'De um dragão'), howFirst: t('From Ta Lo', 'De Ta Lo'), name: same('Ying Li'), seenIn: SC, spoils: [SC],
              blurb: t(
                'The Great Protector gives the people of Ta Lo their magic. Shang-Chi’s mother can move the wind, until she leaves to marry Wenwu.',
                'O Grande Protetor dá ao povo de Ta Lo sua magia. A mãe de Shang-Chi consegue mover o vento, até ir embora para se casar com Wenwu.',
              ),
              blurbFirst: t(
                'The people of Ta Lo get their magic from the village’s protector. Shang-Chi’s mother can move the wind.',
                'O povo de Ta Lo recebe sua magia do protetor da aldeia. A mãe de Shang-Chi consegue mover o vento.',
              ) },
          ],
        }] },
      ],
    },
    // ---- 8 -----------------------------------------------------------------
    {
      title: t('Relics', 'Relíquias'),
      spoils: [DS, 'thor', IW, NWH, MOM],
      blocks: [
        { p: t(
          'Mordo tells Strange that some magic is too powerful for a person to hold, so sorcerers put it into objects and let the objects take the strain. Those are relics.',
          'Mordo explica a Strange que certas magias são poderosas demais para uma pessoa suportar, então os feiticeiros as colocam em objetos e deixam que eles aguentem o esforço. São as relíquias.',
        ) },
        { p: t(
          'A relic isn’t a kind of magic. It’s somewhere to keep it, and most kinds have some: the sorcerers’ staffs and cloaks, the witches’ Darkhold, the vault on Asgard.',
          'Uma relíquia não é um tipo de magia. É um lugar para guardá-la, e quase todos os tipos têm as suas: os cajados e mantos dos feiticeiros, o Darkhold das bruxas, o cofre de Asgard.',
        ) },
        { clip: 'magic-apple', caption: t(
          'Doctor Strange. Strange tries the Eye of Agamotto on an apple, and winds it forward and back through time.',
          'Doutor Estranho. Strange testa o Olho de Agamotto em uma maçã, e a faz avançar e voltar no tempo.',
        ) },
        { profiles: [
          { id: 'eye', picture: 'magic-eye.jpg', name: t('The Eye of Agamotto', 'O Olho de Agamotto'), by: t('Made by Agamotto', 'Feito por Agamotto'), spoils: [DS, IW],
            text: t(
              'The Time Stone is inside it, so a sorcerer who knows the spells can control time. After the apple, Strange uses it to bring back pages torn out of a book. Wong and Mordo stop him before he does any real damage.',
              'A Joia do Tempo fica dentro dele, então um feiticeiro que conheça os feitiços controla o tempo. Depois da maçã, Strange o usa para trazer de volta páginas arrancadas de um livro. Wong e Mordo o detêm antes que ele cause um estrago de verdade.',
            ),
            textFirst: t(
              'A sorcerer who knows the spells can use it to control time. After the apple, Strange uses it to bring back pages torn out of a book. Wong and Mordo stop him before he does any real damage.',
              'Um feiticeiro que conheça os feitiços pode usá-lo para controlar o tempo. Depois da maçã, Strange o usa para trazer de volta páginas arrancadas de um livro. Wong e Mordo o detêm antes que ele cause um estrago de verdade.',
            ),
            facts: [
              { label: DOES, value: t('Moves time forward, back or in a loop', 'Move o tempo para a frente, para trás ou em ciclo'), first: t('Moves time forward or back', 'Move o tempo para a frente ou para trás') },
              { label: USES, value: t('The Ancient One, then Doctor Strange, until he hands the stone to Thanos', 'A Anciã, depois o Doutor Estranho, até entregar a joia a Thanos'), first: DS_ONLY },
              { label: SEE, value: DS_IW, first: DS_ONLY },
            ] },
          { id: 'cloak', picture: 'magic-cloak.jpg', name: t('The Cloak of Levitation', 'O Manto da Levitação'), by: t('Kept at the New York Sanctum', 'Guardado no Sanctum de Nova York'), spoils: [],
            text: t(
              'It flies, and it has a mind of its own. The Ancient One calls it fickle. In the middle of a fight it picks Strange, then drags him away from the weapon he wants and toward the one he needs.',
              'Ele voa, e tem vontade própria. A Anciã diz que ele é temperamental. No meio de uma luta, escolhe Strange, e depois o arrasta para longe da arma que ele quer e na direção da que ele precisa.',
            ),
            facts: [
              { label: DOES, value: t('Flies, fights and catches whoever’s wearing it', 'Voa, luta e segura quem o veste') },
              { label: USES, value: DS_ONLY },
              { label: SEE, value: DS_IW },
            ] },
          { id: 'sling-ring', picture: 'magic-sling-ring.jpg', name: t('The sling ring', 'O anel de acesso'), by: t('Standard gear at Kamar-Taj', 'Equipamento padrão em Kamar-Taj'), spoils: [NWH],
            text: t(
              'A ring worn over two fingers. Picture a place, draw a circle in the air, and a doorway opens onto it. Mordo says it’s essential to the mystic arts, so the Ancient One leaves Strange on Everest until he gets it right.',
              'Um anel usado em dois dedos. Imagine um lugar, desenhe um círculo no ar, e um portal se abre para lá. Mordo diz que ele é essencial para as artes místicas, então a Anciã deixa Strange no Everest até ele acertar.',
            ),
            facts: [
              { label: DOES, value: t('Opens a doorway to somewhere else', 'Abre um portal para outro lugar') },
              { label: USES, value: t('The sorcerers of Kamar-Taj, and Ned Leeds', 'Os feiticeiros de Kamar-Taj, e Ned Leeds'), first: t('The sorcerers of Kamar-Taj', 'Os feiticeiros de Kamar-Taj') },
              { label: SEE, value: t('Doctor Strange and Spider-Man: No Way Home', 'Doutor Estranho e Homem-Aranha: Sem Volta para Casa'), first: DS_ONLY },
            ] },
        ] },
        { groups: [
          {
            title: t('More from the sorcerers', 'Mais relíquias dos feiticeiros'),
            sub: t('Five more relics, all from the Doctor Strange films.', 'Mais cinco relíquias, todas dos filmes do Doutor Estranho.'),
            items: [
              { how: t('A spell book', 'Um livro de feitiços'), name: t('Book of Cagliostro', 'Livro de Cagliostro'), portrait: 'magic-cagliostro.jpg', seenIn: DS, spoils: [],
                blurb: t(
                  'A book about time, from the Ancient One’s own collection. Kaecilius tears out the pages that tell him how to reach Dormammu.',
                  'Um livro sobre o tempo, da coleção pessoal da Anciã. Kaecilius arranca as páginas que ensinam como chegar a Dormammu.',
                ) },
              { how: t('A weapon', 'Uma arma'), name: t('Wand of Watoomb', 'Varinha de Watoomb'), portrait: 'magic-wand.jpg', seenIn: DS, spoils: [DS],
                blurb: t(
                  'It takes in energy, makes it stronger and sends it back out. Wong picks it for the fight in Hong Kong.',
                  'Ela absorve energia, a deixa mais forte e a devolve. Wong a escolhe para a luta em Hong Kong.',
                ),
                blurbFirst: t('It takes in energy, makes it stronger and sends it back out.', 'Ela absorve energia, a deixa mais forte e a devolve.') },
              { how: t('A weapon', 'Uma arma'), name: t('Staff of the Living Tribunal', 'Cajado do Tribunal Vivo'), portrait: 'magic-staff.jpg', seenIn: DS, spoils: [],
                blurb: t(
                  'The one Mordo carries. It comes apart into sections and turns into a burning whip.',
                  'O que Mordo carrega. Ele se separa em partes e vira um chicote em brasa.',
                ) },
              { how: t('A trap', 'Uma armadilha'), name: t('Crimson Bands of Cyttorak', 'Faixas Escarlates de Cyttorak'), portrait: 'magic-bands.jpg', seenIn: DS, spoils: [DS],
                blurb: t(
                  'A metal cage that snaps shut around a person and gags them. The Cloak leads Strange to it, and it holds Kaecilius.',
                  'Uma gaiola de metal que se fecha em volta da pessoa e a amordaça. O Manto leva Strange até ela, e ela prende Kaecilius.',
                ),
                blurbFirst: t('A metal cage that snaps shut around a person and gags them.', 'Uma gaiola de metal que se fecha em volta da pessoa e a amordaça.') },
              { how: t('A spell book', 'Um livro de feitiços'), name: t('Book of Vishanti', 'Livro de Vishanti'), portrait: 'magic-vishanti.jpg', seenIn: MOM, spoils: [MOM],
                blurb: t(
                  'The Darkhold’s opposite, kept in the space between universes. It gives a sorcerer whatever they need to beat their enemy. Strange finally reaches it, and Wanda destroys it before he can use it.',
                  'O oposto do Darkhold, guardado no espaço entre os universos. Dá ao feiticeiro o que for preciso para derrotar o inimigo. Strange enfim chega até ele, e Wanda o destrói antes que ele possa usá-lo.',
                ),
                blurbFirst: t(
                  'The Darkhold’s opposite, kept in the space between universes. It gives a sorcerer whatever they need to beat their enemy.',
                  'O oposto do Darkhold, guardado no espaço entre os universos. Dá ao feiticeiro o que for preciso para derrotar o inimigo.',
                ) },
            ],
          },
          {
            title: t('From Asgard', 'De Asgard'),
            sub: t('Four from Odin’s family, and from their enemies.', 'Quatro da família de Odin, e dos inimigos dela.'),
            subHeld: t('Three from Odin’s family, and from their enemies.', 'Três da família de Odin, e dos inimigos dela.'),
            items: [
              { how: t('Thor’s hammer', 'O martelo de Thor'), name: t('Mjølnir', 'Mjölnir'), portrait: 'magic-mjolnir.jpg', seenIn: 'thor', spoils: [],
                blurb: t(
                  'Only someone worthy can lift it. That’s Odin’s doing: he casts a spell on the hammer before he sends it to Earth after Thor.',
                  'Só quem é digno consegue erguê-lo. É coisa de Odin: ele lança um feitiço no martelo antes de mandá-lo à Terra atrás de Thor.',
                ) },
              { how: t('Thor’s axe', 'O machado de Thor'), name: t('Stormbreaker', 'Rompe-Tormentas'), portrait: 'magic-stormbreaker.jpg', seenIn: IW, needs: [IW],
                blurb: t(
                  'Made to kill Thanos. It can call the Bifrost, the bridge between worlds, and nobody has to be worthy to pick it up.',
                  'Feito para matar Thanos. Consegue chamar a Bifrost, a ponte entre os mundos, e ninguém precisa ser digno para pegá-lo.',
                ) },
              { how: t('The king’s spear', 'A lança do rei'), name: same('Gungnir'), portrait: 'magic-gungnir.jpg', seenIn: 'thor', spoils: [],
                blurb: t(
                  'It belongs to whoever rules Asgard. It fires blasts, and whoever holds it commands the Destroyer, a suit of armor with nobody inside.',
                  'Pertence a quem governa Asgard. Dispara rajadas, e quem a segura comanda o Destruidor, uma armadura sem ninguém dentro.',
                ) },
              { how: t('The Frost Giants’ weapon', 'A arma dos Gigantes de Gelo'), name: t('Casket of Ancient Winters', 'Caixa dos Antigos Invernos'), portrait: 'magic-casket.jpg', seenIn: 'thor', spoils: ['thor'],
                blurb: t(
                  'It freezes everything in front of it. When Loki picks it up his skin turns blue, and he learns he was born a Frost Giant.',
                  'Congela tudo o que está na frente. Quando Loki a pega, a pele dele fica azul, e ele descobre que nasceu Gigante de Gelo.',
                ),
                blurbFirst: t(
                  'It freezes everything in front of it. Odin took it from the Frost Giants, and keeps it in his vault.',
                  'Congela tudo o que está na frente. Odin a tomou dos Gigantes de Gelo, e a guarda no cofre.',
                ) },
            ],
          },
        ] },
      ],
    },
    // ---- 9 -----------------------------------------------------------------
    {
      title: t('Avengers: Doomsday', 'Vingadores: Doutor Destino'),
      spoils: [],
      blocks: [
        { p: t(
          'The newest film has magic of its own, and most of it belongs to Doctor Doom.',
          'O filme mais novo tem uma magia só dele, e a maior parte pertence ao Doutor Destino.',
        ), pFirst: t(
          'The newest film has magic of its own. It stays hidden here until you’ve seen it.',
          'O filme mais novo tem uma magia só dele. Ela fica escondida aqui até você assistir.',
        ), until: DOOMSDAY },
        { clip: 'magic-doom', caption: t(
          'Avengers: Doomsday. Doctor Doom’s magic wakes an army of broken Sentinels.',
          'Vingadores: Doutor Destino. A magia de Destino desperta um exército de Sentinelas quebradas.',
        ), until: DOOMSDAY },
        { profiles: [
          { id: 'doom', picture: 'magic-doom.jpg', name: t('Doctor Doom', 'Doutor Destino'), by: same('Robert Downey Jr.'), spoils: [],
            text: t(
              'He rules Latveria, and he has lost his wife and son. He opens portals, stops Thor’s axe with two fingers and keeps Professor X out of his mind. He also wakes broken Sentinels, giant robots built to hunt mutants, and makes them fight for him. To get stronger, he takes power from the people he captures.',
              'Ele governa a Latvéria, e perdeu a mulher e o filho. Abre portais, detém o machado de Thor com dois dedos e mantém o Professor X fora de sua mente. Também reativa Sentinelas quebradas, robôs gigantes feitos para caçar mutantes, e as faz lutar por ele. Para ficar mais forte, toma o poder das pessoas que captura.',
            ),
            facts: [
              { label: FROM, value: t('Dark magic, and power taken from others', 'Da magia sombria, e do poder tirado de outros') },
              { label: COST, value: t('Other people their powers', 'Os poderes de outras pessoas') },
              { label: SEE, value: t('Avengers: Doomsday', 'Vingadores: Doutor Destino') },
            ] },
        ], until: DOOMSDAY },
        { held: { name: t('One more person with magic', 'Mais uma pessoa com magia') }, until: DOOMSDAY },
      ],
    },
    // ---- 10 ----------------------------------------------------------------
    {
      title: t('Is it magic, or a power?', 'É magia ou é um poder?'),
      spoils: [DS, CM, RAG, WV, MOM, SC],
      blocks: [
        { p: t(
          'Lots of people in the MCU can do impossible things, and only some of them are using magic. Marvel hasn’t given a clear rule for telling the two apart, so here’s ours: can it be taught?',
          'Muita gente no MCU faz coisas impossíveis, e só uma parte usa magia. A Marvel ainda não deu uma regra clara para separar uma coisa da outra, então esta é a nossa: dá para ensinar?',
        ) },
        { p: t(
          'Most magic can. It’s taught in schools, written in books, lent by gods and stolen by other witches. A power usually can’t be taught. It’s in the body, by birth, an accident or an experiment. It isn’t a perfect rule. Nobody taught Wanda, and Bruce Banner’s blood is enough to make his cousin a Hulk.',
          'A maior parte da magia dá. É ensinada em escolas, escrita em livros, emprestada por deuses e roubada por outras bruxas. Um poder quase nunca pode ser ensinado. Ele está no corpo, de nascença, por acidente ou por um experimento. A regra não é perfeita. Ninguém ensinou Wanda, e o sangue de Bruce Banner basta para fazer da prima dele uma Hulk.',
        ) },
        { groups: [{
          title: t('The hard cases', 'Os casos difíceis'),
          sub: t('Eight cases that could go either way, and where we’d put them.', 'Oito casos que poderiam ficar de qualquer lado, e onde nós os colocaríamos.'),
          items: [
            { how: t('Both', 'Os dois'), name: same('Thor'), portrait: 'magic-thor.jpg', seenIn: RAG, seenInFirst: 'thor', spoils: [RAG],
              blurb: t(
                'The lightning is his own. He only finds that out after his sister breaks his hammer. The spell on that hammer is magic: Odin casts it, and it gives Thor’s power to anyone worthy.',
                'Os raios são dele. Ele só descobre isso depois que a irmã quebra o martelo. O feitiço naquele martelo é magia: é de Odin, e dá o poder de Thor a quem for digno.',
              ),
              blurbFirst: t(
                'Thor was born a god. The spell on his hammer is magic: Odin casts it, and it gives Thor’s power to anyone worthy.',
                'Thor nasceu deus. O feitiço no martelo dele é magia: é de Odin, e dá o poder de Thor a quem for digno.',
              ) },
            { how: t('A power', 'Um poder'), name: t('Captain Marvel', 'Capitã Marvel'), portrait: 'magic-captain-marvel.jpg', seenIn: CM, spoils: [CM],
              blurb: t(
                'An engine explodes and her body takes in the energy. There’s no spell. She can be trained to control it, but nobody else can be taught to do it.',
                'Um motor explode, e o corpo dela absorve a energia. Não há feitiço. Ela pode treinar para controlá-la, mas ninguém mais pode aprender a fazer isso.',
              ),
              blurbFirst: t(
                'She fires energy from her hands. There’s no spell. She can be trained to control it, but nobody else can be taught to do it.',
                'Ela dispara energia pelas mãos. Não há feitiço. Ela pode treinar para controlá-la, mas ninguém mais pode aprender a fazer isso.',
              ) },
            { how: t('A power, for now', 'Um poder, por enquanto'), howFirst: t('A power', 'Um poder'), name: same('America Chavez'), portrait: 'magic-america.jpg', seenIn: MOM, spoils: [MOM],
              blurb: t(
                'She punches doors open between universes, and has since she was a child. By the end of the film she’s learning magic at Kamar-Taj too.',
                'Ela abre portas entre universos com socos, desde criança. No fim do filme, está aprendendo magia em Kamar-Taj também.',
              ),
              blurbFirst: t('She punches doors open between universes, and has since she was a child.', 'Ela abre portas entre universos com socos, desde criança.') },
            { how: t('Probably a power', 'Provavelmente um poder'), name: t('Ebony Maw', 'Fauce de Ébano'), portrait: 'magic-maw.jpg', seenIn: IW, spoils: [],
              blurb: t(
                'He dresses like a sorcerer and makes fun of Doctor Strange’s spells. But he never casts one. He moves things with his mind, and nobody calls it magic.',
                'Ele se veste como feiticeiro e zomba dos feitiços do Doutor Estranho. Mas nunca lança nenhum. Move as coisas com a mente, e ninguém chama isso de magia.',
              ) },
            { how: t('Nobody knows', 'Ninguém sabe'), name: same('Wenwu'), portrait: 'magic-wenwu.jpg', seenIn: SC, spoils: [SC],
              blurb: t(
                'The Ten Rings keep him young for a thousand years. Wong, Bruce Banner and Carol Danvers all examine them, and none of them can say what they are.',
                'Os Dez Anéis o mantêm jovem por mil anos. Wong, Bruce Banner e Carol Danvers os examinam, e nenhum deles sabe dizer o que são.',
              ),
              blurbFirst: t(
                'The Ten Rings keep him young for a thousand years. Some say he found them in a crater, and others say in a tomb.',
                'Os Dez Anéis o mantêm jovem por mil anos. Uns dizem que ele os achou em uma cratera, e outros, em uma tumba.',
              ) },
            { how: t('Depends who you ask', 'Depende de quem responde'), name: t('Black Panther', 'Pantera Negra'), portrait: 'magic-panther.jpg', seenIn: 'black-panther', spoils: [],
              blurb: t(
                'Wakanda says the goddess Bast led its first king to the heart-shaped herb. It’s also a plant that grew in ground full of vibranium.',
                'Wakanda diz que a deusa Bast guiou seu primeiro rei até a erva em forma de coração. Ela também é uma planta que cresceu em um solo cheio de vibranium.',
              ) },
            { how: t('Neither', 'Nenhum dos dois'), name: t('The Infinity Stones', 'As Joias do Infinito'), portrait: 'magic-infinity-stones.jpg', seenIn: IW, spoils: [DS, WV],
              blurb: t(
                'They’re older than the universe, and no sorcerer made them. But magic and the stones do mix: Strange needs spells to use the Time Stone, and the Mind Stone made Wanda’s magic stronger.',
                'São mais antigas que o universo, e nenhum feiticeiro as fez. Mas a magia e as joias se misturam: Strange precisa de feitiços para usar a Joia do Tempo, e a Joia da Mente deixou a magia de Wanda mais forte.',
              ),
              blurbFirst: t(
                'They’re older than the universe, and no sorcerer made them. Each of the six controls one part of it, such as space or time.',
                'São mais antigas que o universo, e nenhum feiticeiro as fez. Cada uma das seis controla uma parte dele, como o espaço ou o tempo.',
              ) },
            { how: t('Magic, by our rule', 'Magia, pela nossa regra'), name: t('Iron Fist', 'Punho de Ferro'), portrait: 'magic-iron-fist.jpg', spoils: [],
              blurb: t(
                'In the Netflix series, Danny Rand trains for years in a hidden city, then faces a dragon to win this power. Other people had it before him, so it isn’t something he was born with.',
                'Na série da Netflix, Danny Rand treina por anos em uma cidade escondida e depois enfrenta um dragão para conquistar esse poder. Outras pessoas o tiveram antes, então não é algo com que ele nasceu.',
              ) },
          ],
        }] },
      ],
    },
    // ---- 11 ----------------------------------------------------------------
    {
      title: t('Where to start', 'Por onde começar'),
      spoils: [],
      blocks: [
        { p: t(
          'Six titles cover every kind of magic here. This is the order they came out in.',
          'Seis títulos cobrem todos os tipos de magia desta página. Esta é a ordem de lançamento.',
        ) },
        { stops: [
          { title: DS, why: t('The mystic arts, relics and the Dark Dimension.', 'As artes místicas, as relíquias e a Dimensão Negra.'), spoils: [] },
          { title: WV, why: t('Witchcraft and chaos magic.', 'Bruxaria e magia do caos.'), whyFirst: t('Chaos magic, and a sitcom suburb where nothing is what it seems.', 'Magia do caos, e um subúrbio de sitcom onde nada é o que parece.'), spoils: [WV] },
          { title: LOKI, why: t('Asgardian magic, and two people who learned it differently.', 'Magia asgardiana, e duas pessoas que a aprenderam de jeitos diferentes.'), whyFirst: t('Asgardian magic, a long way from Asgard.', 'Magia asgardiana, bem longe de Asgard.'), spoils: [LOKI] },
          { title: MK, why: t('Divine magic, and what a god wants for it.', 'Magia divina, e o que um deus quer em troca.'), spoils: [] },
          { title: MOM, why: t('The Darkhold, the Scarlet Witch, and a sorcerer using a dead body.', 'O Darkhold, a Feiticeira Escarlate e um feiticeiro que usa um corpo morto.'), whyFirst: t('The Darkhold, and magic in more than one universe.', 'O Darkhold, e magia em mais de um universo.'), spoils: [MOM] },
          { title: AGA, why: t('What a coven can do.', 'O que um coven é capaz de fazer.'), spoils: [] },
        ] },
      ],
    },
  ],
};
