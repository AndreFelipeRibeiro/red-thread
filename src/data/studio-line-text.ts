// What each studio line outside the MCU is about, on the complete guide's
// "Beyond the MCU" chapter (Notion "Every Marvel Film and Series: say what
// world each studio line is about"; the English was approved by Andre,
// 2026-12-23; Early Marvel TV and Frost Fight were added with the titles
// check, 2026-12-27). A line isn't always one world, so a line with several
// keeps each story's posters beside its own text.
//
// Both mindsets read all of it: the text says how each story starts, and who
// crosses into the MCU stays in the next chapter. Counts in the text (13
// films, nine films, eight worlds) are typed: recheck them when a line gains
// a title. qa/test-studiolines.js checks that every work is told once.
import type { Loc, StudioLine } from './explainers-data';

export type LineStory = { name: Loc; text: Loc; works: string[] };
export type LineText = {
  /** The closed row's one sentence. */
  line: Loc;
  /** Paragraphs above the posters. */
  intro?: Loc[];
  /** The line's separate stories, each with its own posters. Without them,
   *  every poster follows the intro. */
  stories?: LineStory[];
  /** After everything. */
  outro?: Loc[];
};

export const STUDIO_LINE_TEXT: Record<StudioLine, LineText> = {
  'fox-x-men': {
    line: { en: 'Mutants are real, and much of the world fears them.', 'pt-BR': 'Os mutantes existem, e boa parte do mundo tem medo deles.' },
    intro: [
      { en: 'Charles Xavier runs a school where young mutants learn to live with their powers. His old friend Magneto doesn’t believe people will ever accept them. Many of the films follow that argument. Others follow Logan, the mutant called Wolverine, who would rather be left alone. Deadpool’s two films are set in the same world and make fun of it.',
        'pt-BR': 'Charles Xavier dirige uma escola onde jovens mutantes aprendem a viver com seus poderes. Seu velho amigo Magneto não acredita que as pessoas um dia vão aceitá-los. Muitos dos filmes acompanham essa discussão. Outros acompanham Logan, o mutante chamado Wolverine, que preferia ficar em paz. Os dois filmes do Deadpool se passam no mesmo mundo e fazem piada dele.' },
      { en: 'The 13 films came out over 20 years and don’t always agree with each other, so don’t worry if a date or a face doesn’t match.',
        'pt-BR': 'Os 13 filmes saíram ao longo de 20 anos e nem sempre concordam entre si, então não se preocupe se uma data ou um rosto não bater.' },
    ],
  },
  'fox-x-men-tv': {
    line: { en: 'Two series about mutants, each in a world of its own.', 'pt-BR': 'Duas séries sobre mutantes, cada uma em seu próprio mundo.' },
    stories: [
      { name: { en: 'Legion (2017–2019)', 'pt-BR': 'Legion (2017–2019)' }, works: ['legion'],
        text: { en: 'David Haller was diagnosed with schizophrenia as a boy. Now he suspects the voices he hears are a power. You see the world as David does, so you can’t always trust what’s on screen.',
          'pt-BR': 'David Haller foi diagnosticado com esquizofrenia quando era menino. Agora ele desconfia que as vozes que ouve são um poder. Você vê o mundo como David vê, então nem sempre dá para confiar no que aparece na tela.' } },
      { name: { en: 'The Gifted (2017–2019)', 'pt-BR': 'The Gifted (2017–2019)' }, works: ['the-gifted'],
        text: { en: 'The X-Men have disappeared, and the government hunts mutants. A district attorney learns that his own two children are mutants, and the family goes on the run.',
          'pt-BR': 'Os X-Men desapareceram, e o governo persegue os mutantes. Um promotor descobre que seus dois filhos são mutantes, e a família foge.' } },
    ],
    outro: [{ en: 'Their makers kept both series apart from the films, and from each other.', 'pt-BR': 'Seus criadores mantiveram as duas séries separadas dos filmes, e uma da outra.' }],
  },
  'fox-fantastic-four': {
    line: { en: 'Fox told this team’s story twice, from the beginning each time.', 'pt-BR': 'A Fox contou a história da equipe duas vezes, sempre desde o começo.' },
    stories: [
      { name: { en: 'The first team (2005 and 2007)', 'pt-BR': 'A primeira equipe (2005 e 2007)' }, works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'],
        text: { en: 'Reed Richards goes to space with his friends to study a cosmic storm. It arrives early, and they come home with powers. Chris Evans plays Johnny Storm here. Six years later he took a different role in the MCU, as Captain America. The two characters aren’t connected.',
          'pt-BR': 'Reed Richards vai ao espaço com os amigos para estudar uma tempestade cósmica. Ela chega antes da hora, e eles voltam para casa com poderes. Aqui, Chris Evans faz Johnny Storm. Seis anos depois, ele assumiu outro papel no MCU, o de Capitão América. Os dois personagens não têm ligação.' } },
      { name: { en: 'The 2015 team', 'pt-BR': 'A equipe de 2015' }, works: ['fantastic-four-2015'],
        text: { en: 'This Reed is younger, and his team never goes to space. He helps build a gateway to another dimension, and a trip nobody approved goes badly wrong. The cast is new, and the story has no ties to the earlier films.',
          'pt-BR': 'Este Reed é mais novo, e sua equipe nunca vai ao espaço. Ele ajuda a construir um portal para outra dimensão, e uma viagem que ninguém autorizou dá muito errado. O elenco é novo, e a história não tem ligação com os filmes anteriores.' } },
    ],
  },
  'fox-daredevil-elektra': {
    line: { en: 'A blind lawyer who fights crime at night, and a fighter who becomes an assassin.', 'pt-BR': 'Um advogado cego que combate o crime à noite, e uma lutadora que vira assassina.' },
    intro: [{ en: 'Matt Murdock lost his sight as a boy, and his other senses grew sharper. By day he’s a lawyer in Hell’s Kitchen, and by night he’s Daredevil. In the first film he falls for Elektra Natchios, just as the city’s crime boss hires a killer named Bullseye. The second film is Elektra’s. She now kills for money, until she ends up protecting a father and his daughter.',
      'pt-BR': 'Matt Murdock perdeu a visão quando era menino, e seus outros sentidos ficaram mais aguçados. De dia, ele é advogado em Hell’s Kitchen; de noite, é o Demolidor. No primeiro filme, ele se apaixona por Elektra Natchios bem quando o chefão do crime da cidade contrata um matador chamado Mercenário. O segundo filme é de Elektra. Agora ela mata por dinheiro, até acabar protegendo um pai e sua filha.' }],
  },
  'sony-spider-man': {
    line: { en: 'Peter Parker’s story, told twice with two casts.', 'pt-BR': 'A história de Peter Parker, contada duas vezes, com dois elencos.' },
    stories: [
      { name: { en: 'Tobey Maguire’s films (2002–2007)', 'pt-BR': 'Os filmes de Tobey Maguire (2002–2007)' }, works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'],
        text: { en: 'Peter gets his powers and learns what they cost him: money, sleep, and time with Mary Jane Watson. The three films tell one story, from high school to adult life. His webs come out of his own wrists.',
          'pt-BR': 'Peter ganha seus poderes e descobre o que eles custam: dinheiro, sono e tempo com Mary Jane Watson. Os três filmes contam uma só história, do ensino médio à vida adulta. As teias saem dos próprios pulsos dele.' } },
      { name: { en: 'Andrew Garfield’s films (2012–2014)', 'pt-BR': 'Os filmes de Andrew Garfield (2012–2014)' }, works: ['amazing-spider-man', 'amazing-spider-man-2'],
        text: { en: 'The story starts over. Peter’s parents vanished when he was a boy, and his father’s old briefcase leads him to a company called Oscorp. This Peter builds his own web-shooters, and he falls in love with Gwen Stacy.',
          'pt-BR': 'A história recomeça. Os pais de Peter sumiram quando ele era menino, e a velha pasta do pai o leva a uma empresa chamada Oscorp. Este Peter constrói seus próprios lançadores de teia e se apaixona por Gwen Stacy.' } },
    ],
  },
  'sony-spider-man-universe': {
    line: { en: 'Characters from Spider-Man’s comics, in stories almost without him.', 'pt-BR': 'Personagens dos quadrinhos do Homem-Aranha, em histórias quase sem ele.' },
    stories: [
      { name: { en: 'Venom, Morbius, Madame Web and Kraven (2018–2024)', 'pt-BR': 'Venom, Morbius, Madame Teia e Kraven (2018–2024)' }, works: ['venom-2018', 'venom-let-there-be-carnage', 'morbius', 'madame-web', 'venom-the-last-dance', 'kraven-the-hunter'],
        text: { en: 'Reporter Eddie Brock shares his body with an alien called Venom. Michael Morbius treats his blood disease and wakes up needing blood. Cassandra Webb, a paramedic, starts seeing the future. Kraven hunts criminals. The three Venom films tell one story, and each of the others can be watched alone.',
          'pt-BR': 'O repórter Eddie Brock divide o corpo com um alienígena chamado Venom. Michael Morbius trata sua doença no sangue e acorda precisando de sangue. Cassandra Webb, uma paramédica, começa a ver o futuro. Kraven caça criminosos. Os três filmes do Venom contam uma só história, e cada um dos outros pode ser visto sozinho.' } },
      { name: { en: 'Spider-Noir (2026)', 'pt-BR': 'Spider-Noir (2026)' }, works: ['spider-noir'],
        text: { en: 'It’s the 1930s in New York, and Ben Reilly is an aging private eye. He used to be the city’s only superhero, the Spider, and a new case pulls him back in. The series tells a separate story from the six films, and you can watch it in black and white or in color.',
          'pt-BR': 'É a Nova York dos anos 1930, e Ben Reilly é um detetive particular envelhecido. Ele já foi o único super-herói da cidade, o Aranha, e um novo caso o puxa de volta. A série conta uma história separada dos seis filmes, e você pode vê-la em preto e branco ou em cores.' } },
    ],
  },
  'new-line-blade': {
    line: { en: 'Vampires live among us in secret, and Blade hunts them.', 'pt-BR': 'Vampiros vivem entre nós em segredo, e Blade os caça.' },
    intro: [{ en: 'Blade is half human and half vampire. He and his mentor, Whistler, are at war with the vampires who run things from the shadows. The first film came out in 1998, two years before X-Men and ten before Iron Man. Wesley Snipes plays Blade in all three films. The 2006 series picks up after them, with Kirk “Sticky” Jones in the role.',
      'pt-BR': 'Blade é metade humano, metade vampiro. Ele e seu mentor, Whistler, estão em guerra com os vampiros que mandam em tudo das sombras. O primeiro filme saiu em 1998, dois anos antes de X-Men e dez antes de Homem de Ferro. Wesley Snipes faz Blade nos três filmes. A série de 2006 continua depois deles, com Kirk “Sticky” Jones no papel.' }],
  },
  'before-mcu': {
    line: { en: 'Nine films from several studios, in eight separate worlds.', 'pt-BR': 'Nove filmes de vários estúdios, em oito mundos separados.' },
    intro: [{ en: 'Only the two Ghost Rider films go together. Every other film here stands alone, including three about the Punisher, each with a different Frank Castle.',
      'pt-BR': 'Só os dois filmes do Motoqueiro Fantasma andam juntos. Todos os outros se sustentam sozinhos, inclusive três sobre o Justiceiro, cada um com um Frank Castle diferente.' }],
    stories: [
      { name: { en: 'Howard the Duck (1986)', 'pt-BR': 'Howard, o Super-Herói (1986)' }, works: ['howard-the-duck'],
        text: { en: 'A sarcastic duck from a planet of ducks lands in Cleveland and needs a way home.', 'pt-BR': 'Um pato sarcástico, de um planeta de patos, cai em Cleveland e precisa voltar para casa.' } },
      { name: { en: 'The Punisher (1989)', 'pt-BR': 'O Justiceiro (1989)' }, works: ['the-punisher-1989'],
        text: { en: 'Dolph Lundgren’s Frank Castle lives in the sewers and fights the mob that killed his family.', 'pt-BR': 'O Frank Castle de Dolph Lundgren vive nos esgotos e enfrenta a máfia que matou sua família.' } },
      { name: { en: 'Captain America (1990)', 'pt-BR': 'Capitão América (1990)' }, works: ['captain-america-1990'],
        text: { en: 'Steve Rogers is frozen in the 1940s and wakes up in the 1990s. His enemy, the Red Skull, is still alive.', 'pt-BR': 'Steve Rogers é congelado nos anos 1940 e acorda nos anos 1990. Seu inimigo, o Caveira Vermelha, continua vivo.' } },
      { name: { en: 'Hulk (2003)', 'pt-BR': 'Hulk (2003)' }, works: ['hulk-2003'],
        text: { en: 'Eric Bana’s Bruce Banner survives an accident with gamma radiation, and now anger turns him into the Hulk. The MCU’s The Incredible Hulk (2008) starts over with a new cast.', 'pt-BR': 'O Bruce Banner de Eric Bana sobrevive a um acidente com radiação gama, e agora a raiva o transforma no Hulk. O Incrível Hulk (2008), do MCU, recomeça com um novo elenco.' } },
      { name: { en: 'The Punisher (2004)', 'pt-BR': 'O Justiceiro (2004)' }, works: ['the-punisher-2004'],
        text: { en: 'Thomas Jane’s Frank Castle is an FBI agent in Tampa until a crime boss has his family killed.', 'pt-BR': 'O Frank Castle de Thomas Jane é um agente do FBI em Tampa até que um chefão do crime manda matar sua família.' } },
      { name: { en: 'Man-Thing (2005)', 'pt-BR': 'O Homem-Coisa: A Natureza do Medo (2005)' }, works: ['man-thing'],
        text: { en: 'People keep disappearing in a Louisiana swamp where an oil company is drilling.', 'pt-BR': 'Pessoas não param de sumir em um pântano da Louisiana onde uma empresa de petróleo está perfurando.' } },
      { name: { en: 'Ghost Rider (2007 and 2012)', 'pt-BR': 'Motoqueiro Fantasma (2007 e 2012)' }, works: ['ghost-rider-2007', 'ghost-rider-spirit-of-vengeance'],
        text: { en: 'Stunt rider Johnny Blaze sold his soul as a teenager to cure his father’s cancer. When the devil collects, Johnny becomes a burning skeleton on a motorcycle. Nicolas Cage plays him in both films.', 'pt-BR': 'O dublê de moto Johnny Blaze vendeu a alma na adolescência para curar o câncer do pai. Quando o diabo cobra a dívida, Johnny vira um esqueleto em chamas em uma moto. Nicolas Cage faz o papel nos dois filmes.' } },
      { name: { en: 'Punisher: War Zone (2008)', 'pt-BR': 'O Justiceiro: Em Zona de Guerra (2008)' }, works: ['punisher-war-zone'],
        text: { en: 'Ray Stevenson’s Frank Castle has been at war with the New York mob for five years when a gangster called Jigsaw comes after him.', 'pt-BR': 'O Frank Castle de Ray Stevenson está em guerra com a máfia de Nova York há cinco anos quando um gângster chamado Retalho vem atrás dele.' } },
    ],
  },
  'marvel-tv': {
    line: { en: 'Four series with heroes of their own.', 'pt-BR': 'Quatro séries com heróis próprios.' },
    intro: [
      { en: 'Inhumans is about a royal family from a hidden city on the Moon. In Runaways, teenagers find out their parents are criminals. Cloak & Dagger is about two strangers in New Orleans whose powers are linked. Helstrom follows a brother and sister who hunt evil.',
        'pt-BR': 'Inumanos é sobre uma família real de uma cidade escondida na Lua. Em Fugitivos, adolescentes descobrem que seus pais são criminosos. Manto & Adaga é sobre dois desconhecidos em Nova Orleans com poderes ligados um ao outro. Helstrom acompanha um irmão e uma irmã que caçam o mal.' },
      { en: 'Marvel Television also made Netflix’s six series, Agents of S.H.I.E.L.D. and Agent Carter, and those count in the MCU here. These four don’t: they aren’t on Marvel’s official timeline, and none of them follows people from the films.',
        'pt-BR': 'A Marvel Television também fez as seis séries da Netflix, Agentes da S.H.I.E.L.D. e Agente Carter, e essas contam no MCU aqui. Estas quatro não: elas não estão na linha do tempo oficial da Marvel, e nenhuma acompanha pessoas dos filmes.' },
    ],
  },
  'early-tv': {
    line: { en: 'Twelve series and TV films, in eight separate worlds.', 'pt-BR': 'Doze séries e telefilmes, em oito mundos separados.' },
    intro: [{ en: 'Long before Marvel’s heroes filled movie theaters, they were on TV. The Hulk’s series ran for five seasons and led to three TV films. Everything here has real actors, so animated series aren’t on the list.',
      'pt-BR': 'Muito antes de encher os cinemas, os heróis da Marvel já estavam na TV. A série do Hulk teve cinco temporadas e rendeu três telefilmes. Tudo aqui tem atores de verdade, então as séries animadas não entram na lista.' }],
    stories: [
      { name: { en: 'The Amazing Spider-Man (1977–1979)', 'pt-BR': 'Homem-Aranha (1977–1979)' }, works: ['amazing-spider-man-1977'],
        text: { en: 'Nicholas Hammond’s Peter Parker is a graduate student who sells photos of Spider-Man to the Daily Bugle.', 'pt-BR': 'O Peter Parker de Nicholas Hammond é um estudante de pós-graduação que vende fotos do Homem-Aranha ao Clarim Diário.' } },
      { name: { en: 'The Incredible Hulk (1977–1990)', 'pt-BR': 'O Incrível Hulk (1977–1990)' }, works: ['incredible-hulk-1977', 'hulk-returns-1988', 'hulk-trial-1989', 'hulk-death-1990'],
        text: { en: 'Bill Bixby’s David Banner goes from town to town under false names, looking for a cure. When he gets angry, he becomes the Hulk, played by Lou Ferrigno. The three TV films continue the series. Thor turns up in the first one, and Daredevil in the second.',
          'pt-BR': 'O David Banner de Bill Bixby vai de cidade em cidade com nomes falsos, atrás de uma cura. Quando fica com raiva, ele vira o Hulk, vivido por Lou Ferrigno. Os três telefilmes continuam a série. Thor aparece no primeiro, e o Demolidor, no segundo.' } },
      { name: { en: 'Spider-Man, from Japan (1978–1979)', 'pt-BR': 'Spider-Man, do Japão (1978–1979)' }, works: ['spider-man-toei'],
        text: { en: 'Motorcycle racer Takuya Yamashiro gets his powers from an alien warrior. He also gets a spaceship that turns into a giant robot.', 'pt-BR': 'O piloto de motocicletas Takuya Yamashiro ganha seus poderes de um guerreiro alienígena. Ganha também uma nave que vira um robô gigante.' } },
      { name: { en: 'Dr. Strange (1978)', 'pt-BR': 'Doutor Estranho (1978)' }, works: ['dr-strange-1978'],
        text: { en: 'This Stephen Strange is a psychiatrist, and the Sorcerer Supreme wants him as his successor.', 'pt-BR': 'Este Stephen Strange é psiquiatra, e o Mago Supremo o quer como sucessor.' } },
      { name: { en: 'Captain America’s two TV films (1979)', 'pt-BR': 'Os dois telefilmes do Capitão América (1979)' }, works: ['captain-america-1979', 'captain-america-2-1979'],
        text: { en: 'Reb Brown’s Steve Rogers is an artist in the 1970s. A serum his late father made saves his life and gives him his strength.', 'pt-BR': 'O Steve Rogers de Reb Brown é um artista nos anos 1970. Um soro criado por seu falecido pai salva sua vida e lhe dá sua força.' } },
      { name: { en: 'Generation X (1996)', 'pt-BR': 'Geração X (1996)' }, works: ['generation-x-1996'],
        text: { en: 'Jubilee joins the school where Emma Frost and Sean Cassidy teach young mutants. It came out four years before Fox’s first X-Men film.', 'pt-BR': 'Jubileu entra na escola onde Emma Frost e Sean Cassidy ensinam jovens mutantes. Saiu quatro anos antes do primeiro filme dos X-Men da Fox.' } },
      { name: { en: 'Nick Fury: Agent of S.H.I.E.L.D. (1998)', 'pt-BR': 'Nick Fury: Agente da S.H.I.E.L.D. (1998)' }, works: ['nick-fury-1998'],
        text: { en: 'David Hasselhoff’s Nick Fury comes out of retirement when Hydra returns.', 'pt-BR': 'O Nick Fury de David Hasselhoff deixa a aposentadoria quando a Hidra retorna.' } },
      { name: { en: 'Mutant X (2001–2004)', 'pt-BR': 'Mutante X (2001–2004)' }, works: ['mutant-x'],
        text: { en: 'Secret experiments gave a group of people powers, and they look for others like them. They aren’t the X-Men, and the series shares only its name with a Marvel comic.', 'pt-BR': 'Experimentos secretos deram poderes a um grupo de pessoas, e elas procuram outras como elas. Não são os X-Men, e a série só divide o nome com um quadrinho da Marvel.' } },
    ],
  },
  'sony-animation': {
    line: { en: 'Many worlds, each with its own Spider-Person and its own look.', 'pt-BR': 'Muitos mundos, cada um com sua Pessoa-Aranha e seu próprio visual.' },
    intro: [{ en: 'Miles Morales is a Brooklyn teenager at a new school when a spider bites him. Then a machine opens the way to other dimensions, and he meets other Spider-People, including Gwen Stacy and a worn-out Peter B. Parker. The second film follows Miles into some of their worlds. Each one looks like it was drawn by a different artist. Miles’s is like a printed comic, and Gwen’s is like a watercolor that changes with her mood.',
      'pt-BR': 'Miles Morales é um adolescente do Brooklyn em uma escola nova quando uma aranha o pica. Então uma máquina abre caminho para outras dimensões, e ele conhece outras Pessoas-Aranha, entre elas Gwen Stacy e um Peter B. Parker cansado da vida. O segundo filme acompanha Miles por alguns desses mundos. Cada um parece desenhado por um artista diferente. O de Miles é como um quadrinho impresso, e o de Gwen, como uma aquarela que muda com o humor dela.' }],
  },
  'marvel-animated': {
    line: { en: 'Fifteen films, and most of them tell their own story.', 'pt-BR': 'Quinze filmes, e a maioria conta sua própria história.' },
    stories: [
      { name: { en: 'Ultimate Avengers and Ultimate Avengers 2 (2006)', 'pt-BR': 'Os Supremos e Os Supremos 2 (2006)' }, works: ['ultimate-avengers', 'ultimate-avengers-2'],
        text: { en: 'Nick Fury builds a team around Captain America to fight an alien invasion, first at home and then in Wakanda.', 'pt-BR': 'Nick Fury monta uma equipe em torno do Capitão América para enfrentar uma invasão alienígena, primeiro em casa e depois em Wakanda.' } },
      { name: { en: 'The Invincible Iron Man (2007)', 'pt-BR': 'O Invencível Homem de Ferro (2007)' }, works: ['the-invincible-iron-man'],
        text: { en: 'Tony Stark’s company raises an ancient city in China. A prophecy says its cruel emperor, the Mandarin, will rise too.', 'pt-BR': 'A empresa de Tony Stark traz à tona uma cidade antiga na China. Uma profecia diz que seu imperador cruel, o Mandarim, também vai voltar.' } },
      { name: { en: 'Doctor Strange (2007)', 'pt-BR': 'Doutor Estranho (2007)' }, works: ['doctor-strange-2007'],
        text: { en: 'A surgeon with damaged hands looks for a cure and finds magic.', 'pt-BR': 'Um cirurgião com as mãos lesionadas procura uma cura e encontra a magia.' } },
      { name: { en: 'Next Avengers: Heroes of Tomorrow (2008)', 'pt-BR': 'Os Novos Vingadores: Heróis do Amanhã (2008)' }, works: ['next-avengers'],
        text: { en: 'Ultron has beaten the Avengers, and Tony Stark raises their children in hiding.', 'pt-BR': 'Ultron derrotou os Vingadores, e Tony Stark cria os filhos deles em um esconderijo.' } },
      { name: { en: 'Hulk Vs. (2009) and Thor: Tales of Asgard (2011)', 'pt-BR': 'Hulk Vs. (2009) e Thor: O Filho de Asgard (2011)' }, works: ['hulk-vs', 'thor-tales-of-asgard'],
        text: { en: 'The Hulk faces Wolverine in one story and Thor in another. Tales of Asgard goes back to when Thor and Loki were young.', 'pt-BR': 'O Hulk enfrenta Wolverine em uma história e Thor em outra. O Filho de Asgard volta à juventude de Thor e Loki.' } },
      { name: { en: 'Planet Hulk (2010)', 'pt-BR': 'Planeta Hulk (2010)' }, works: ['planet-hulk'],
        text: { en: 'Earth’s heroes send the Hulk into space, and he’s forced to become a gladiator.', 'pt-BR': 'Os heróis da Terra mandam o Hulk para o espaço, e ele é obrigado a virar gladiador.' } },
      { name: { en: 'Iron Man: Rise of Technovore (2013) and Avengers Confidential (2014)', 'pt-BR': 'Homem de Ferro: A Batalha Contra Ezekiel Stane (2013) e Os Vingadores Confidencial (2014)' }, works: ['iron-man-rise-of-technovore', 'avengers-confidential'],
        text: { en: 'Both come from the Japanese studio Madhouse. The Punisher teams up with Iron Man in the first and Black Widow in the second.', 'pt-BR': 'Os dois são do estúdio japonês Madhouse. O Justiceiro se une ao Homem de Ferro no primeiro e à Viúva Negra no segundo.' } },
      { name: { en: 'The two Heroes United films (2013 and 2014)', 'pt-BR': 'Os dois filmes Super-Heróis Unidos (2013 e 2014)' }, works: ['iron-man-hulk-heroes-united', 'iron-man-captain-america-heroes-united'],
        text: { en: 'Iron Man teams up with the Hulk, then with Captain America.', 'pt-BR': 'O Homem de Ferro se une ao Hulk e, depois, ao Capitão América.' } },
      { name: { en: 'Marvel Super Hero Adventures: Frost Fight! (2015)', 'pt-BR': 'Aventuras dos Super-Heróis da Marvel: A Luta no Gelo (2015)' }, works: ['frost-fight'],
        text: { en: 'Loki and a frost giant plan to steal Santa Claus’s power, and the Avengers have to find him first.', 'pt-BR': 'Loki e um gigante de gelo planejam roubar o poder do Papai Noel, e os Vingadores precisam encontrá-lo primeiro.' } },
      { name: { en: 'Hulk: Where Monsters Dwell (2016)', 'pt-BR': 'O Incrível Hulk: Onde os Monstros Habitam (2016)' }, works: ['hulk-where-monsters-dwell'],
        text: { en: 'On Halloween, Doctor Strange sends the Hulk into a world of dreams to stop a villain called Nightmare.', 'pt-BR': 'No Halloween, o Doutor Estranho manda o Hulk a um mundo de sonhos para deter um vilão chamado Pesadelo.' } },
      { name: { en: 'Marvel Rising: Secret Warriors (2018)', 'pt-BR': 'Marvel Rising: Guerreiros Secretos (2018)' }, works: ['marvel-rising-secret-warriors'],
        text: { en: 'Ms. Marvel and Squirrel Girl are best friends who are still learning to be heroes.', 'pt-BR': 'Ms. Marvel e Garota Esquilo são melhores amigas que ainda estão aprendendo a ser heroínas.' } },
    ],
  },
};
