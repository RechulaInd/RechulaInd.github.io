import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Clip, EditedVideo, place, totalOf } from "./Edit";
import { C, Closing, SERIF, Tag, usePop } from "./Fiestas";

// IMG_3025: each blouse starts wider and then glides in to a detail
// (bow, pleats, embroidery, lace, buttons). Source frames at 30 fps.
const clips: Clip[] = [
  {
    from: 0,
    framings: [
      { to: 31, zoom: 1.2, zoomTo: 1.3 },
      // polka-dot camis: wide, then the gold bow
      { to: 70, zoom: 1.2, zoomTo: 1.35, focus: [0.45, 0.42] },
      { to: 108, zoom: 1.75, zoomTo: 2.0, focus: [0.48, 0.3] },
      // beige: pleats
      { to: 133, zoom: 1.35, zoomTo: 1.65, focus: [0.55, 0.4] },
      // brown embroidered
      { to: 168, zoom: 1.45, zoomTo: 1.85, focus: [0.5, 0.4] },
      // white blouse: lace / texture
      { to: 202, zoom: 1.4, zoomTo: 1.75, focus: [0.51, 0.35] },
      // peplum: whole blouse, then buttons and sleeves
      { to: 225, zoom: 1.2, zoomTo: 1.3, focus: [0.42, 0.45] },
      { to: 251, zoom: 1.6, zoomTo: 1.8, focus: [0.36, 0.5] },
    ],
  },
];

export const pieces = place(clips);
const VIDEO = totalOf(pieces);
const FADE = 8;
const CLOSING = 105;

export const BlusasComposition = () => (
  <Composition
    id="Blusas"
    component={Blusas}
    durationInFrames={VIDEO - FADE + CLOSING}
    fps={30}
    width={1080}
    height={1920}
  />
);

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(4, 15);
  const b = usePop(12);
  const out = interpolate(frame, [VIDEO - FADE - 8, VIDEO - FADE], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{ top: 1420, height: "auto", alignItems: "center", opacity: out }}
    >
      <div
        style={{
          background: "rgba(255,251,246,0.95)",
          borderRadius: 44,
          padding: "30px 52px 36px",
          textAlign: "center",
          boxShadow: "0 18px 44px rgba(74,48,41,0.25)",
          transform: `translateY(${(1 - a) * 50}px) scale(${0.92 + 0.08 * a})`,
          opacity: a,
        }}
      >
        <Tag>Nuevo ingreso</Tag>
        <div
          style={{
            marginTop: 14,
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 76,
            lineHeight: 1.12,
            color: C.deep,
            opacity: b,
            transform: `translateY(${(1 - b) * 20}px)`,
          }}
        >
          Tus blusas <i style={{ color: C.gold }}>favoritas</i>
          <br />
          para este <i style={{ color: C.gold }}>verano</i>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Blusas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <EditedVideo file="blusas.mp4" pieces={pieces} />
    <Sequence durationInFrames={VIDEO - FADE}>
      <Title />
    </Sequence>
    <Sequence from={VIDEO - FADE}>
      <Closing solid extra={<Tag dark>Blusas de verano</Tag>} />
    </Sequence>
  </AbsoluteFill>
);
