
// Video Snippets (Notion "Video Snippets: build the official clips on the
// turning point and Nexus event cards"; the design ticket's Round 2
// direction, approved 2026-12-14): a few seconds of film on the cards that
// mark key moments. The data alone, with no React.
//
// The clips are Andre's cuts (2026-12-14, after the YouTube embeds were
// dropped): each taken from an official Marvel clip, one shot to the next so
// the loop lands on a cut, 9 to 16 s (Loki and Sylvie runs 16.8 s: Andre
// approved that length, 2026-12-20), 960 × 540, H.264 with its sound (the
// card plays it muted until the sound button is turned on). Letterboxed
// footage is cropped to the picture and then to 16:9, so there are no black
// bars. The still is a frame of the clip: the cover until it plays, and all
// that shows under Reduce motion. Vite fingerprints the files, so a new cut
// gets a new address.
//
// No footage, so no snippet: The multiverse opens (the turning point and the
// Nexus event, Loki season 1's finale) and Secret Wars (unreleased).
import battleVideo from '../assets/snippets/battle-of-new-york.mp4';
import battleStill from '../assets/snippets/battle-of-new-york.jpg';
import accordsVideo from '../assets/snippets/sokovia-accords.mp4';
import accordsStill from '../assets/snippets/sokovia-accords.jpg';
import snapVideo from '../assets/snippets/the-snap.mp4';
import snapStill from '../assets/snippets/the-snap.jpg';
import returnVideo from '../assets/snippets/the-return.mp4';
import returnStill from '../assets/snippets/the-return.jpg';
import lokiVideo from '../assets/snippets/loki-escapes.mp4';
import lokiStill from '../assets/snippets/loki-escapes.jpg';
import battleFull from '../assets/snippets/battle-of-new-york-1080.mp4';
import accordsFull from '../assets/snippets/sokovia-accords-1080.mp4';
import snapFull from '../assets/snippets/the-snap-1080.mp4';
import returnFull from '../assets/snippets/the-return-1080.mp4';
import lokiFull from '../assets/snippets/loki-escapes-1080.mp4';
import battleLoop from '../assets/snippets/battle-of-new-york-loop.mp4';
import accordsLoop from '../assets/snippets/sokovia-accords-loop.mp4';
import snapLoop from '../assets/snippets/the-snap-loop.mp4';
import returnLoop from '../assets/snippets/the-return-loop.mp4';
import lokiLoop from '../assets/snippets/loki-escapes-loop.mp4';
import sylvieVideo from '../assets/snippets/loki-and-sylvie.mp4';
import sylvieStill from '../assets/snippets/loki-and-sylvie.jpg';
import sylvieFull from '../assets/snippets/loki-and-sylvie-1080.mp4';
import sylvieLoop from '../assets/snippets/loki-and-sylvie-loop.mp4';
import voidVideo from '../assets/snippets/lokis-of-the-void.mp4';
import voidStill from '../assets/snippets/lokis-of-the-void.jpg';
import voidFull from '../assets/snippets/lokis-of-the-void-1080.mp4';
import voidLoop from '../assets/snippets/lokis-of-the-void-loop.mp4';
import powerVideo from '../assets/snippets/earths-power.mp4';
import powerStill from '../assets/snippets/earths-power.jpg';
import powerFull from '../assets/snippets/earths-power-1080.mp4';
import powerLoop from '../assets/snippets/earths-power-loop.mp4';
import spellVideo from '../assets/snippets/earths-spell.mp4';
import spellStill from '../assets/snippets/earths-spell.jpg';
import spellFull from '../assets/snippets/earths-spell-1080.mp4';
import spellLoop from '../assets/snippets/earths-spell-loop.mp4';
import deviceVideo from '../assets/snippets/earths-device.mp4';
import deviceStill from '../assets/snippets/earths-device.jpg';
import deviceFull from '../assets/snippets/earths-device-1080.mp4';
import deviceLoop from '../assets/snippets/earths-device-loop.mp4';
import shipVideo from '../assets/snippets/earths-ship.mp4';
import shipStill from '../assets/snippets/earths-ship.jpg';
import shipFull from '../assets/snippets/earths-ship-1080.mp4';
import shipLoop from '../assets/snippets/earths-ship-loop.mp4';
import dreamVideo from '../assets/snippets/earths-dream.mp4';
import dreamStill from '../assets/snippets/earths-dream.jpg';
import dreamFull from '../assets/snippets/earths-dream-1080.mp4';
import dreamLoop from '../assets/snippets/earths-dream-loop.mp4';
import fallVideo from '../assets/snippets/earths-fall.mp4';
import fallStill from '../assets/snippets/earths-fall.jpg';
import fallFull from '../assets/snippets/earths-fall-1080.mp4';
import fallLoop from '../assets/snippets/earths-fall-loop.mp4';
import memoryVideo from '../assets/snippets/magic-memory-spell.mp4';
import memoryStill from '../assets/snippets/magic-memory-spell.jpg';
import memoryFull from '../assets/snippets/magic-memory-spell-1080.mp4';
import memoryLoop from '../assets/snippets/magic-memory-spell-loop.mp4';
import dormammuVideo from '../assets/snippets/magic-dormammu.mp4';
import dormammuStill from '../assets/snippets/magic-dormammu.jpg';
import dormammuFull from '../assets/snippets/magic-dormammu-1080.mp4';
import dormammuLoop from '../assets/snippets/magic-dormammu-loop.mp4';
import agathaVideo from '../assets/snippets/magic-agatha-wanda.mp4';
import agathaStill from '../assets/snippets/magic-agatha-wanda.jpg';
import agathaFull from '../assets/snippets/magic-agatha-wanda-1080.mp4';
import agathaLoop from '../assets/snippets/magic-agatha-wanda-loop.mp4';
import scarletVideo from '../assets/snippets/magic-scarlet-witch.mp4';
import scarletStill from '../assets/snippets/magic-scarlet-witch.jpg';
import scarletFull from '../assets/snippets/magic-scarlet-witch-1080.mp4';
import scarletLoop from '../assets/snippets/magic-scarlet-witch-loop.mp4';
import aliothVideo from '../assets/snippets/magic-alioth.mp4';
import aliothStill from '../assets/snippets/magic-alioth.jpg';
import aliothFull from '../assets/snippets/magic-alioth-1080.mp4';
import aliothLoop from '../assets/snippets/magic-alioth-loop.mp4';
import damnedVideo from '../assets/snippets/magic-damned-souls.mp4';
import damnedStill from '../assets/snippets/magic-damned-souls.jpg';
import damnedFull from '../assets/snippets/magic-damned-souls-1080.mp4';
import damnedLoop from '../assets/snippets/magic-damned-souls-loop.mp4';
import suitVideo from '../assets/snippets/magic-moon-knight.mp4';
import suitStill from '../assets/snippets/magic-moon-knight.jpg';
import suitFull from '../assets/snippets/magic-moon-knight-1080.mp4';
import suitLoop from '../assets/snippets/magic-moon-knight-loop.mp4';
import doomVideo from '../assets/snippets/magic-doom.mp4';
import doomStill from '../assets/snippets/magic-doom.jpg';
import doomFull from '../assets/snippets/magic-doom-1080.mp4';
import doomLoop from '../assets/snippets/magic-doom-loop.mp4';
import appleVideo from '../assets/snippets/magic-apple.mp4';
import appleStill from '../assets/snippets/magic-apple.jpg';
import appleFull from '../assets/snippets/magic-apple-1080.mp4';
import appleLoop from '../assets/snippets/magic-apple-loop.mp4';
import civilVideo from '../assets/snippets/spider-man-civil-war.mp4';
import civilStill from '../assets/snippets/spider-man-civil-war.jpg';
import civilFull from '../assets/snippets/spider-man-civil-war-1080.mp4';
import civilLoop from '../assets/snippets/spider-man-civil-war-loop.mp4';
import threeVideo from '../assets/snippets/spider-man-three.mp4';
import threeStill from '../assets/snippets/spider-man-three.jpg';
import threeFull from '../assets/snippets/spider-man-three-1080.mp4';
import threeLoop from '../assets/snippets/spider-man-three-loop.mp4';
import rooftopVideo from '../assets/snippets/multiverse-rooftop.mp4';
import rooftopStill from '../assets/snippets/multiverse-rooftop.jpg';
import rooftopFull from '../assets/snippets/multiverse-rooftop-1080.mp4';
import rooftopLoop from '../assets/snippets/multiverse-rooftop-loop.mp4';

export type Snippet = {
  /** The clip has no sound track, so it gets no sound button. */
  silent?: true;
  /** A name for the clip (data-snippet, the QA checks). */
  id: string;
  /** The clip's address (MP4). */
  video: string;
  /** The cover: a frame of the clip. */
  still: string;
  /** The same cut in 1080p, for full screen only (Notion "Video Snippets: a
   *  full screen button on the clip"; Andre, 2026-12-14: "The video should
   *  also play in high quality, 1080p?"). Same times and crops, 1920 × 1080
   *  and loaded only when the full screen button is pressed. Where the source
   *  is letterboxed below 1080 lines (The Sokovia Accords, the 2012 Loki
   *  escapes) it is the whole 1920 × 804 picture instead of the card's 16:9
   *  crop; the full screen player bars it. */
  full: string;
  /** The hover loop in Details' list of moments (Notion "Turning points in
   *  Details · Build"; Andre, 2026-12-14: "can we make the thumbnails play
   *  the video on hover? A smaller file obvs"): the clip's first 4 s at
   *  128 × 72 (the 64 × 36 tile, ×2), 24 fps, H.264, no audio, +faststart,
   *  8–23 KB, loaded on the first hover only. */
  loop: string;
};

/** By turning point (era.turn.N). Where each cut comes from:
 *  1 "Avengers Assemble Against the Chitauri | The Avengers | Official Clip",
 *    0:34–0:45, the one take from Hulk's roar round the six back to back,
 *    cropped from below the clip's burned-in title (Andre, 2026-12-14);
 *  2 "Right to Choose - Marvel's Captain America: Civil War", 0:18–0:34
 *    (Andre's times, 2026-12-14; 16 s);
 *  3 "Thanos Snaps His Fingers | Avengers: Infinity War | Official Clip",
 *    0:08–0:24 (Andre's times, 2026-12-14; 16 s), the last Stone set in
 *    the Gauntlet, the glow, and Thanos rising with it, cropped above the
 *    clip's burned-in title;
 *  4 "Hulk Snaps with the Infinity Gauntlet | Avengers: Endgame | Official
 *    Clip", 3:25–3:37, the Gauntlet on, up, and the snap. */
export const TURN_SNIPPETS: Record<number, Snippet> = {
  1: { id: 'battle-of-new-york', video: battleVideo, still: battleStill, full: battleFull, loop: battleLoop },
  2: { id: 'sokovia-accords', video: accordsVideo, still: accordsStill, full: accordsFull, loop: accordsLoop },
  3: { id: 'the-snap', video: snapVideo, still: snapStill, full: snapFull, loop: snapLoop },
  4: { id: 'the-return', video: returnVideo, still: returnStill, full: returnFull, loop: returnLoop },
};

/** By Nexus event (NEXUS key). The 2012 Loki escapes: "Exclusive Clip | Loki
 *  | Disney+", 0:19–0:28, the Tesseract slides to his feet, he takes it and
 *  is gone. */
export const NEXUS_SNIPPETS: Record<string, Snippet> = {
  endgame: { id: 'loki-escapes', video: lokiVideo, still: lokiStill, full: lokiFull, loop: lokiLoop },
};

/** The explainers' own clips (Every Loki, Round 4, approved 2026-12-20), both
 *  from "Variants | Marvel Studios' Legends": Mobius's briefing, Sylvie's
 *  hood and the two Lokis on Lamentis-1; and, 3:10–3:21, President Loki's
 *  army at the hatch, then the Lokis of the Void.
 *
 *  Every Earth's seven, from the official videos Andre supplied (2026-12-23):
 *  - power: "America Chavez Goes Multiverse Hopping", 0:00–0:09;
 *  - fall: the same clip, 0:33–0:44, the comic, the cubes and the paint;
 *  - spell: "SPIDER-MAN: NO WAY HOME - Official Teaser Trailer", 1:45–1:57;
 *  - device: "The TVA | Marvel Studios' Legends", 0:39–0:52, the door open
 *    behind the Minutemen;
 *  - ship: "Silver Surfer Spaceship Chase Sequence", the Excelsior in four
 *    shots (0:05–0:11, 0:13–0:14, 0:57–0:58, 1:11–1:12);
 *  - dream: "Zombie Doctor Strange Fight", 0:24–0:38.
 *
 *  How magic works' eight, from the videos Andre supplied (2026-12-26 and 27),
 *  approved with the page's Round 7:
 *  - memory spell: the No Way Home ending, 1:29–1:39;
 *  - Dormammu: Doctor Strange, 0:22–0:30;
 *  - Agatha and Wanda: WandaVision, episode 9, 4:28–4:35 (no sound);
 *  - Scarlet Witch: a Multiverse of Madness featurette, four shots (no sound);
 *  - Alioth: Loki, season 1, 9 s;
 *  - damned souls: "Zombie Doctor Strange Fight", 3:28–3:42;
 *  - Moon Knight: the suit's first time, 11 s;
 *  - apple: Doctor Strange, 0:53–1:08.
 *
 *  Every Spider-Man's two (Round 4, approved 2026-12-28), from the videos
 *  Andre supplied:
 *  - Civil War: "Captain America: Civil War - Trailer 2", 2:14–2:21, Tony
 *    calls and Spider-Man takes the shield (7 s, the whole scene there);
 *  - three: "SPIDER-MAN: NO WAY HOME - Spider-Mans Trailer", 0:30–0:34, masks
 *    on and the jump, then 0:50–0:54, the fight and the landing. */
const EXPLAINER_SNIPPETS: Snippet[] = [
  { id: 'loki-and-sylvie', video: sylvieVideo, still: sylvieStill, full: sylvieFull, loop: sylvieLoop },
  { id: 'lokis-of-the-void', video: voidVideo, still: voidStill, full: voidFull, loop: voidLoop },
  { id: 'earths-power', video: powerVideo, still: powerStill, full: powerFull, loop: powerLoop },
  { id: 'earths-spell', video: spellVideo, still: spellStill, full: spellFull, loop: spellLoop },
  { id: 'earths-device', video: deviceVideo, still: deviceStill, full: deviceFull, loop: deviceLoop },
  { id: 'earths-ship', video: shipVideo, still: shipStill, full: shipFull, loop: shipLoop },
  { id: 'earths-dream', video: dreamVideo, still: dreamStill, full: dreamFull, loop: dreamLoop },
  { id: 'earths-fall', video: fallVideo, still: fallStill, full: fallFull, loop: fallLoop },
  { id: 'magic-memory-spell', video: memoryVideo, still: memoryStill, full: memoryFull, loop: memoryLoop },
  { id: 'magic-dormammu', video: dormammuVideo, still: dormammuStill, full: dormammuFull, loop: dormammuLoop },
  { id: 'magic-agatha-wanda', video: agathaVideo, still: agathaStill, full: agathaFull, loop: agathaLoop, silent: true },
  { id: 'magic-scarlet-witch', video: scarletVideo, still: scarletStill, full: scarletFull, loop: scarletLoop, silent: true },
  { id: 'magic-alioth', video: aliothVideo, still: aliothStill, full: aliothFull, loop: aliothLoop },
  { id: 'magic-damned-souls', video: damnedVideo, still: damnedStill, full: damnedFull, loop: damnedLoop },
  { id: 'magic-moon-knight', video: suitVideo, still: suitStill, full: suitFull, loop: suitLoop },
  { id: 'magic-doom', video: doomVideo, still: doomStill, full: doomFull, loop: doomLoop },
  { id: 'magic-apple', video: appleVideo, still: appleStill, full: appleFull, loop: appleLoop },
  { id: 'spider-man-civil-war', video: civilVideo, still: civilStill, full: civilFull, loop: civilLoop },
  { id: 'spider-man-three', video: threeVideo, still: threeStill, full: threeFull, loop: threeLoop },
  // The Multiverse, explained: the three Peters meet on a rooftop.
  { id: 'multiverse-rooftop', video: rooftopVideo, still: rooftopStill, full: rooftopFull, loop: rooftopLoop },
];

/** Any clip by its id, for an explainer's clip block (explainers-data.ts
 *  names clips by id, as it imports no files). */
export const snippetById = (id: string): Snippet | null =>
  [...Object.values(TURN_SNIPPETS), ...Object.values(NEXUS_SNIPPETS), ...EXPLAINER_SNIPPETS].find((x) => x.id === id) || null;
