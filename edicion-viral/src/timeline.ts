// All source times are in frames of the original clip (30 fps).
export type Move =
  | "pushIn"
  | "pullOut"
  | "panLeft"
  | "panRight"
  | "tiltUp"
  | "hold";

export type Segment = {
  from: number; // source frame (inclusive)
  to: number; // source frame (exclusive)
  rate: number; // playback speed
  move: Move;
  zoom: number; // base zoom
  zoomTo?: number; // zoom at end of the segment (defaults by move)
  focus: [number, number]; // transform origin, 0..1
  punch?: boolean; // zoom punch + tilt on entry
  section: "intro" | "items" | "store" | "outro";
};

const FACE_INTRO: [number, number] = [0.43, 0.41];
const FACE_OUTRO: [number, number] = [0.46, 0.4];
const CENTER: [number, number] = [0.5, 0.48];

// Product-shot cuts found with scene detection on the original clip.
const itemCuts = [
  100, 136, 166, 198, 230, 262, 295, 324, 357, 391, 423, 453, 485, 518, 549,
  564, 583,
];
const itemCuts2 = [812, 843, 872, 908, 940, 970, 1001, 1036];
const moves: Move[] = ["pushIn", "panLeft", "pullOut", "panRight", "tiltUp"];

const raw: Segment[] = [];

// HOOK: start tight on her face, whip out, then punch back in while she talks.
raw.push({
  from: 0,
  to: 100,
  rate: 1,
  move: "pushIn",
  zoom: 1.55,
  zoomTo: 1.95,
  focus: FACE_INTRO,
  section: "intro",
});

const pushItems = (cuts: number[], startMove: number) => {
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i];
    const to = cuts[i + 1];
    // 28s-33s of the original is near-silent: speed it up to keep the pace.
    const rate = from >= 843 && to <= 1001 ? 1.75 : 1;
    raw.push({
      from,
      to,
      rate,
      move: moves[(i + startMove) % moves.length],
      zoom: 1.22,
      focus: CENTER,
      punch: true,
      section: "items",
    });
  }
};

pushItems(itemCuts, 0);

// STORE WALKTHROUGH: one long 7.6 s shot, broken into "multicam" jump zooms.
const storeChunks: [number, number, number, number, [number, number]][] = [
  [583, 640, 1.22, 1.32, [0.5, 0.45]],
  [640, 697, 1.55, 1.62, [0.45, 0.4]],
  [697, 754, 1.25, 1.35, [0.55, 0.5]],
  [754, 812, 1.6, 1.75, [0.5, 0.42]],
];
storeChunks.forEach(([from, to, zoom, zoomTo, focus]) =>
  raw.push({
    from,
    to,
    rate: 1,
    move: "pushIn",
    zoom,
    zoomTo,
    focus,
    punch: true,
    section: "store",
  }),
);

pushItems(itemCuts2, 2);

// OUTRO: one continuous push-in towards her face, like she walks to the camera.
raw.push({
  from: 1036,
  to: 1250,
  rate: 1,
  move: "pushIn",
  zoom: 1.3,
  zoomTo: 2.3,
  focus: FACE_OUTRO,
  punch: true,
  section: "outro",
});

export type PlacedSegment = Segment & { start: number; duration: number };

export const segments: PlacedSegment[] = (() => {
  let start = 0;
  return raw.map((s) => {
    const duration = Math.round((s.to - s.from) / s.rate);
    const placed = { ...s, start, duration };
    start += duration;
    return placed;
  });
})();

export const TOTAL_FRAMES =
  segments[segments.length - 1].start + segments[segments.length - 1].duration;

export const sectionStart = (section: Segment["section"]) =>
  segments.find((s) => s.section === section)!.start;
export const sectionEnd = (section: Segment["section"]) => {
  const list = segments.filter((s) => s.section === section);
  const last = list[list.length - 1];
  return last.start + last.duration;
};
