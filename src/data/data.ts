// MCU titles data — public factual info; posters are abstract original art
// Phases 1–6, films, series, specials and shorts, including announced titles through
// 2028; phase 7 is the band after Secret Wars, which Marvel hasn't numbered
// Title ids are permanent collection keys: never rename or reuse an id, even
// when a display title changes. Cloud/guest collections refer to TITLES[].id.
// release is a US first-release day (YYYY-MM-DD), or an announced month
// (YYYY-MM) when no day is confirmed. Month-only windows sort at that month,
// but do not count as released until replaced by a confirmed day.
// chronOrder is the in-universe order (1 = earliest), following the story
// timeframes below: years always move forward. Within a year it follows the
// official timeline's seasons; titles with no place in the Sacred Timeline (Loki,
// What If…?) keep their neighbours, and unreleased titles sit at the end.
// story is the in-universe timeframe shown to visitors (a year, range, or label
// such as 'Outside time'); storyNote adds context for alternate realities.
// Sourced from Marvel's 2023 official timeline book where it gives a year,
// otherwise the Wikipedia MCU timeline article (see docs/CATALOG-AUDIT.md).
// Omitted for unreleased titles.
// reality is where the title happens (Notion "Reality tag", 2026-11-29): '616'
// (the Sacred Timeline) unless it says otherwise; RealityId in
// src/types/catalog.ts lists the rest. A story that crosses into another
// reality says so in CROSSINGS, below.

import type { Title, Character, Edition, Crossing } from '../types/catalog';

const TITLES: Title[] = [
  // Phase 1
  { id: 'iron-man', title: 'Iron Man', year: 2008, phase: 1, type: 'film', release: '2008-05-02', chronOrder: 8, reality: '616', story: '2008', accent: '#d4a05a', cast: ['tony', 'rhodey', 'pepper', 'happy', 'phil-coulson-gregg'], credits: { rhodey: 'Terrence Howard' } },
  { id: 'incredible-hulk', title: 'The Incredible Hulk', year: 2008, phase: 1, type: 'film', release: '2008-06-13', chronOrder: 10, reality: '616', story: '2010', accent: '#5fa856', cast: ['ross', 'bruce', 'tony'], credits: { bruce: 'Edward Norton', ross: 'William Hurt' } },
  { id: 'iron-man-2', title: 'Iron Man 2', year: 2010, phase: 1, type: 'film', release: '2010-05-07', chronOrder: 9, reality: '616', story: '2010', accent: '#c25a3a', cast: ['tony', 'rhodey', 'pepper', 'natasha', 'fury', 'happy', 'phil-coulson-gregg', 'howard-stark-cooper'], credits: { 'howard-stark-cooper': 'John Slattery' } },
  { id: 'thor', title: 'Thor', year: 2011, phase: 1, type: 'film', release: '2011-05-06', chronOrder: 12, reality: '616', story: '2010', accent: '#7e9bd6', cast: ['jane', 'sif', 'odin', 'heimdall', 'thor', 'loki', 'clint', 'phil-coulson-gregg', 'jasper-sitwell-hernandez'] },
  { id: 'cap-first-avenger', title: 'Captain America: The First Avenger', year: 2011, phase: 1, type: 'film', release: '2011-07-22', chronOrder: 2, reality: '616', story: '1943–1945', accent: '#4a6da3', cast: ['peggy', 'steve', 'bucky', 'fury', 'howard-stark-cooper'] },
  { id: 'one-shot-consultant', title: 'The Consultant', year: 2011, phase: 1, type: 'short', release: '2011-09-13', chronOrder: 13, reality: '616', story: '2010', accent: '#7a6a5a', cast: ['phil-coulson-gregg', 'jasper-sitwell-hernandez'], castSpoils: ['tony'] },
  { id: 'one-shot-funny-thing', title: "A Funny Thing Happened on the Way to Thor's Hammer", year: 2011, phase: 1, type: 'short', release: '2011-10-25', chronOrder: 11, reality: '616', story: '2010', accent: '#7e9bd6', cast: ['phil-coulson-gregg'] },
  { id: 'avengers', title: 'The Avengers', year: 2012, phase: 1, type: 'film', release: '2012-05-04', chronOrder: 14, reality: '616', story: '2012', accent: '#a23a3a', cast: ['tony', 'steve', 'thor', 'bruce', 'natasha', 'clint', 'loki', 'fury', 'pepper', 'hill', 'phil-coulson-gregg', 'jasper-sitwell-hernandez'] },
  { id: 'one-shot-item-47', title: 'Item 47', year: 2012, phase: 1, type: 'short', release: '2012-09-25', chronOrder: 15, reality: '616', story: '2012', accent: '#6a7ab0', cast: ['jasper-sitwell-hernandez'] },

  // Phase 2
  { id: 'iron-man-3', title: 'Iron Man 3', year: 2013, phase: 2, type: 'film', release: '2013-05-03', chronOrder: 17, reality: '616', story: '2013–2014', accent: '#c25a3a', cast: ['trevor', 'tony', 'rhodey', 'pepper', 'happy'] },
  { id: 'one-shot-agent-carter', title: 'Agent Carter (One-Shot)', year: 2013, phase: 2, type: 'short', release: '2013-09-03', chronOrder: 3, reality: '616', story: '1946', accent: '#c84a6a', cast: ['peggy'], castSpoils: ['howard-stark-cooper'] },
  { id: 'agents-of-shield', title: 'Agents of S.H.I.E.L.D.', year: 2013, phase: 2, type: 'series', release: '2013-09-24', chronOrder: 18, reality: '616', offTimeline: true, story: '2013–2014', accent: '#5a7a9a', cast: ['phil-coulson-gregg', 'melinda-may-wen', 'grant-ward-dalton', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'daisy-johnson-bennet', 'mike-peterson-richards', 'jasper-sitwell-hernandez', 'hill', 'sif'], castSpoils: ['fury'] },
  { id: 'thor-dark-world', title: 'Thor: The Dark World', year: 2013, phase: 2, type: 'film', release: '2013-11-08', chronOrder: 16, reality: '616', story: '2013', accent: '#5a4a8a', cast: ['jane', 'sif', 'odin', 'heimdall', 'thor', 'loki'] },
  { id: 'one-shot-all-hail-the-king', title: 'All Hail the King', year: 2014, phase: 2, type: 'short', release: '2014-02-04', chronOrder: 19, reality: '616', story: '2014', accent: '#c8a040', cast: ['trevor'] },
  { id: 'cap-winter-soldier', title: 'Captain America: The Winter Soldier', year: 2014, phase: 2, type: 'film', release: '2014-04-04', chronOrder: 20, reality: '616', story: '2014', accent: '#3a5a7a', cast: ['peggy', 'steve', 'bucky', 'natasha', 'fury', 'sam', 'hill', 'jasper-sitwell-hernandez'] },
  { id: 'gotg', title: 'Guardians of the Galaxy', year: 2014, phase: 2, type: 'film', release: '2014-08-01', chronOrder: 21, reality: '616', story: '2014', accent: '#7a4ea0', cast: ['quill', 'gamora', 'rocket', 'groot', 'drax', 'nebula', 'yondu', 'thanos'] },
  { id: 'agents-of-shield-s2', title: 'Agents of S.H.I.E.L.D. Season 2', year: 2014, phase: 2, type: 'series', release: '2014-09-23', chronOrder: 25, reality: '616', offTimeline: true, story: '2014–2015', accent: '#5a7a9a', cast: ['phil-coulson-gregg', 'melinda-may-wen', 'daisy-johnson-bennet', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'grant-ward-dalton', 'alphonso-mack-mackenzie-simmons', 'bobbi-morse-palicki', 'lance-hunter-blood', 'lincoln-campbell-mitchell', 'sif', 'hill', 'peggy'], castSpoils: ['mike-peterson-richards'] },
  { id: 'agent-carter', title: 'Agent Carter', year: 2015, phase: 2, type: 'series', release: '2015-01-06', chronOrder: 4, reality: '616', offTimeline: true, story: '1946', accent: '#c84a6a', cast: ['peggy', 'edwin-jarvis-d-arcy', 'daniel-sousa-gjokaj', 'jack-thompson-murray', 'roger-dooley-whigham', 'dottie-underwood-regan', 'howard-stark-cooper'] },
  { id: 'daredevil-netflix', title: 'Daredevil', year: 2015, phase: 2, type: 'series', release: '2015-04-10', chronOrder: 26, reality: '616', story: '2015', accent: '#a02a2a', cast: ['matt', 'karen-page-woll', 'foggy-nelson-henson', 'fisk', 'vanessa-marianna-zurer', 'claire-temple-dawson', 'sgt-brett-mahoney-johnson', 'mitchell-ellison-cantor', 'madame-gao-ho'] },
  { id: 'aou', title: 'Avengers: Age of Ultron', year: 2015, phase: 2, type: 'film', release: '2015-05-01', chronOrder: 28, reality: '616', story: '2015', accent: '#a04040', cast: ['ultron', 'peggy', 'tony', 'steve', 'thor', 'bruce', 'natasha', 'clint', 'wanda', 'vision', 'rhodey', 'sam', 'fury', 'hill', 'heimdall'] },
  { id: 'ant-man', title: 'Ant-Man', year: 2015, phase: 2, type: 'film', release: '2015-07-17', chronOrder: 29, reality: '616', story: '2015', accent: '#c25a3a', cast: ['hope', 'hank', 'peggy', 'scott', 'sam', 'cassie', 'howard-stark-cooper'], credits: { 'howard-stark-cooper': 'John Slattery', cassie: 'Abby Ryder Fortson' } },
  { id: 'agents-of-shield-s3', title: 'Agents of S.H.I.E.L.D. Season 3', year: 2015, phase: 2, type: 'series', release: '2015-09-29', chronOrder: 32, reality: '616', offTimeline: true, story: '2015–2016', accent: '#5a7a9a', cast: ['phil-coulson-gregg', 'daisy-johnson-bennet', 'melinda-may-wen', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'alphonso-mack-mackenzie-simmons', 'bobbi-morse-palicki', 'lance-hunter-blood', 'grant-ward-dalton', 'lincoln-campbell-mitchell', 'elena-yo-yo-rodriguez-cordova-buckley', 'holden-radcliffe-hannah'] },
  { id: 'jessica-jones', title: 'Jessica Jones', year: 2015, phase: 2, type: 'series', release: '2015-11-20', chronOrder: 27, reality: '616', story: '2015', accent: '#5a4a8a', cast: ['jessica-jones-ritter', 'patricia-trish-walker-taylor', 'malcolm-ducasse-darville', 'jeryn-jeri-hogarth-moss', 'luke-cage-colter', 'kilgrave-tennant', 'sgt-brett-mahoney-johnson'], castSpoils: ['claire-temple-dawson'] },
  { id: 'agent-carter-s2', title: 'Agent Carter Season 2', year: 2016, phase: 2, type: 'series', release: '2016-01-19', chronOrder: 5, reality: '616', offTimeline: true, story: '1947', accent: '#c84a6a', cast: ['peggy', 'edwin-jarvis-d-arcy', 'daniel-sousa-gjokaj', 'whitney-frost-everett', 'jack-thompson-murray', 'howard-stark-cooper', 'dottie-underwood-regan'] },
  { id: 'daredevil-netflix-s2', title: 'Daredevil Season 2', year: 2016, phase: 2, type: 'series', release: '2016-03-18', chronOrder: 30, reality: '616', story: '2015', accent: '#a02a2a', cast: ['matt', 'karen-page-woll', 'foggy-nelson-henson', 'frank', 'elektra-natchios-yung', 'claire-temple-dawson', 'sgt-brett-mahoney-johnson', 'mitchell-ellison-cantor', 'madame-gao-ho'], castSpoils: ['jeryn-jeri-hogarth-moss', 'fisk'] },

  // Phase 3
  { id: 'civil-war', title: 'Captain America: Civil War', year: 2016, phase: 3, type: 'film', release: '2016-05-06', chronOrder: 35, reality: '616', story: '2016', accent: '#3a5a7a', cast: ['tchalla', 'steve', 'tony', 'bucky', 'natasha', 'sam', 'rhodey', 'wanda', 'vision', 'scott', 'peter', 'clint', 'ross', 'howard-stark-cooper'], credits: { 'howard-stark-cooper': 'John Slattery', ross: 'William Hurt' } },
  { id: 'agents-of-shield-s4', title: 'Agents of S.H.I.E.L.D. Season 4', year: 2016, phase: 3, type: 'series', release: '2016-09-20', chronOrder: 42, reality: '616', offTimeline: true, story: '2016–2017', accent: '#5a7a9a', cast: ['phil-coulson-gregg', 'daisy-johnson-bennet', 'melinda-may-wen', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'alphonso-mack-mackenzie-simmons', 'elena-yo-yo-rodriguez-cordova-buckley', 'holden-radcliffe-hannah', 'robbie-reyes-luna'], castSpoils: ['grant-ward-dalton'] },
  { id: 'luke-cage', title: 'Luke Cage', year: 2016, phase: 3, type: 'series', release: '2016-09-30', chronOrder: 31, reality: '616', story: '2015', accent: '#c8a040', cast: ['luke-cage-colter', 'misty-knight-missick', 'claire-temple-dawson', 'hernan-shades-alvarez-rossi', 'mariah-dillard-woodard', 'cornell-stokes-ali', 'detective-mark-bailey-swain', 'sugar-ringgold'] },
  { id: 'doctor-strange', title: 'Doctor Strange', year: 2016, phase: 3, type: 'film', release: '2016-11-04', chronOrder: 41, reality: '616', story: '2016–2017', accent: '#a04040', cast: ['wong', 'strange'] },
  { id: 'iron-fist', title: 'Iron Fist', year: 2017, phase: 3, type: 'series', release: '2017-03-17', chronOrder: 33, reality: '616', story: '2016', accent: '#4a8a5a', cast: ['danny-rand-jones', 'colleen-wing-henwick', 'ward-meachum-pelphrey', 'joy-meachum-stroup', 'claire-temple-dawson', 'davos-dhawan', 'harold-meachum-wenham', 'madame-gao-ho', 'jeryn-jeri-hogarth-moss'] },
  { id: 'gotg-2', title: 'Guardians of the Galaxy Vol. 2', year: 2017, phase: 3, type: 'film', release: '2017-05-05', chronOrder: 22, reality: '616', story: '2014', accent: '#c060a0', cast: ['quill', 'gamora', 'rocket', 'groot', 'drax', 'nebula', 'mantis', 'yondu'] },
  { id: 'homecoming', title: 'Spider-Man: Homecoming', year: 2017, phase: 3, type: 'film', release: '2017-07-07', chronOrder: 38, reality: '616', story: '2016', accent: '#a23a3a', cast: ['peter', 'tony', 'happy', 'pepper'] },
  { id: 'the-defenders', title: 'The Defenders', year: 2017, phase: 3, type: 'series', release: '2017-08-18', chronOrder: 34, reality: '616', story: '2016', accent: '#a23a3a', cast: ['matt', 'jessica-jones-ritter', 'luke-cage-colter', 'danny-rand-jones', 'alexandra-reid-weaver', 'colleen-wing-henwick', 'misty-knight-missick', 'claire-temple-dawson', 'patricia-trish-walker-taylor', 'malcolm-ducasse-darville', 'karen-page-woll', 'foggy-nelson-henson', 'madame-gao-ho', 'jeryn-jeri-hogarth-moss'], castSpoils: ['elektra-natchios-yung'] },
  { id: 'thor-ragnarok', title: 'Thor: Ragnarok', year: 2017, phase: 3, type: 'film', release: '2017-11-03', chronOrder: 47, reality: '616', story: '2017', accent: '#a05ca0', cast: ['valkyrie', 'heimdall', 'thor', 'loki', 'bruce', 'strange', 'odin'] },
  { id: 'the-punisher-netflix', title: 'The Punisher', year: 2017, phase: 3, type: 'series', release: '2017-11-17', chronOrder: 40, reality: '616', story: '2016', accent: '#5a5f68', cast: ['frank', 'david-lieberman-moss-bachrach', 'dinah-madani-revah', 'billy-russo-barnes', 'curtis-hoyle-moore', 'lewis-wilson-webber', 'karen-page-woll', 'mitchell-ellison-cantor', 'sgt-brett-mahoney-johnson'] },
  { id: 'agents-of-shield-s5', title: 'Agents of S.H.I.E.L.D. Season 5', year: 2017, phase: 3, type: 'series', release: '2017-12-01', chronOrder: 51, reality: '616', offTimeline: true, story: '2018', accent: '#5a7a9a', cast: ['phil-coulson-gregg', 'daisy-johnson-bennet', 'melinda-may-wen', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'alphonso-mack-mackenzie-simmons', 'elena-yo-yo-rodriguez-cordova-buckley', 'deke-shaw-ward'], castSpoils: ['jasper-sitwell-hernandez', 'lance-hunter-blood', 'mike-peterson-richards'], credits: { 'jasper-sitwell-hernandez': 'Adam Faison' } },
  { id: 'black-panther', title: 'Black Panther', year: 2018, phase: 3, type: 'film', release: '2018-02-16', chronOrder: 37, reality: '616', story: '2016', accent: '#3a3a5a', cast: ['tchalla', 'shuri', 'okoye', 'mbaku', 'ramonda'] },
  { id: 'jessica-jones-s2', title: 'Jessica Jones Season 2', year: 2018, phase: 3, type: 'series', release: '2018-03-08', chronOrder: 43, reality: '616', story: '2017', accent: '#5a4a8a', cast: ['jessica-jones-ritter', 'patricia-trish-walker-taylor', 'malcolm-ducasse-darville', 'jeryn-jeri-hogarth-moss', 'oscar-arocho-ramirez', 'foggy-nelson-henson'], castSpoils: ['kilgrave-tennant'] },
  { id: 'infinity-war', title: 'Avengers: Infinity War', year: 2018, phase: 3, type: 'film', release: '2018-04-27', chronOrder: 54, reality: '616', story: '2018', accent: '#7a4060', cast: ['wong', 'tchalla', 'shuri', 'okoye', 'quill', 'gamora', 'rocket', 'groot', 'drax', 'nebula', 'mantis', 'tony', 'steve', 'thor', 'bruce', 'natasha', 'wanda', 'vision', 'sam', 'rhodey', 'strange', 'peter', 'bucky', 'loki', 'pepper', 'mbaku', 'ross', 'heimdall', 'thanos'], credits: { ross: 'William Hurt' } },
  { id: 'luke-cage-s2', title: 'Luke Cage Season 2', year: 2018, phase: 3, type: 'series', release: '2018-06-22', chronOrder: 44, reality: '616', story: '2017', accent: '#c8a040', cast: ['luke-cage-colter', 'misty-knight-missick', 'hernan-shades-alvarez-rossi', 'mariah-dillard-woodard', 'claire-temple-dawson', 'detective-mark-bailey-swain', 'sugar-ringgold', 'colleen-wing-henwick', 'danny-rand-jones', 'foggy-nelson-henson'] },
  { id: 'ant-man-wasp', title: 'Ant-Man and the Wasp', year: 2018, phase: 3, type: 'film', release: '2018-07-06', chronOrder: 50, reality: '616', story: '2018', accent: '#c25a3a', cast: ['hope', 'hank', 'scott', 'ghost', 'cassie'], credits: { cassie: 'Abby Ryder Fortson' } },
  { id: 'iron-fist-s2', title: 'Iron Fist Season 2', year: 2018, phase: 3, type: 'series', release: '2018-09-07', chronOrder: 45, reality: '616', story: '2017', accent: '#4a8a5a', cast: ['danny-rand-jones', 'colleen-wing-henwick', 'misty-knight-missick', 'ward-meachum-pelphrey', 'joy-meachum-stroup', 'davos-dhawan'] },
  { id: 'daredevil-netflix-s3', title: 'Daredevil Season 3', year: 2018, phase: 3, type: 'series', release: '2018-10-19', chronOrder: 46, reality: '616', story: '2017', accent: '#a02a2a', cast: ['matt', 'karen-page-woll', 'foggy-nelson-henson', 'fisk', 'benjamin-poindexter-bethel', 'mitchell-ellison-cantor', 'sgt-brett-mahoney-johnson'], castSpoils: ['vanessa-marianna-zurer'] },
  { id: 'the-punisher-netflix-s2', title: 'The Punisher Season 2', year: 2019, phase: 3, type: 'series', release: '2019-01-18', chronOrder: 48, reality: '616', story: '2018', accent: '#5a5f68', cast: ['frank', 'billy-russo-barnes', 'dinah-madani-revah', 'curtis-hoyle-moore', 'sgt-brett-mahoney-johnson'], castSpoils: ['karen-page-woll'] },
  { id: 'captain-marvel', title: 'Captain Marvel', year: 2019, phase: 3, type: 'film', release: '2019-03-08', chronOrder: 7, reality: '616', story: '1995', accent: '#a06030', cast: ['carol', 'fury', 'talos', 'monica', 'phil-coulson-gregg'] , credits: { monica: 'Akira Akbar' } },
  { id: 'endgame', title: 'Avengers: Endgame', year: 2019, phase: 3, type: 'film', release: '2019-04-26', chronOrder: 55, reality: '616', story: '2018–2023', storyNote: 'Opens in 2018, then jumps five years', accent: '#704040', cast: ['hope', 'tchalla', 'shuri', 'okoye', 'quill', 'gamora', 'rocket', 'groot', 'drax', 'nebula', 'mantis', 'valkyrie', 'peggy', 'tony', 'steve', 'thor', 'bruce', 'natasha', 'clint', 'rhodey', 'sam', 'wanda', 'scott', 'strange', 'peter', 'bucky', 'carol', 'pepper', 'loki', 'fury', 'happy', 'mbaku', 'wong', 'ross', 'hank', 'jane', 'hill', 'cassie', 'thanos', 'ramonda'], castSpoils: ['jasper-sitwell-hernandez', 'howard-stark-cooper', 'edwin-jarvis-d-arcy'], credits: { 'howard-stark-cooper': 'John Slattery', cassie: 'Emma Fuhrmann', ross: 'William Hurt' } },
  { id: 'agents-of-shield-s6', title: 'Agents of S.H.I.E.L.D. Season 6', year: 2019, phase: 3, type: 'series', release: '2019-05-10', chronOrder: 52, reality: '616', offTimeline: true, story: 'c. 2018', storyNote: 'Before Infinity War, its showrunner says', accent: '#5a7a9a', cast: ['daisy-johnson-bennet', 'melinda-may-wen', 'leo-fitz-caestecker', 'jemma-simmons-henstridge', 'alphonso-mack-mackenzie-simmons', 'elena-yo-yo-rodriguez-cordova-buckley', 'deke-shaw-ward'], castSpoils: ['phil-coulson-gregg'] },
  { id: 'jessica-jones-s3', title: 'Jessica Jones Season 3', year: 2019, phase: 3, type: 'series', release: '2019-06-14', chronOrder: 49, reality: '616', story: '2018', accent: '#5a4a8a', cast: ['jessica-jones-ritter', 'patricia-trish-walker-taylor', 'malcolm-ducasse-darville', 'jeryn-jeri-hogarth-moss', 'oscar-arocho-ramirez'], castSpoils: ['luke-cage-colter'] },
  { id: 'far-from-home', title: 'Spider-Man: Far From Home', year: 2019, phase: 3, type: 'film', release: '2019-07-02', chronOrder: 62, reality: '616', story: '2024', accent: '#3a6090', cast: ['peter', 'happy', 'fury', 'hill'] },
  { id: 'agents-of-shield-s7', title: 'Agents of S.H.I.E.L.D. Season 7', year: 2020, phase: 3, type: 'series', release: '2020-05-27', chronOrder: 53, reality: '616', offTimeline: true, story: 'c. 2018', storyNote: 'Mostly time travel, from 1931 on', accent: '#5a7a9a', cast: ['daisy-johnson-bennet', 'melinda-may-wen', 'jemma-simmons-henstridge', 'alphonso-mack-mackenzie-simmons', 'elena-yo-yo-rodriguez-cordova-buckley', 'deke-shaw-ward'], castSpoils: ['phil-coulson-gregg', 'leo-fitz-caestecker', 'daniel-sousa-gjokaj'] },

  // Phase 4
  { id: 'wandavision', title: 'WandaVision', year: 2021, phase: 4, type: 'series', release: '2021-01-15', chronOrder: 56, reality: '616', story: '2023', accent: '#a02020', cast: ['white-vision', 'agatha', 'billy', 'wanda', 'vision', 'monica', 'tommy'], credits: { billy: 'Julian Hilliard', tommy: 'Jett Klyne' } },
  { id: 'falcon-winter', title: 'The Falcon and the Winter Soldier', year: 2021, phase: 4, type: 'series', release: '2021-03-19', chronOrder: 59, reality: '616', story: '2024', accent: '#a04040', cast: ['sam', 'bucky', 'rhodey', 'walker', 'torres'] },
  { id: 'loki-s1', title: 'Loki', year: 2021, phase: 4, type: 'series', release: '2021-06-09', chronOrder: 60, reality: 'tva', story: 'Outside time', storyNote: 'The TVA, outside the timeline', accent: '#3a7050', cast: ['he-who-remains', 'loki', 'mobius', 'sylvie'] },
  { id: 'black-widow', title: 'Black Widow', year: 2021, phase: 4, type: 'film', release: '2021-07-09', chronOrder: 36, reality: '616', story: '2016', accent: '#404050', cast: ['yelena', 'alexei', 'natasha', 'ross'], credits: { ross: 'William Hurt' } },
  { id: 'what-if', title: 'What If…?', year: 2021, phase: 4, type: 'series', release: '2021-08-11', chronOrder: 61, reality: 'whatif', story: 'Multiverse', storyNote: 'Alternate realities', accent: '#a06030', cast: ['captain-carter', 'yondu', 'tony', 'steve', 'thor', 'natasha', 'bruce', 'clint', 'loki', 'fury', 'rhodey', 'happy', 'bucky', 'wanda', 'vision', 'peter', 'strange', 'scott', 'carol', 'quill', 'gamora', 'groot', 'drax', 'nebula', 'tchalla', 'shuri', 'wong', 'ross', 'hope', 'jane', 'ultron', 'watcher', 'thanos', 'phil-coulson-gregg', 'howard-stark-cooper'], credits: { ross: 'Mike McGill', tony: 'Mick Wingert', steve: 'Josh Keaton', natasha: 'Lake Bell', peter: 'Hudson Thames', carol: 'Alexandra Daniels', quill: 'Brian T. Delaney', gamora: 'Cynthia McWilliams', drax: 'Fred Tatasciore', shuri: 'Ozioma Akagha', ultron: 'Ross Marquand' } },
  { id: 'shang-chi', title: 'Shang-Chi and the Legend of the Ten Rings', year: 2021, phase: 4, type: 'film', release: '2021-09-03', chronOrder: 58, reality: '616', story: '2024', accent: '#a04030', cast: ['shangchi', 'wong', 'trevor'] },
  { id: 'eternals', title: 'Eternals', year: 2021, phase: 4, type: 'film', release: '2021-11-05', chronOrder: 63, reality: '616', story: '2024', accent: '#a08030', cast: ['sersi', 'ikaris', 'thena', 'kingo', 'ajak', 'druig', 'makkari'] },
  { id: 'hawkeye', title: 'Hawkeye', year: 2021, phase: 4, type: 'series', release: '2021-11-24', chronOrder: 66, reality: '616', story: '2024', accent: '#a04030', cast: ['yelena', 'fisk', 'maya', 'clint', 'kate'] },
  { id: 'no-way-home', title: 'Spider-Man: No Way Home', year: 2021, phase: 4, type: 'film', release: '2021-12-17', chronOrder: 64, reality: '616', story: '2024', accent: '#a02020', cast: ['peter-raimi', 'peter-webb', 'wong', 'peter', 'strange', 'happy', 'matt'] },
  { id: 'ms-marvel', title: 'Ms. Marvel', year: 2022, phase: 4, type: 'series', release: '2022-06-08', chronOrder: 72, reality: '616', story: '2025', accent: '#a04060', cast: ['kamala'] },
  { id: 'multiverse-madness', title: 'Doctor Strange in the Multiverse of Madness', year: 2022, phase: 4, type: 'film', release: '2022-05-06', chronOrder: 65, reality: '616', story: '2024', accent: '#603a80', cast: ['wong', 'captain-carter', 'strange', 'wanda', 'xavier', 'billy', 'tommy'], credits: { billy: 'Julian Hilliard', tommy: 'Jett Klyne' } },
  { id: 'thor-love', title: 'Thor: Love and Thunder', year: 2022, phase: 4, type: 'film', release: '2022-07-08', chronOrder: 73, reality: '616', story: '2025', accent: '#a04080', cast: ['jane', 'valkyrie', 'quill', 'thor', 'rocket', 'groot', 'drax', 'nebula', 'mantis', 'sif'] },
  { id: 'moon-knight', title: 'Moon Knight', year: 2022, phase: 4, type: 'series', release: '2022-03-30', chronOrder: 69, reality: '616', story: '2025', accent: '#605030', cast: ['marc', 'layla', 'khonshu'] },
  { id: 'i-am-groot', title: 'I Am Groot', year: 2022, phase: 4, type: 'series', release: '2022-08-10', chronOrder: 23, reality: '616', story: '2014', accent: '#6a7a3a', cast: ['groot', 'rocket'] },
  { id: 'she-hulk', title: 'She-Hulk: Attorney at Law', year: 2022, phase: 4, type: 'series', release: '2022-08-18', chronOrder: 68, reality: '616', story: '2024–2025', accent: '#5fa856', cast: ['wong', 'bruce', 'matt', 'jennifer'] },
  { id: 'werewolf-by-night', title: 'Werewolf by Night', year: 2022, phase: 4, type: 'special', release: '2022-10-07', chronOrder: 74, reality: '616', story: '2025', storyNote: 'Undated on screen; Marvel’s timeline book places it in late 2025', accent: '#8a2a2a', cast: ['jack', 'elsa'] },
  { id: 'wakanda-forever', title: 'Black Panther: Wakanda Forever', year: 2022, phase: 4, type: 'film', release: '2022-11-11', chronOrder: 70, reality: '616', story: '2025', accent: '#3a3a6a', cast: ['shuri', 'okoye', 'mbaku', 'ramonda', 'riri', 'namor'] },
  { id: 'gotg-holiday', title: 'The Guardians of the Galaxy Holiday Special', year: 2022, phase: 4, type: 'special', release: '2022-11-25', chronOrder: 75, reality: '616', story: '2025', accent: '#2f7a4a', cast: ['quill', 'drax', 'nebula', 'mantis', 'groot', 'rocket', 'yondu'] },

  // Phase 5
  { id: 'quantumania', title: 'Ant-Man and the Wasp: Quantumania', year: 2023, phase: 5, type: 'film', release: '2023-02-17', chronOrder: 79, reality: '616', story: '2026', accent: '#5fa080', cast: ['hope', 'hank', 'kang', 'scott', 'cassie'] },
  { id: 'gotg-3', title: 'Guardians of the Galaxy Vol. 3', year: 2023, phase: 5, type: 'film', release: '2023-05-05', chronOrder: 80, reality: '616', story: '2026', accent: '#a06030', cast: ['quill', 'rocket', 'groot', 'drax', 'nebula', 'mantis', 'gamora'] },
  { id: 'secret-invasion', title: 'Secret Invasion', year: 2023, phase: 5, type: 'series', release: '2023-06-21', chronOrder: 81, reality: '616', story: 'c. 2026', accent: '#3a6050', cast: ['fury', 'rhodey', 'hill', 'talos'] },
  { id: 'i-am-groot-s2', title: 'I Am Groot Season 2', year: 2023, phase: 5, type: 'series', release: '2023-09-06', chronOrder: 24, reality: '616', story: '2014', accent: '#5e8a4a', cast: ['groot', 'rocket', 'watcher'] },
  { id: 'loki-s2', title: 'Loki: Season 2', year: 2023, phase: 5, type: 'series', release: '2023-10-05', chronOrder: 82, reality: 'tva', story: 'Outside time', storyNote: 'The TVA, outside the timeline', accent: '#3a7050', cast: ['victor-timely', 'loki', 'mobius', 'sylvie'] },
  { id: 'marvels', title: 'The Marvels', year: 2023, phase: 5, type: 'film', release: '2023-11-10', chronOrder: 85, reality: '616', story: '2026', accent: '#a08030', cast: ['kamala', 'carol', 'fury', 'monica'] },
  { id: 'what-if-s2', title: 'What If…? Season 2', year: 2023, phase: 5, type: 'series', release: '2023-12-22', chronOrder: 83, reality: 'whatif', story: 'Multiverse', storyNote: 'Alternate realities', accent: '#a06030', cast: ['captain-carter', 'yondu', 'happy', 'strange', 'scott', 'nebula', 'hope', 'loki', 'watcher', 'howard-stark-cooper'], credits: { 'howard-stark-cooper': 'John Slattery', hope: 'Madeleine McGraw' } },
  { id: 'echo', title: 'Echo', year: 2024, phase: 5, type: 'series', release: '2024-01-09', chronOrder: 71, reality: '616', story: '2025', accent: '#a04040', cast: ['maya', 'fisk', 'matt'] },
  { id: 'deadpool-3', title: 'Deadpool & Wolverine', year: 2024, phase: 5, type: 'film', release: '2024-07-26', chronOrder: 67, reality: '10005', story: '2024', storyNote: 'Mostly Earth-10005 and the Void', accent: '#a02030', cast: ['deadpool', 'wolverine', 'happy', 'gambit'] },
  { id: 'agatha', title: 'Agatha All Along', year: 2024, phase: 5, type: 'series', release: '2024-09-18', chronOrder: 86, reality: '616', story: '2026', accent: '#603a80', cast: ['agatha', 'billy'] },
  { id: 'what-if-s3', title: 'What If…? Season 3', year: 2024, phase: 5, type: 'series', release: '2024-12-22', chronOrder: 84, reality: 'whatif', story: 'Multiverse', storyNote: 'Alternate realities', accent: '#a06030', cast: ['captain-carter', 'wong', 'alexei', 'shangchi', 'agatha', 'walker', 'loki', 'watcher', 'howard-stark-cooper', 'edwin-jarvis-d-arcy'], credits: { wong: 'David Chen' } },
  { id: 'friendly-spidey', title: 'Your Friendly Neighborhood Spider-Man', year: 2025, phase: 5, type: 'series', release: '2025-01-29', chronOrder: 39, reality: '86445', story: 'c. 2016', storyNote: 'Earth-86445, outside the Sacred Timeline', accent: '#a02020', cast: ['peter', 'tony', 'strange', 'ross', 'matt'], credits: { ross: 'Travis Willingham', peter: 'Hudson Thames', tony: 'Mick Wingert', strange: 'Robin Atkin Downes' } },
  { id: 'cap-brave', title: 'Captain America: Brave New World', year: 2025, phase: 5, type: 'film', release: '2025-02-14', chronOrder: 87, reality: '616', story: '2026–2027', accent: '#a04040', cast: ['ross', 'sam', 'bucky', 'torres'] },
  { id: 'daredevil-born-again', title: 'Daredevil: Born Again', year: 2025, phase: 5, type: 'series', release: '2025-03-04', chronOrder: 77, reality: '616', story: '2025–2027', accent: '#a02020', cast: ['matt', 'fisk', 'vanessa-marianna-zurer', 'frank', 'karen-page-woll', 'foggy-nelson-henson'], castSpoils: ['benjamin-poindexter-bethel'] },
  { id: 'thunderbolts', title: 'Thunderbolts*', year: 2025, phase: 5, type: 'film', release: '2025-05-02', chronOrder: 88, reality: '616', story: '2027', accent: '#5a5a5a', cast: ['yelena', 'alexei', 'bucky', 'walker', 'ghost', 'bob'] },
  { id: 'ironheart', title: 'Ironheart', year: 2025, phase: 5, type: 'series', release: '2025-06-24', chronOrder: 76, reality: '616', story: '2025', accent: '#c25a3a', cast: ['riri'] },

  // Phase 6
  { id: 'fantastic-four', title: 'The Fantastic Four: First Steps', year: 2025, phase: 6, type: 'film', release: '2025-07-25', chronOrder: 6, reality: '828', story: '1964', storyNote: 'Earth-828, outside the Sacred Timeline', accent: '#3a6ab0', cast: ['reed', 'sue', 'johnny', 'ben', 'galactus', 'silver-surfer'] },
  { id: 'eyes-of-wakanda', title: 'Eyes of Wakanda', year: 2025, phase: 6, type: 'series', release: '2025-08-01', chronOrder: 1, reality: '616', story: '1260 BC–1896', storyNote: 'Four episodes in different past eras', accent: '#3a3a5a', cast: ['noni', 'lion'] },
  { id: 'marvel-zombies', title: 'Marvel Zombies', year: 2025, phase: 6, type: 'series', release: '2025-09-24', chronOrder: 57, reality: 'whatif', story: '2023', storyNote: 'Alternate reality from What If…?', accent: '#5a7a3a', cast: ['kamala', 'shangchi', 'alexei', 'wanda', 'thor', 'peter', 'scott', 'groot', 'hope', 'yelena', 'walker', 'namor', 'ghost', 'kate', 'riri', 'okoye', 'valkyrie', 'khonshu'], credits: { peter: 'Hudson Thames', thor: 'Greg Furman', okoye: 'Kenna Ramsey' } },
  { id: 'wonder-man', title: 'Wonder Man', year: 2026, phase: 6, type: 'series', release: '2026-01-27', chronOrder: 78, reality: '616', story: '2025–2027', accent: '#c02a4a', cast: ['simon', 'trevor'] },
  { id: 'daredevil-born-again-s2', title: 'Daredevil: Born Again Season 2', year: 2026, phase: 6, type: 'series', release: '2026-03-24', chronOrder: 89, reality: '616', story: '2027', accent: '#a02020', cast: ['matt', 'fisk', 'vanessa-marianna-zurer', 'benjamin-poindexter-bethel', 'karen-page-woll', 'jessica-jones-ritter', 'sgt-brett-mahoney-johnson', 'mitchell-ellison-cantor'], castSpoils: ['foggy-nelson-henson', 'luke-cage-colter'] },
  { id: 'punisher-one-last-kill', title: 'The Punisher: One Last Kill', year: 2026, phase: 6, type: 'special', release: '2026-05-12', chronOrder: 90, reality: '616', story: '2027', accent: '#5a5a62', cast: ['frank'] },
  { id: 'brand-new-day', title: 'Spider-Man: Brand New Day', year: 2026, phase: 6, type: 'film', release: '2026-07-31', chronOrder: 91, reality: '616', story: '2028', accent: '#a02020', cast: ['peter', 'bruce', 'yelena', 'frank'], castSpoils: ['jean'] },
  { id: 'visionquest', title: 'VisionQuest', year: 2026, phase: 6, type: 'series', release: '2026-10-13', chronOrder: 92, reality: '616', story: 'c. 2028', accent: '#9b3030', cast: ['ultron', 'white-vision', 'tommy', 'paladin', 'billy'] },
  { id: 'friendly-spidey-s2', title: 'Your Friendly Neighborhood Spider-Man Season 2', year: 2027, phase: 6, type: 'series', release: '2027-01-13', chronOrder: 94, reality: '86445', accent: '#a02020', cast: ['peter', 'matt'], credits: { peter: 'Hudson Thames' } },
  { id: 'doomsday', title: 'Avengers: Doomsday', year: 2026, phase: 6, type: 'film', release: '2026-12-18', chronOrder: 93, reality: '616', story: 'c. 2029', accent: '#704040', cast: ['shangchi', 'mbaku', 'reed', 'sue', 'johnny', 'ben', 'doom', 'peggy', 'thor', 'loki', 'sam', 'scott', 'bucky', 'steve', 'yelena', 'alexei', 'shuri', 'walker', 'torres', 'namor', 'ghost', 'cassie', 'bob', 'xavier', 'magneto', 'beast', 'nightcrawler', 'mystique', 'cyclops', 'gambit'] },
  { id: 'daredevil-born-again-s3', title: 'Daredevil: Born Again Season 3', year: 2027, phase: 6, type: 'series', release: '2027-03', chronOrder: 95, reality: '616', accent: '#a02020', cast: ['matt', 'fisk', 'karen-page-woll', 'jessica-jones-ritter', 'luke-cage-colter', 'danny-rand-jones', 'sgt-brett-mahoney-johnson'], castSpoils: ['elektra-natchios-yung'] },
  { id: 'secret-wars', title: 'Avengers: Secret Wars', year: 2027, phase: 6, type: 'film', release: '2027-12-17', chronOrder: 96, reality: '616', accent: '#6a3a5a', cast: ['doom', 'steve', 'shangchi', 'shuri', 'reed', 'sue', 'johnny', 'ben', 'fury'] },

  // After Secret Wars: dated or announced, not yet numbered as a phase by
  // Marvel (Notion "Every official release", 2026-12-06). The three Marvel
  // Zombies specials (2027, 2028, 2029) are held back until their posters
  // and details are out (Andre, 2026-12-07; docs/CATALOG-AUDIT.md).
  { id: 'x-men', title: 'X-Men', year: 2028, phase: 7, type: 'film', release: '2028-05-05', chronOrder: 97, reality: '616', accent: '#c89a2a', cast: ['jean', 'cyclops', 'xavier', 'emma', 'rogue', 'storm', 'sinister'], credits: { cyclops: 'Kit Connor', xavier: 'Christopher Abbott' } },
  { id: 'ghost-rider', title: 'Ghost Rider', year: 2028, phase: 7, type: 'film', release: '2028-07-28', chronOrder: 98, reality: '616', accent: '#c0401a', cast: ['ghost-rider'] },
  { id: 'black-panther-3', title: 'Black Panther 3', year: 2028, phase: 7, type: 'film', release: '2028-12-15', chronOrder: 99, reality: '616', accent: '#4a3a6a', cast: ['toussaint', 'shuri'] },
];

// Characters with unique connection-line colors
const CHARACTERS: Record<string, Character> = {
  tony:      { name: 'Tony Stark',       actor: 'Robert Downey Jr.',  color: '#e84a3a', initials: 'TS' },
  steve:     { name: 'Steve Rogers',     actor: 'Chris Evans',         color: '#4a8de8', initials: 'SR' },
  thor:      { name: 'Thor',             actor: 'Chris Hemsworth',     color: '#e8c14a', initials: 'TH' },
  bruce:     { name: 'Bruce Banner',     actor: 'Mark Ruffalo',        color: '#5fa856', initials: 'BB' },
  natasha:   { name: 'Natasha Romanoff', actor: 'Scarlett Johansson',  color: '#a04040', initials: 'NR' },
  clint:     { name: 'Clint Barton',     actor: 'Jeremy Renner',       color: '#9b6a3a', initials: 'CB' },
  loki:      { name: 'Loki',             actor: 'Tom Hiddleston',      color: '#3aa07a', initials: 'LK' },
  fury:      { name: 'Nick Fury',        actor: 'Samuel L. Jackson',   color: '#888894', initials: 'NF' },
  rhodey:    { name: 'James Rhodes',     actor: 'Don Cheadle',         color: '#6a7ab0', initials: 'JR' },
  pepper:    { name: 'Pepper Potts',     actor: 'Gwyneth Paltrow',     color: '#e89a4a', initials: 'PP' },
  bucky:     { name: 'Bucky Barnes',     actor: 'Sebastian Stan',      color: '#5070a8', initials: 'BB' },
  peggy:     { name: 'Peggy Carter',     actor: 'Hayley Atwell',       color: '#c84a6a', initials: 'PC' },
  sam:       { name: 'Sam Wilson',       actor: 'Anthony Mackie',      color: '#d04040', initials: 'SW' },
  wanda:     { name: 'Wanda Maximoff',   actor: 'Elizabeth Olsen',     color: '#c8304a', initials: 'WM' },
  vision:    { name: 'Vision',           actor: 'Paul Bettany',        color: '#9b3030', initials: 'VS' },
  scott:     { name: 'Scott Lang',       actor: 'Paul Rudd',           color: '#c8704a', initials: 'SL' },
  hope:      { name: 'Hope Van Dyne',    actor: 'Evangeline Lilly',    color: '#a05f3a', initials: 'HV' },
  hank:      { name: 'Hank Pym',         actor: 'Michael Douglas',     color: '#7a6a5a', initials: 'HP' },
  peter:     { name: 'Peter Parker',     actor: 'Tom Holland',         color: '#e8344a', initials: 'PP' },
  tchalla:   { name: "T'Challa",         actor: 'Chadwick Boseman',    color: '#3a3aa0', initials: 'TC' },
  shuri:     { name: 'Shuri',            actor: 'Letitia Wright',      color: '#5a5ab0', initials: 'SH' },
  okoye:     { name: 'Okoye',            actor: 'Danai Gurira',        color: '#a07050', initials: 'OK' },
  mbaku:     { name: "M'Baku",           actor: 'Winston Duke',        color: '#7a5030', initials: 'MB' },
  ramonda:   { name: 'Ramonda',          actor: 'Angela Bassett',      color: '#9a6080', initials: 'RM' },
  strange:   { name: 'Stephen Strange',  actor: 'Benedict Cumberbatch',color: '#c83a8a', initials: 'DS' },
  wong:      { name: 'Wong',             actor: 'Benedict Wong',       color: '#a05030', initials: 'WG' },
  quill:     { name: 'Peter Quill',      actor: 'Chris Pratt',         color: '#a060d0', initials: 'PQ' },
  gamora:    { name: 'Gamora',           actor: 'Zoe Saldana',         color: '#8ec96a', initials: 'GM' },
  rocket:    { name: 'Rocket',           actor: 'Bradley Cooper',      color: '#b5854a', initials: 'RK' },
  groot:     { name: 'Groot',            actor: 'Vin Diesel',          color: '#7a8a40', initials: 'GR' },
  drax:      { name: 'Drax',             actor: 'Dave Bautista',       color: '#7a9aa0', initials: 'DX' },
  nebula:    { name: 'Nebula',           actor: 'Karen Gillan',        color: '#5050a0', initials: 'NB' },
  mantis:    { name: 'Mantis',           actor: 'Pom Klementieff',     color: '#5fa080', initials: 'MT' },
  yondu:     { name: 'Yondu',            actor: 'Michael Rooker',      color: '#3a90a0', initials: 'YD' },
  carol:     { name: 'Carol Danvers',    actor: 'Brie Larson',         color: '#e88a4a', initials: 'CD' },
  jane:      { name: 'Jane Foster',      actor: 'Natalie Portman',     color: '#c890d0', initials: 'JF' },
  sif:       { name: 'Sif',              actor: 'Jaimie Alexander',    color: '#7a90b0', initials: 'SF' },
  odin:      { name: 'Odin',             actor: 'Anthony Hopkins',     color: '#a09060', initials: 'OD' },
  heimdall:  { name: 'Heimdall',         actor: 'Idris Elba',          color: '#a07a3a', initials: 'HD' },
  valkyrie:  { name: 'Valkyrie',         actor: 'Tessa Thompson',      color: '#5070b0', initials: 'VK' },
  ross:      { name: 'Thaddeus Ross',    actor: 'Harrison Ford',       color: '#807060', initials: 'TR' },
  happy:     { name: 'Happy Hogan',      actor: 'Jon Favreau',         color: '#a06a4a', initials: 'HH' },
  matt:      { name: 'Matt Murdock',     actor: 'Charlie Cox',         color: '#b02a2a', initials: 'MM' },
  fisk:      { name: 'Wilson Fisk',      actor: "Vincent D'Onofrio",   color: '#c8c8d4', initials: 'WF' },
  riri:      { name: 'Riri Williams',    actor: 'Dominique Thorne',    color: '#d0603a', initials: 'RW' },
  simon:     { name: 'Simon Williams',   actor: 'Yahya Abdul-Mateen II', color: '#c02a4a', initials: 'SW' },
  trevor:    { name: 'Trevor Slattery',  actor: 'Ben Kingsley',        color: '#c8a040', initials: 'TS' },
  shangchi:  { name: 'Shang-Chi',        actor: 'Simu Liu',            color: '#c85a30', initials: 'SC' },
  kamala:    { name: 'Kamala Khan',      actor: 'Iman Vellani',        color: '#4aa0c8', initials: 'KK' },
  yelena:    { name: 'Yelena Belova',    actor: 'Florence Pugh',       color: '#7ab0d0', initials: 'YB' },
  alexei:    { name: 'Alexei Shostakov', actor: 'David Harbour',       color: '#8a3a5a', initials: 'AS' },
  ultron:    { name: 'Ultron',           actor: 'James Spader',        color: '#7a6ab0', initials: 'UL' },
  hill:      { name: 'Maria Hill',       actor: 'Cobie Smulders',      color: '#5b7a95', initials: 'MH' },
  talos:     { name: 'Talos',            actor: 'Ben Mendelsohn',      color: '#6a9e4a', initials: 'TA' },
  monica:    { name: 'Monica Rambeau',   actor: 'Teyonah Parris',      color: '#38b2a3', initials: 'MR' },
  mobius:    { name: 'Mobius M. Mobius', actor: 'Owen Wilson',          color: '#bf8f55', initials: 'MO' },

  frank:     { name: 'Frank Castle',      actor: 'Jon Bernthal',        color: '#b4b7bc', initials: 'FC' },
  tommy:     { name: 'Tommy Shepherd',    actor: 'Ruaridh Mollica',     color: '#54b6a0', initials: 'TS' },
  paladin:   { name: 'Paladin',           actor: 'Todd Stashwick',     color: '#557d87', initials: 'PA' },
  // Added 2026-11-28 (Andre: "Let's add them all"; docs/CATALOG-AUDIT.md).
  thanos:    { name: 'Thanos',            actor: 'Josh Brolin',        color: '#7a4f9a', initials: 'TH' },
  watcher:   { name: 'The Watcher',       actor: 'Jeffrey Wright',     color: '#b8a46a', initials: 'WA' },
  kate:      { name: 'Kate Bishop',       actor: 'Hailee Steinfeld',   color: '#8a5ac8', initials: 'KB' },
  jennifer:  { name: 'Jennifer Walters',  actor: 'Tatiana Maslany',    color: '#4f9a5a', initials: 'JW' },
  noni:      { name: 'Noni',              actor: 'Winnie Harlow',      color: '#c08a4a', initials: 'NO' },
  lion:      { name: 'The Lion',          actor: 'Cress Williams',     color: '#9a7a3a', initials: 'LI' },
  'silver-surfer': { name: 'Shalla-Bal / Silver Surfer', actor: 'Julia Garner', color: '#a6bbd2', initials: 'SS' },

  // — Variant identities —
  // `prime` points at the through-line identity. Variants keep their own name and
  // colour, but connection threading chains on the prime so the arc stays continuous.
  kang:            { name: 'Kang the Conqueror', actor: 'Jonathan Majors', color: '#3f9fa8', initials: 'KC' },
  'he-who-remains':{ name: 'He Who Remains',     actor: 'Jonathan Majors', color: '#6fd0c0', initials: 'HW', prime: 'kang' },
  'victor-timely': { name: 'Victor Timely',      actor: 'Jonathan Majors', color: '#2f7f8f', initials: 'VT', prime: 'kang' },
  'sylvie':        { name: 'Sylvie',            actor: 'Sophia Di Martino', color: '#4f9a6a', initials: 'SY', prime: 'loki' },
  'captain-carter':{ name: 'Captain Carter',     actor: 'Hayley Atwell',   color: '#e0607f', initials: 'CC', prime: 'peggy' },
  'white-vision':  { name: 'White Vision',       actor: 'Paul Bettany',    color: '#d8dce8', initials: 'WV', prime: 'vision' },
  'peter-raimi':   { name: 'Peter Parker (Raimi)', actor: 'Tobey Maguire',   color: '#c04a6a', initials: 'P2', prime: 'peter', reality: '96283' },
  'peter-webb':    { name: 'Peter Parker (Webb)',  actor: 'Andrew Garfield', color: '#d06a8a', initials: 'P3', prime: 'peter', reality: '120703' },

  // — Backfill for previously castless titles —
  maya:      { name: 'Maya Lopez',       actor: 'Alaqua Cox',          color: '#a85a70', initials: 'ML' },
  agatha:    { name: 'Agatha Harkness',  actor: 'Kathryn Hahn',        color: '#7a3f9f', initials: 'AH' },
  billy:     { name: 'Billy Maximoff',   actor: 'Joe Locke',           color: '#5a6fd0', initials: 'BM' },
  deadpool:  { name: 'Wade Wilson',      actor: 'Ryan Reynolds',       color: '#d02a2a', initials: 'DP' },
  wolverine: { name: 'Logan',            actor: 'Hugh Jackman',        color: '#c8b028', initials: 'WL' },
  reed:      { name: 'Reed Richards',    actor: 'Pedro Pascal',        color: '#4a7fd0', initials: 'RR' },
  sue:       { name: 'Sue Storm',        actor: 'Vanessa Kirby',       color: '#6f9fe0', initials: 'SS' },
  johnny:    { name: 'Johnny Storm',     actor: 'Joseph Quinn',        color: '#e08a3a', initials: 'JS' },
  ben:       { name: 'Ben Grimm',        actor: 'Ebon Moss-Bachrach',  color: '#b07a4a', initials: 'BG' },
  galactus:  { name: 'Galactus',         actor: 'Ralph Ineson',        color: '#8a5fd0', initials: 'GL' },
  doom:      { name: 'Victor von Doom',  actor: 'Robert Downey Jr.',   color: '#4f8f5f', initials: 'VD' },
  marc:      { name: 'Marc Spector',     actor: 'Oscar Isaac',         color: '#9fa8c8', initials: 'MS' },
  layla:     { name: 'Layla El-Faouly',  actor: 'May Calamawy',        color: '#c89a5f', initials: 'LF' },
  khonshu:   { name: 'Khonshu',          actor: 'F. Murray Abraham',   color: '#8fa8b8', initials: 'KH' },
  sersi:     { name: 'Sersi',            actor: 'Gemma Chan',          color: '#c8a8d8', initials: 'SR' },
  ikaris:    { name: 'Ikaris',           actor: 'Richard Madden',      color: '#d0c060', initials: 'IK' },
  thena:     { name: 'Thena',            actor: 'Angelina Jolie',      color: '#c0d0a0', initials: 'TN' },
  kingo:     { name: 'Kingo',            actor: 'Kumail Nanjiani',     color: '#d07a5a', initials: 'KG' },
  ajak:      { name: 'Ajak',             actor: 'Salma Hayek',         color: '#a89060', initials: 'AJ' },
  druig:     { name: 'Druig',            actor: 'Barry Keoghan',       color: '#7a9a7a', initials: 'DR' },
  makkari:   { name: 'Makkari',          actor: 'Lauren Ridloff',      color: '#a0c0c8', initials: 'MK' },

  // — Avengers: Doomsday newcomers (Notion V4 Tasks, "Add the confirmed
  // Doomsday newcomers to the catalog"; sources in docs/CATALOG-AUDIT.md) —
  walker:    { name: 'John Walker',      actor: 'Wyatt Russell',       color: '#5a78c8', initials: 'JW' },
  torres:    { name: 'Joaquín Torres',   actor: 'Danny Ramirez',       color: '#5ab0d8', initials: 'JT' },
  namor:     { name: 'Namor',            actor: 'Tenoch Huerta Mejía', color: '#2f9f9a', initials: 'NM' },
  ghost:     { name: 'Ava Starr',        actor: 'Hannah John-Kamen',   color: '#9aa6b8', initials: 'AS' },
  cassie:    { name: 'Cassie Lang',      actor: 'Kathryn Newton',      color: '#d8906a', initials: 'CL' },
  bob:       { name: 'Bob Reynolds',     actor: 'Lewis Pullman',       color: '#e0c070', initials: 'BR' },
  xavier:    { name: 'Charles Xavier',   actor: 'Patrick Stewart',     color: '#8a90c0', initials: 'CX' },
  magneto:   { name: 'Erik Lehnsherr',   actor: 'Ian McKellen',        color: '#b04a6a', initials: 'EL' },
  beast:     { name: 'Hank McCoy',       actor: 'Kelsey Grammer',      color: '#4a62c0', initials: 'HM' },
  nightcrawler: { name: 'Kurt Wagner',   actor: 'Alan Cumming',        color: '#6a4aa8', initials: 'KW' },
  mystique:  { name: 'Raven Darkhölme',  actor: 'Rebecca Romijn',      color: '#3a8ab8', initials: 'RD' },
  cyclops:   { name: 'Scott Summers',    actor: 'James Marsden',       color: '#d0a030', initials: 'SS' },
  gambit:    { name: 'Remy LeBeau',      actor: 'Channing Tatum',      color: '#c04a8a', initials: 'RL' },

  // — The specials and the 2028 films (Notion "Every official release",
  // 2026-12-06; sources on the ticket). Werewolf by Night's leads, and the
  // casts Marvel announced for X-Men (D23 2026), Ghost Rider (Hall H 2026:
  // Gosling as "Ghost Rider", which one isn't said) and Black Panther 3
  // (Hall H 2026). X-Men's Cyclops and Professor X are the same characters
  // as Doomsday's, credited per title, the way Ross is.
  jack:      { name: 'Jack Russell',     actor: 'Gael García Bernal',  color: '#9a6a4a', initials: 'JR' },
  elsa:      { name: 'Elsa Bloodstone',  actor: 'Laura Donnelly',      color: '#b0303a', initials: 'EB' },
  jean:      { name: 'Jean Grey',        actor: 'Sadie Sink',          color: '#d0503a', initials: 'JG' },
  emma:      { name: 'Emma Frost',       actor: 'Samara Weaving',      color: '#b8c8e0', initials: 'EF' },
  rogue:     { name: 'Rogue',            actor: 'Inde Navarrette',     color: '#4a9a5a', initials: 'RO' },
  storm:     { name: 'Ororo Munroe',     actor: 'Maya Boyd',           color: '#a8b0c8', initials: 'OM' },
  sinister:  { name: 'Mister Sinister',  actor: 'Adam Driver',         color: '#8a3050', initials: 'MS' },
  'ghost-rider': { name: 'Ghost Rider',  actor: 'Ryan Gosling',        color: '#e0702a', initials: 'GR' },
  toussaint: { name: "Toussaint / T'Challa", actor: 'David Jonsson',  color: '#6a5ac0', initials: 'TC' },

  // — The Marvel One-Shots' S.H.I.E.L.D. agents (2026-12-27), who are in
  // these films too. Coulson keeps the id he had outside the MCU —
  'phil-coulson-gregg': { name: 'Phil Coulson', actor: 'Clark Gregg', color: '#6f8fb8', initials: 'PC' },
  'jasper-sitwell-hernandez': { name: 'Jasper Sitwell', actor: 'Maximiliano Hernández', color: '#9a8f78', initials: 'JS' },

  // — Agents of S.H.I.E.L.D. and Agent Carter (MCU titles since 2026-12-28,
  // Andre). The ones who had a page outside the MCU keep their ids —
  'daisy-johnson-bennet': { name: 'Daisy Johnson', actor: 'Chloe Bennet', color: '#d08a4a', initials: 'DJ' },
  'jemma-simmons-henstridge': { name: 'Jemma Simmons', actor: 'Elizabeth Henstridge', color: '#6ab0b8', initials: 'JS' },
  'melinda-may-wen': { name: 'Melinda May', actor: 'Ming-Na Wen', color: '#7a6ab8', initials: 'MM' },
  'leo-fitz-caestecker': { name: 'Leo Fitz', actor: 'Iain De Caestecker', color: '#b89a4a', initials: 'LF' },
  'grant-ward-dalton': { name: 'Grant Ward', actor: 'Brett Dalton', color: '#8a5048', initials: 'GW' },
  'alphonso-mack-mackenzie-simmons': { name: 'Alphonso “Mack” Mackenzie', actor: 'Henry Simmons', color: '#5a8a5a', initials: 'AM' },
  'bobbi-morse-palicki': { name: 'Bobbi Morse', actor: 'Adrianne Palicki', color: '#d0b8e0', initials: 'BM' },
  'lance-hunter-blood': { name: 'Lance Hunter', actor: 'Nick Blood', color: '#98806a', initials: 'LH' },
  'lincoln-campbell-mitchell': { name: 'Lincoln Campbell', actor: 'Luke Mitchell', color: '#5ac0e8', initials: 'LC' },
  'elena-yo-yo-rodriguez-cordova-buckley': { name: 'Elena “Yo-Yo” Rodriguez', actor: 'Natalia Cordova-Buckley', color: '#e07a6a', initials: 'ER' },
  'holden-radcliffe-hannah': { name: 'Holden Radcliffe', actor: 'John Hannah', color: '#a0a888', initials: 'HR' },
  'robbie-reyes-luna': { name: 'Robbie Reyes', actor: 'Gabriel Luna', color: '#f08030', initials: 'RR' },
  'deke-shaw-ward': { name: 'Deke Shaw', actor: 'Jeff Ward', color: '#8ab06a', initials: 'DS' },
  'mike-peterson-richards': { name: 'Mike Peterson', actor: 'J. August Richards', color: '#7a8898', initials: 'MP' },
  'howard-stark-cooper': { name: 'Howard Stark', actor: 'Dominic Cooper', color: '#c8a878', initials: 'HS' },
  'edwin-jarvis-d-arcy': { name: 'Edwin Jarvis', actor: "James D'Arcy", color: '#8890b8', initials: 'EJ' },
  'daniel-sousa-gjokaj': { name: 'Daniel Sousa', actor: 'Enver Gjokaj', color: '#a88058', initials: 'DS' },
  'jack-thompson-murray': { name: 'Jack Thompson', actor: 'Chad Michael Murray', color: '#6a88a8', initials: 'JT' },
  'roger-dooley-whigham': { name: 'Roger Dooley', actor: 'Shea Whigham', color: '#888070', initials: 'RD' },
  'dottie-underwood-regan': { name: 'Dottie Underwood', actor: 'Bridget Regan', color: '#d86a90', initials: 'DU' },
  'whitney-frost-everett': { name: 'Whitney Frost', actor: 'Wynn Everett', color: '#a878d0', initials: 'WF' },

  // — Marvel's Netflix series (MCU titles since 2026-12-27; Notion "Build:
  // Netflix's Marvel series as MCU titles"). They keep the ids they had
  // outside the MCU, so their pages keep their addresses —
  'karen-page-woll': { name: 'Karen Page', actor: 'Deborah Ann Woll', color: '#d8a878', initials: 'KP' },
  'foggy-nelson-henson': { name: 'Foggy Nelson', actor: 'Elden Henson', color: '#8a9a4a', initials: 'FN' },
  'jessica-jones-ritter': { name: 'Jessica Jones', actor: 'Krysten Ritter', color: '#7a5ad0', initials: 'JJ' },
  'luke-cage-colter': { name: 'Luke Cage', actor: 'Mike Colter', color: '#e0b030', initials: 'LC' },
  'danny-rand-jones': { name: 'Danny Rand', actor: 'Finn Jones', color: '#3aa85a', initials: 'DR' },
  'elektra-natchios-yung': { name: 'Elektra Natchios', actor: 'Élodie Yung', color: '#d0405a', initials: 'EN' },
  'misty-knight-missick': { name: 'Misty Knight', actor: 'Simone Missick', color: '#c06a3a', initials: 'MK' },
  'colleen-wing-henwick': { name: 'Colleen Wing', actor: 'Jessica Henwick', color: '#b8c0d8', initials: 'CW' },
  'patricia-trish-walker-taylor': { name: 'Trish Walker', actor: 'Rachael Taylor', color: '#e08aa8', initials: 'TW' },
  'malcolm-ducasse-darville': { name: 'Malcolm Ducasse', actor: 'Eka Darville', color: '#5a9ab0', initials: 'MD' },
  'jeryn-jeri-hogarth-moss': { name: 'Jeri Hogarth', actor: 'Carrie-Anne Moss', color: '#8a8aa8', initials: 'JH' },
  'kilgrave-tennant': { name: 'Kilgrave', actor: 'David Tennant', color: '#9a4ad0', initials: 'KG' },
  'oscar-arocho-ramirez': { name: 'Oscar Arocho', actor: 'J.R. Ramirez', color: '#a8883a', initials: 'OA' },
  'mariah-dillard-woodard': { name: 'Mariah Dillard', actor: 'Alfre Woodard', color: '#b04a90', initials: 'MD' },
  'hernan-shades-alvarez-rossi': { name: 'Hernan “Shades” Alvarez', actor: 'Theo Rossi', color: '#6a7a8a', initials: 'SA' },
  'detective-mark-bailey-swain': { name: 'Mark Bailey', actor: 'Justin Swain', color: '#7a8ac0', initials: 'MB' },
  'sugar-ringgold': { name: 'Sugar', actor: 'Sean Ringgold', color: '#c8906a', initials: 'SU' },
  'ward-meachum-pelphrey': { name: 'Ward Meachum', actor: 'Tom Pelphrey', color: '#5a7a6a', initials: 'WM' },
  'joy-meachum-stroup': { name: 'Joy Meachum', actor: 'Jessica Stroup', color: '#c0a0c0', initials: 'JM' },
  'davos-dhawan': { name: 'Davos', actor: 'Sacha Dhawan', color: '#a83a2a', initials: 'DA' },
  'harold-meachum-wenham': { name: 'Harold Meachum', actor: 'David Wenham', color: '#8a7a9a', initials: 'HM' },
  'madame-gao-ho': { name: 'Madame Gao', actor: 'Wai Ching Ho', color: '#9ab07a', initials: 'MG' },
  'sgt-brett-mahoney-johnson': { name: 'Brett Mahoney', actor: 'Royce Johnson', color: '#4a7ab8', initials: 'BM' },
  'mitchell-ellison-cantor': { name: 'Mitchell Ellison', actor: 'Geoffrey Cantor', color: '#b0986a', initials: 'ME' },
  'billy-russo-barnes': { name: 'Billy Russo', actor: 'Ben Barnes', color: '#70585a', initials: 'BR' },
  'dinah-madani-revah': { name: 'Dinah Madani', actor: 'Amber Rose Revah', color: '#40a0a8', initials: 'DM' },
  'curtis-hoyle-moore': { name: 'Curtis Hoyle', actor: 'Jason R. Moore', color: '#7a9a5a', initials: 'CH' },
  'david-lieberman-moss-bachrach': { name: 'David Lieberman', actor: 'Ebon Moss-Bachrach', color: '#a07ab0', initials: 'DL' },
  'lewis-wilson-webber': { name: 'Lewis Wilson', actor: 'Daniel Webber', color: '#988a50', initials: 'LW' },
  'claire-temple-dawson': { name: 'Claire Temple', actor: 'Rosario Dawson', color: '#d07a50', initials: 'CT' },
  'vanessa-marianna-zurer': { name: 'Vanessa Marianna', actor: 'Ayelet Zurer', color: '#a8b0b8', initials: 'VM' },
  'benjamin-poindexter-bethel': { name: 'Benjamin Poindexter', actor: 'Wilson Bethel', color: '#4a5aa0', initials: 'BP' },
  'cornell-stokes-ali': { name: 'Cornell “Cottonmouth” Stokes', actor: 'Mahershala Ali', color: '#8a5a30', initials: 'CS' },
  'alexandra-reid-weaver': { name: 'Alexandra Reid', actor: 'Sigourney Weaver', color: '#b8a088', initials: 'AR' },
};

window.TITLES = TITLES;
window.CHARACTERS = CHARACTERS;

// Who actually played a character in a given production. A character keeps one
// identity — one colour, one portrait, one connection thread — while the
// performer can change between titles, so the credit lives on the title and the
// character's `actor` is only the default. Iron Man credits Terrence Howard as
// Rhodes; The Incredible Hulk credits Edward Norton and William Hurt.
window.MCU_credit = function (title: Title, charId: string) {
  if (title && title.credits && title.credits[charId]) return title.credits[charId];
  const c = CHARACTERS[charId];
  return c ? c.actor : '';
};

// Every performer credited for each character, with how many titles each one
// carries, ordered by that count. Built once and shared, because the banner,
// the phone pill and the search suggestions all have to agree on who a
// character's performers are — naming them differently in two places is the
// bug this replaced.
type CreditRow = { name: string; n: number };
let CREDIT_ROSTER: Record<string, CreditRow[]> | null = null;
window.MCU_creditRoster = function () {
  if (CREDIT_ROSTER) return CREDIT_ROSTER;
  const m: Record<string, CreditRow[]> = {};
  window.TITLES.forEach(t => t.cast.forEach(id => {
    if (!CHARACTERS[id]) return;
    const name = window.MCU_credit(t, id);
    const list = m[id] || (m[id] = []);
    const row = list.find(r => r.name === name);
    if (row) row.n += 1; else list.push({ name, n: 1 });
  }));
  Object.keys(m).forEach(id => m[id].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)));
  CREDIT_ROSTER = m;
  return m;
};

// Approximate production budgets in millions USD: press estimates, one basis
// for every title, and labeled as estimates (Andre, 2026-12-26). Figures from
// tax filings run higher and stay out.
// Production totals only: a series is listed only when a figure for that
// series itself was reported (decision 2026-10-30). The generic "up to $25M
// per episode" once used for every series was removed, so those read "Not
// published". Sources and dates: docs/CATALOG-AUDIT.md.
const BUDGETS: Record<string, number> = {
  'brand-new-day': 225, // IMDb production estimate; USD millions, checked 2026-10-24.
  'iron-man': 140, 'incredible-hulk': 150, 'iron-man-2': 200, 'thor': 150,
  'cap-first-avenger': 140, 'avengers': 220,
  'iron-man-3': 200, 'thor-dark-world': 170, 'cap-winter-soldier': 170,
  'gotg': 170, 'aou': 250, 'ant-man': 130,
  'civil-war': 250, 'doctor-strange': 165, 'gotg-2': 200, 'homecoming': 175,
  'thor-ragnarok': 180, 'black-panther': 200, 'infinity-war': 316,
  'ant-man-wasp': 162, 'captain-marvel': 175, 'endgame': 356, 'far-from-home': 160,
  'black-widow': 200,
  'shang-chi': 200, 'eternals': 200,
  'no-way-home': 200, 'multiverse-madness': 200, 'thor-love': 250,
  'wakanda-forever': 250,
  'quantumania': 200, 'gotg-3': 250,
  'marvels': 220, 'deadpool-3': 200, 'cap-brave': 180,
  // A series with a reported total of its own (Forbes), checked 2026-10-30.
  'echo': 40, // five episodes
  // Reported production budgets (trade press), checked 2026-10-30; totals,
  // before marketing, not audited figures. Sources in docs/CATALOG-AUDIT.md.
  'thunderbolts': 180, // Variety, The Hollywood Reporter, The Numbers
  'fantastic-four': 200, // Variety (via The Numbers); some outlets estimate more
};
TITLES.forEach(t => { t.budget = BUDGETS[t.id] || null; });
window.BUDGETS = BUDGETS;

// IMDb weighted movie/whole-series ratings, checked 2026-10-24. Released
// seasons share the series score; these are NOT averages of episode scores.
// Brand New Day refreshed 2026-10-26 from indexed IMDb ratings-page evidence.
// Sources, scopes and evidence limits: docs/CATALOG-AUDIT.md / CATALOG-SOURCES.json.
// The specials (Notion "Every official release"): IMDb read from search
// snapshots, 2026-12-06; One Last Kill's is left out until it can be read.
// Doomsday's too (2026-12-23): reports ran from 6.9 to 7.1 in its first week.
const IMDB_RATINGS: Record<string, number> = {
  // Agents of S.H.I.E.L.D. and Agent Carter, from IMDb's own ratings file,
  // checked 2026-12-28.
  'agent-carter': 7.8, 'agent-carter-s2': 7.8, 'agents-of-shield': 7.5, 'agents-of-shield-s2': 7.5,
  'agents-of-shield-s3': 7.5, 'agents-of-shield-s4': 7.5, 'agents-of-shield-s5': 7.5, 'agents-of-shield-s6': 7.5,
  'agents-of-shield-s7': 7.5,
  // The Marvel One-Shots, from IMDb's own ratings file, checked 2026-12-27.
  // Rotten Tomatoes gives them no score.
  'one-shot-consultant': 6.3, 'one-shot-funny-thing': 7.0, 'one-shot-item-47': 6.6,
  'one-shot-agent-carter': 7.3, 'one-shot-all-hail-the-king': 7.1,
  // The Netflix series, from IMDb's own ratings file, checked 2026-12-27.
  'daredevil-netflix': 8.6, 'jessica-jones': 7.8, 'daredevil-netflix-s2': 8.6, 'luke-cage': 7.2,
  'iron-fist': 6.4, 'the-defenders': 7.2, 'the-punisher-netflix': 8.4, 'jessica-jones-s2': 7.8,
  'luke-cage-s2': 7.2, 'iron-fist-s2': 6.4, 'daredevil-netflix-s3': 8.6, 'the-punisher-netflix-s2': 8.4,
  'jessica-jones-s3': 7.8,
  'i-am-groot': 6.7, 'i-am-groot-s2': 6.7, 'werewolf-by-night': 7.1, 'gotg-holiday': 6.9,
  'iron-man': 7.9, 'incredible-hulk': 6.6, 'iron-man-2': 6.9, 'thor': 7.0,
  'cap-first-avenger': 6.9, 'avengers': 8.0, 'iron-man-3': 7.1, 'thor-dark-world': 6.7,
  'cap-winter-soldier': 7.7, 'gotg': 8.0, 'aou': 7.3, 'ant-man': 7.2,
  'civil-war': 7.8, 'doctor-strange': 7.5, 'gotg-2': 7.6, 'homecoming': 7.4,
  'thor-ragnarok': 7.9, 'black-panther': 7.3, 'infinity-war': 8.4, 'ant-man-wasp': 7.0,
  'captain-marvel': 6.7, 'endgame': 8.4, 'far-from-home': 7.3, 'wandavision': 7.9,
  'falcon-winter': 7.1, 'loki-s1': 8.2, 'black-widow': 6.6, 'what-if': 7.3,
  'shang-chi': 7.3, 'eternals': 6.2, 'hawkeye': 7.4, 'no-way-home': 8.1,
  'ms-marvel': 6.2, 'multiverse-madness': 6.8, 'thor-love': 6.1, 'moon-knight': 7.3,
  'she-hulk': 5.2, 'wakanda-forever': 6.6, 'quantumania': 6.0, 'gotg-3': 7.9,
  'secret-invasion': 5.8, 'loki-s2': 8.2, 'marvels': 5.4, 'what-if-s2': 7.3,
  'echo': 5.9, 'deadpool-3': 7.5, 'agatha': 7.2, 'what-if-s3': 7.3,
  'friendly-spidey': 7.5, 'cap-brave': 5.6, 'daredevil-born-again': 8.1, 'thunderbolts': 7.1,
  'ironheart': 4.5, 'fantastic-four': 6.8, 'eyes-of-wakanda': 6.2, 'marvel-zombies': 7.0,
  'wonder-man': 7.4, 'daredevil-born-again-s2': 8.1, 'brand-new-day': 7.9, 'visionquest': 8.0,
};

// Rotten Tomatoes Tomatometer (critics), %, checked 2026-10-24.
// TV entries use their specific season, not audience or series-average scores.
const RT_SCORES: Record<string, number> = {
  // Agents of S.H.I.E.L.D. and Agent Carter, each season's own page,
  // checked 2026-12-28.
  'agent-carter': 98, 'agent-carter-s2': 76, 'agents-of-shield': 88, 'agents-of-shield-s2': 91,
  'agents-of-shield-s3': 100, 'agents-of-shield-s4': 96, 'agents-of-shield-s5': 100, 'agents-of-shield-s6': 93,
  'agents-of-shield-s7': 100,
  // The Netflix series, each season's own page, checked 2026-12-27.
  'daredevil-netflix': 99, 'jessica-jones': 94, 'daredevil-netflix-s2': 81, 'luke-cage': 90,
  'iron-fist': 20, 'the-defenders': 78, 'the-punisher-netflix': 68, 'jessica-jones-s2': 82,
  'luke-cage-s2': 86, 'iron-fist-s2': 56, 'daredevil-netflix-s3': 97, 'the-punisher-netflix-s2': 61,
  'jessica-jones-s3': 73,
  // The specials, checked 2026-12-06 (Notion "Every official release").
  'i-am-groot': 87, 'werewolf-by-night': 90, 'gotg-holiday': 95, 'punisher-one-last-kill': 73,
  'iron-man': 94, 'incredible-hulk': 68, 'iron-man-2': 72, 'thor': 77,
  'cap-first-avenger': 80, 'avengers': 91, 'iron-man-3': 79, 'thor-dark-world': 67,
  'cap-winter-soldier': 90, 'gotg': 91, 'aou': 75, 'ant-man': 83,
  'civil-war': 90, 'doctor-strange': 89, 'gotg-2': 85, 'homecoming': 92,
  'thor-ragnarok': 93, 'black-panther': 96, 'infinity-war': 85, 'ant-man-wasp': 87,
  'captain-marvel': 79, 'endgame': 94, 'far-from-home': 91, 'wandavision': 92,
  'falcon-winter': 85, 'loki-s1': 92, 'black-widow': 79, 'what-if': 89,
  'shang-chi': 92, 'eternals': 48, 'hawkeye': 92, 'no-way-home': 93,
  'ms-marvel': 98, 'multiverse-madness': 73, 'thor-love': 64, 'moon-knight': 86,
  'she-hulk': 77, 'wakanda-forever': 84, 'quantumania': 46, 'gotg-3': 82,
  'secret-invasion': 53, 'loki-s2': 82, 'marvels': 63, 'what-if-s2': 88,
  'echo': 71, 'deadpool-3': 77, 'agatha': 84, 'what-if-s3': 80,
  'friendly-spidey': 97, 'cap-brave': 46, 'daredevil-born-again': 87, 'thunderbolts': 88,
  'ironheart': 76, 'fantastic-four': 86, 'eyes-of-wakanda': 92, 'marvel-zombies': 66,
  'wonder-man': 91, 'daredevil-born-again-s2': 87, 'brand-new-day': 90, 'visionquest': 90,
  'doomsday': 39, // 369 reviews, checked 2026-12-23
};
TITLES.forEach(t => { t.rt = RT_SCORES[t.id] != null ? RT_SCORES[t.id] : null; });
window.RT_SCORES = RT_SCORES;
TITLES.forEach(t => { t.imdb = IMDB_RATINGS[t.id] || null; });
window.IMDB_RATINGS = IMDB_RATINGS;

// Other cuts of a title (Notion "Avengers: Endgame Encore: add it as a cut of
// Endgame"). The Encore is the same film with about four minutes of new
// scenes that lead into Avengers: Doomsday and a new color grade: in theaters
// from 2026-09-25, on Disney+ since 2026-11-13 (Disney+ and press, 2026-11).
// Not a title of its own, so it never counts twice.
const EDITIONS: Record<string, Edition[]> = {
  endgame: [{
    id: 'encore', name: { en: 'Encore', 'pt-BR': 'Encore' },
    theatrical: '2026-09-25', streaming: '2026-11-13', service: 'Disney+', extraMinutes: 4,
    note: {
      en: 'About 4 minutes of new scenes that lead into Avengers: Doomsday, and a new color grade.',
      'pt-BR': 'Cerca de 4 minutos de cenas novas que levam a Vingadores: Doutor Destino, e uma nova correção de cor.',
    },
  }],
  // In US theaters since December 4 (Brazil: December 3). Netflix has it in the
  // US only, from December 29, so its streaming line waits for both.
  'brand-new-day': [{
    id: 'extended', name: { en: 'Extended cut', 'pt-BR': 'Versão estendida' },
    theatrical: '2026-12-04', streaming: '2026-12-29', service: 'Netflix', streamsIn: ['US'], extraMinutes: 7,
    note: { en: 'About 7 minutes of extra scenes.', 'pt-BR': 'Cerca de 7 minutos de cenas extras.' },
  }],
};
TITLES.forEach(t => { if (EDITIONS[t.id]) t.editions = EDITIONS[t.id]; });

// The realities a story crosses into besides its own (Notion "Reality tag";
// the Realities ticket's Groundwork lists the bridges), for the canvas to
// draw later. Released titles only, and only what happens on screen:
// Doomsday and Secret Wars wait for their release.
const CROSSINGS: Record<string, Crossing[]> = {
  // The 2012 time heist lets a Loki escape: the branch the TVA takes in Loki.
  'endgame': [{ reality: 'tva', kind: 'branches' }],
  // Season 1 ends with the Sacred Timeline branching into a multiverse;
  // Season 2 visits it (1893 Chicago, the 1970s) and holds the branches.
  'loki-s1': [{ reality: '616', kind: 'visits' }, { reality: '616', kind: 'branches' }],
  'loki-s2': [{ reality: '616', kind: 'visits' }, { reality: '616', kind: 'branches' }],
  // Each episode branches off a moment of the Sacred Timeline.
  'what-if': [{ reality: '616', kind: 'branches' }],
  'what-if-s2': [{ reality: '616', kind: 'branches' }],
  'what-if-s3': [{ reality: '616', kind: 'branches' }],
  // The Raimi and Webb Peter Parkers come through the broken spell.
  'no-way-home': [{ reality: '96283', kind: 'meets' }, { reality: '120703', kind: 'meets' }],
  'multiverse-madness': [{ reality: '838', kind: 'visits' }],
  // Its last scene lands Monica on an Earth with the X-Men, never numbered.
  'marvels': [{ reality: 'xmen', kind: 'visits' }],
  // From Earth-10005 to the TVA and the Void at the end of time.
  'deadpool-3': [{ reality: 'tva', kind: 'visits' }, { reality: 'void', kind: 'visits' }],
  // Its last scene: the Fantastic Four's ship arrives on the Sacred Timeline.
  'thunderbolts': [{ reality: '828', kind: 'meets' }],
};
TITLES.forEach(t => { if (CROSSINGS[t.id]) t.crossings = CROSSINGS[t.id]; });
// Runtimes (Notion "Time to finish"): minutes to watch each released title
// (a series: the season's aired episodes, summed, and how many). A dated TMDB
// snapshot that tools/refresh-runtimes.cjs rewrites between the markers; do
// not edit it by hand. It lives here rather than in a module of its own
// because data.ts also runs on its own in Node (the link previews and the QA
// checks' catalog loader), with no imports. Unreleased titles have none and
// stay out of every total.
// BEGIN RUNTIMES (checked 2026-12-28)
const RUNTIMES: Record<string, { min: number; eps?: number }> = {
 "iron-man": {
  "min": 126
 },
 "incredible-hulk": {
  "min": 114
 },
 "iron-man-2": {
  "min": 124
 },
 "thor": {
  "min": 115
 },
 "cap-first-avenger": {
  "min": 124
 },
 "one-shot-consultant": {
  "min": 4
 },
 "one-shot-funny-thing": {
  "min": 4
 },
 "avengers": {
  "min": 143
 },
 "one-shot-item-47": {
  "min": 12
 },
 "iron-man-3": {
  "min": 130
 },
 "one-shot-agent-carter": {
  "min": 15
 },
 "agents-of-shield": {
  "min": 952,
  "eps": 22
 },
 "thor-dark-world": {
  "min": 112
 },
 "one-shot-all-hail-the-king": {
  "min": 14
 },
 "cap-winter-soldier": {
  "min": 136
 },
 "gotg": {
  "min": 121
 },
 "agents-of-shield-s2": {
  "min": 954,
  "eps": 22
 },
 "agent-carter": {
  "min": 343,
  "eps": 8
 },
 "daredevil-netflix": {
  "min": 712,
  "eps": 13
 },
 "aou": {
  "min": 141
 },
 "ant-man": {
  "min": 117
 },
 "agents-of-shield-s3": {
  "min": 954,
  "eps": 22
 },
 "jessica-jones": {
  "min": 698,
  "eps": 13
 },
 "agent-carter-s2": {
  "min": 434,
  "eps": 10
 },
 "daredevil-netflix-s2": {
  "min": 712,
  "eps": 13
 },
 "civil-war": {
  "min": 147
 },
 "agents-of-shield-s4": {
  "min": 960,
  "eps": 22
 },
 "luke-cage": {
  "min": 704,
  "eps": 13
 },
 "doctor-strange": {
  "min": 115
 },
 "iron-fist": {
  "min": 726,
  "eps": 13
 },
 "gotg-2": {
  "min": 137
 },
 "homecoming": {
  "min": 133
 },
 "the-defenders": {
  "min": 394,
  "eps": 8
 },
 "thor-ragnarok": {
  "min": 131
 },
 "the-punisher-netflix": {
  "min": 699,
  "eps": 13
 },
 "agents-of-shield-s5": {
  "min": 963,
  "eps": 22
 },
 "black-panther": {
  "min": 135
 },
 "jessica-jones-s2": {
  "min": 673,
  "eps": 13
 },
 "infinity-war": {
  "min": 149
 },
 "luke-cage-s2": {
  "min": 763,
  "eps": 13
 },
 "ant-man-wasp": {
  "min": 119
 },
 "iron-fist-s2": {
  "min": 526,
  "eps": 10
 },
 "daredevil-netflix-s3": {
  "min": 676,
  "eps": 13
 },
 "the-punisher-netflix-s2": {
  "min": 685,
  "eps": 13
 },
 "captain-marvel": {
  "min": 124
 },
 "endgame": {
  "min": 181
 },
 "agents-of-shield-s6": {
  "min": 576,
  "eps": 13
 },
 "jessica-jones-s3": {
  "min": 659,
  "eps": 13
 },
 "far-from-home": {
  "min": 129
 },
 "agents-of-shield-s7": {
  "min": 573,
  "eps": 13
 },
 "wandavision": {
  "min": 363,
  "eps": 9
 },
 "falcon-winter": {
  "min": 330,
  "eps": 6
 },
 "loki-s1": {
  "min": 302,
  "eps": 6
 },
 "black-widow": {
  "min": 134
 },
 "what-if": {
  "min": 323,
  "eps": 9
 },
 "shang-chi": {
  "min": 132
 },
 "eternals": {
  "min": 156
 },
 "hawkeye": {
  "min": 297,
  "eps": 6
 },
 "no-way-home": {
  "min": 148
 },
 "ms-marvel": {
  "min": 289,
  "eps": 6
 },
 "multiverse-madness": {
  "min": 126
 },
 "thor-love": {
  "min": 119
 },
 "moon-knight": {
  "min": 302,
  "eps": 6
 },
 "i-am-groot": {
  "min": 29,
  "eps": 5
 },
 "she-hulk": {
  "min": 309,
  "eps": 9
 },
 "werewolf-by-night": {
  "min": 55
 },
 "wakanda-forever": {
  "min": 162
 },
 "gotg-holiday": {
  "min": 45
 },
 "quantumania": {
  "min": 125
 },
 "gotg-3": {
  "min": 150
 },
 "secret-invasion": {
  "min": 262,
  "eps": 6
 },
 "i-am-groot-s2": {
  "min": 24,
  "eps": 5
 },
 "loki-s2": {
  "min": 313,
  "eps": 6
 },
 "marvels": {
  "min": 105
 },
 "what-if-s2": {
  "min": 289,
  "eps": 9
 },
 "echo": {
  "min": 213,
  "eps": 5
 },
 "deadpool-3": {
  "min": 128
 },
 "agatha": {
  "min": 379,
  "eps": 9
 },
 "what-if-s3": {
  "min": 253,
  "eps": 8
 },
 "friendly-spidey": {
  "min": 317,
  "eps": 10
 },
 "cap-brave": {
  "min": 119
 },
 "daredevil-born-again": {
  "min": 455,
  "eps": 9
 },
 "thunderbolts": {
  "min": 127
 },
 "ironheart": {
  "min": 305,
  "eps": 6
 },
 "fantastic-four": {
  "min": 115
 },
 "eyes-of-wakanda": {
  "min": 125,
  "eps": 4
 },
 "marvel-zombies": {
  "min": 137,
  "eps": 4
 },
 "wonder-man": {
  "min": 267,
  "eps": 8
 },
 "daredevil-born-again-s2": {
  "min": 413,
  "eps": 8
 },
 "punisher-one-last-kill": {
  "min": 51
 },
 "brand-new-day": {
  "min": 145
 },
 "visionquest": {
  "min": 451,
  "eps": 8
 },
 "doomsday": {
  "min": 152
 }
};
// END RUNTIMES
TITLES.forEach(t => { const r = RUNTIMES[t.id]; if (r) { t.runtime = r.min; if (r.eps) t.episodes = r.eps; } });
