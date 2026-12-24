import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Closing, Tag } from "./Fiestas";

// Montage of real footage + real photos of the store on busy days,
// cut fast so the store reads as full. Only real customers appear.
type Shot = {
  dur: number;
  video?: string; // clip in public/
  from?: number; // source frame for video shots
  img?: string; // photo in public/
  zoom: number;
  zoomTo: number;
  focus?: [number, number];
  pan?: number; // px of horizontal drift (+ = image moves right)
};

const shots: Shot[] = [
  { video: "lleno1.mp4", from: 0, dur: 42, zoom: 1.0, zoomTo: 1.12, focus: [0.4, 0.5] },
  { img: "lleno-foto3.jpg", dur: 40, zoom: 1.0, zoomTo: 1.06, focus: [0.5, 0.5], pan: -900 },
  { video: "lleno2.mp4", from: 0, dur: 36, zoom: 1.08, zoomTo: 1.0, focus: [0.5, 0.45] },
  { img: "lleno-foto2.jpg", dur: 40, zoom: 1.18, zoomTo: 1.0, focus: [0.45, 0.45] },
  { video: "lleno1.mp4", from: 66, dur: 45, zoom: 1.05, zoomTo: 1.15, focus: [0.5, 0.4] },
  { img: "lleno-foto4.jpg", dur: 38, zoom: 1.0, zoomTo: 1.12, focus: [0.65, 0.55] },
  { video: "lleno2.mp4", from: 54, dur: 46, zoom: 1.0, zoomTo: 1.1, focus: [0.5, 0.5], pan: 60 },
  { img: "lleno-foto1.jpg", dur: 38, zoom: 1.12, zoomTo: 1.0, focus: [0.6, 0.4] },
  { video: "lleno1.mp4", from: 150, dur: 78, zoom: 1.0, zoomTo: 1.1, focus: [0.5, 0.5] },
];

const starts = shots.reduce<number[]>(
  (acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + shots[i - 1].dur],
  [],
);
const MONTAGE = starts[starts.length - 1] + shots[shots.length - 1].dur;
const FADE = 8;
const CLOSING = 105;
const TOTAL = MONTAGE - FADE + CLOSING;

export const LlenoComposition = () => (
  <Composition
    id="Lleno"
    component={Lleno}
    durationInFrames={TOTAL}
    fps={30}
    width={1080}
    height={1920}
  />
);

const ShotView: React.FC<{ s: Shot; first: boolean }> = ({ s, first }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, s.dur], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  let scale = interpolate(t, [0, 1], [s.zoom, s.zoomTo]);
  if (!first) {
    const p = interpolate(frame, [0, 8], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    scale *= 1 + 0.05 * p;
  }
  const tx = interpolate(t, [0, 1], [-(s.pan ?? 0) / 2, (s.pan ?? 0) / 2]);
  const [fx, fy] = s.focus ?? [0.5, 0.5];
  const flash = first
    ? 0
    : interpolate(frame, [0, 4], [0.55, 0], { extrapolateRight: "clamp" });
  const look: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    filter: "contrast(1.06) saturate(1.1) brightness(1.03)",
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translateX(${tx}px) scale(${scale})`,
        }}
      >
        {s.video ? (
          <OffthreadVideo
            src={staticFile(s.video)}
            trimBefore={s.from}
            muted
            style={look}
          />
        ) : (
          <Img
            src={staticFile(s.img!)}
            style={{
              ...look,
              // landscape photo: show it wide so the pan can travel across it
              ...(s.pan && Math.abs(s.pan) > 300
                ? {
                    position: "absolute",
                    width: "auto",
                    maxWidth: "none",
                    left: "50%",
                    transform: "translateX(-50%)",
                  }
                : {}),
            }}
          />
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};

// Store ambience as one continuous bed under the fast cuts.
const Bed: React.FC = () => {
  const frame = useCurrentFrame();
  const vol = interpolate(frame, [TOTAL - 40, TOTAL - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Sequence durationInFrames={228}>
        <Audio src={staticFile("lleno1.mp4")} volume={vol} />
      </Sequence>
      <Sequence from={228} durationInFrames={102}>
        <Audio src={staticFile("lleno2.mp4")} volume={Math.min(1, 3 * vol)} />
      </Sequence>
      <Sequence from={330}>
        <Audio src={staticFile("lleno1.mp4")} volume={vol} />
      </Sequence>
    </>
  );
};

export const Lleno: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={s.dur} premountFor={30}>
        <ShotView s={s} first={i === 0} />
      </Sequence>
    ))}
    <Sequence from={MONTAGE - FADE}>
      <Closing solid extra={<Tag dark>Felices fiestas</Tag>} />
    </Sequence>
    <Bed />
  </AbsoluteFill>
);
