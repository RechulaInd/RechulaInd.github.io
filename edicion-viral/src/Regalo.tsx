import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { Clip, EditedVideo, place, totalOf } from "./Edit";
import { Caption, CaptionCard, Closing, Tag } from "./Fiestas";

// IMG_7455: one handheld shot of the gift cards, cut into several framings.
const clips: Clip[] = [
  {
    from: 0,
    framings: [
      { to: 45, zoom: 1.1, zoomTo: 1.2, focus: [0.5, 0.45] },
      { to: 95, zoom: 1.6, zoomTo: 1.72, focus: [0.4, 0.3] },
      { to: 150, zoom: 1.25, zoomTo: 1.3, pan: -80 },
      { to: 205, zoom: 1.65, zoomTo: 1.78, focus: [0.4, 0.57] },
      { to: 268, zoom: 1.55, zoomTo: 1.2, focus: [0.35, 0.55] },
    ],
  },
];

const pieces = place(clips);
const VIDEO = totalOf(pieces);
const FADE = 8;
const CLOSING = 105;

const captions: [number, number, Caption["parts"]][] = [
  [8, 45, [{ t: "¿Buscaste el regalo" }]],
  [45, 90, [{ t: "para tu" }, { t: "persona favorita?", em: true }]],
  [90, 135, [{ t: "Aquí en Re Chula podés encontrar" }]],
  [135, 165, [{ t: "muchísimas opciones", em: true }]],
  [
    165,
    215,
    [{ t: "y ya tenés tu" }, { t: "tarjeta personalizada", em: true }],
  ],
  [215, 260, [{ t: "para poner en tu" }, { t: "bolsita", em: true }]],
];

export const RegaloComposition = () => (
  <Composition
    id="Regalo"
    component={Regalo}
    durationInFrames={VIDEO - FADE + CLOSING}
    fps={30}
    width={1080}
    height={1920}
  />
);

export const Regalo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <EditedVideo file="regalo.mp4" pieces={pieces} />
    {captions.map(([from, to, parts]) => (
      <Sequence key={from} from={from} durationInFrames={to - from}>
        <CaptionCard c={{ start: 0, end: 0, parts }} dur={to - from} />
      </Sequence>
    ))}
    <Sequence from={VIDEO - FADE}>
      <Closing solid extra={<Tag dark>Felices fiestas</Tag>} />
    </Sequence>
  </AbsoluteFill>
);
