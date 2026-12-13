// Nexus events (Notion "Nexus events: mark where the timeline branches, on
// the canvas and in Details", approved 2026-12-12): the data alone, with no
// React, so the title pages' text (src/share-card/page-text.ts, run by the
// build in Node) reads the same list the app draws (src/app/nexus.tsx).
//
// A Nexus event is a moment the timeline branches off the Sacred Timeline, in
// Loki's sense, not a big moment in general. Checked against CROSSINGS
// (data.ts) and the bridges (spatial-chrome.tsx LaneLayer):
// - Avengers: Endgame: the 2012 Loki escapes, to Loki (season 1);
// - Loki (season 1): the multiverse opens, to What If…?;
// - What If…?: one note for its lane, not a mark per episode.
// Out: Loki season 2 (it holds the branches and starts none), Sylvie's branch
// (inside season 1), Deadpool & Wolverine (Earth-10005 never branched off),
// Steve staying in the past, and the other Earths (not branches of this one).

export type NexusEvent = {
  /** The title the branch happens in. */
  id: string;
  /** The title it leads to, across the bridge. */
  to: string;
  /** The lane it leads into: the node's and the seal's color. */
  lane: string;
  /** The story year it happens in ("Nexus event · 2012"). */
  year: number;
  /** The bridge's key in LaneLayer. */
  bridge: string;
  /** The bridge's label ("the 2012 Loki escapes"). */
  label: string;
  /** The sentence. */
  about: string;
  /** The naming line, where the TVA names it later. */
  named?: string;
};

export const NEXUS: Record<string, NexusEvent> = {
  endgame: { id: 'endgame', to: 'loki-s1', lane: 'tva', year: 2012, bridge: 'loki-escapes', label: 'lanes.bridge.lokiEscapes', about: 'nexus.about.endgame', named: 'nexus.named' },
  'loki-s1': { id: 'loki-s1', to: 'what-if', lane: 'whatif', year: 2024, bridge: 'multiverse', label: 'lanes.bridge.multiverse', about: 'nexus.about.lokiS1' },
};

/** What If…?'s one note for its lane: its three seasons' Details and pages. */
export const LANE_NOTE_TITLES = ['what-if', 'what-if-s2', 'what-if-s3'];

export const nexusOf = (id: string | null | undefined): NexusEvent | null => (id && NEXUS[id]) || null;
