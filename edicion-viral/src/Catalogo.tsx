import React from "react";
import {
  AbsoluteFill,
  Composition,
  OffthreadVideo,
  Sequence,
  staticFile,
} from "remotion";
import { EndCard } from "./Musculosas";

// Web catalog walkthrough kept as is, plus the closing card with the website.
const VIDEO_FRAMES = 947;
const END_CARD = 105;
const FADE = 8;

export const CatalogoComposition = () => (
  <Composition
    id="Catalogo"
    component={Catalogo}
    durationInFrames={VIDEO_FRAMES + END_CARD}
    fps={30}
    width={1080}
    height={1920}
  />
);

export const Catalogo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Sequence durationInFrames={VIDEO_FRAMES}>
      <OffthreadVideo src={staticFile("catalogo.mp4")} />
    </Sequence>
    <Sequence from={VIDEO_FRAMES - FADE} durationInFrames={END_CARD + FADE}>
      <EndCard url="rechulaind.github.io" />
    </Sequence>
  </AbsoluteFill>
);
