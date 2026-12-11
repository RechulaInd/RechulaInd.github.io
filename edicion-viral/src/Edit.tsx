import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Generic "cut list" editor: plays pieces of one source clip back to back,
// each with its own framing (zoom + focus point) and a gentle camera move.
export type Framing = {
  to: number; // source frame where this framing ends (starts where the previous one ended)
  zoom: number;
  zoomTo?: number; // zoom at the end of the framing (slow push / pull)
  focus?: [number, number]; // 0..1 point the zoom is centred on
  pan?: number; // horizontal drift in px over the framing (+ = moves right)
};

export type Clip = { from: number; framings: Framing[] };

export type Placed = {
  src: number;
  dur: number;
  start: number;
  framing: Framing;
  first: boolean;
};

export const place = (clips: Clip[]): Placed[] => {
  const out: Placed[] = [];
  let start = 0;
  for (const c of clips) {
    let from = c.from;
    c.framings.forEach((f, i) => {
      const dur = f.to - from;
      out.push({ src: from, dur, start, framing: f, first: i === 0 });
      start += dur;
      from = f.to;
    });
  }
  return out;
};

export const totalOf = (p: Placed[]) =>
  p[p.length - 1].start + p[p.length - 1].dur;

/** Map a source frame to the output timeline (for syncing overlays to speech). */
export const outFrame = (p: Placed[], src: number) => {
  for (const x of p)
    if (src >= x.src && src < x.src + x.dur) return x.start + (src - x.src);
  throw new Error(`source frame ${src} was cut out`);
};

const PieceView: React.FC<{ file: string; piece: Placed; punch: boolean }> = ({
  file,
  piece,
  punch,
}) => {
  const frame = useCurrentFrame();
  const f = piece.framing;
  const t = interpolate(frame, [0, piece.dur], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  let scale = interpolate(t, [0, 1], [f.zoom, f.zoomTo ?? f.zoom]);
  if (punch) {
    // soft settle on each cut instead of a hard jump
    const p = interpolate(frame, [0, 9], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    scale *= 1 + 0.035 * p;
  }
  const tx = interpolate(t, [0, 1], [-(f.pan ?? 0) / 2, (f.pan ?? 0) / 2]);
  const [fx, fy] = f.focus ?? [0.5, 0.5];
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translateX(${tx}px) scale(${scale})`,
        }}
      >
        <OffthreadVideo
          src={staticFile(file)}
          trimBefore={piece.src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.05) saturate(1.08) brightness(1.03)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EditedVideo: React.FC<{ file: string; pieces: Placed[] }> = ({
  file,
  pieces,
}) => (
  <>
    {pieces.map((p, i) => (
      <Sequence
        key={p.start}
        from={p.start}
        durationInFrames={p.dur}
        premountFor={30}
      >
        <PieceView file={file} piece={p} punch={i > 0} />
      </Sequence>
    ))}
  </>
);
