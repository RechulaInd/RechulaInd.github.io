import React from "react";
import {
  AbsoluteFill,
  Composition,
  OffthreadVideo,
  Sequence,
  staticFile,
} from "remotion";
import { EndCard } from "./Musculosas";

// IMG_2709 kept as is (already edited), plus the Re Chula closing card.
const VIDEO_FRAMES = 302;
const END_CARD = 105;
const FADE = 8;

export const DiciembreComposition = () => (
  <Composition
    id="Diciembre"
    component={Diciembre}
    durationInFrames={VIDEO_FRAMES + END_CARD}
    fps={30}
    width={1080}
    height={1920}
  />
);

export const Diciembre: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Sequence durationInFrames={VIDEO_FRAMES}>
      <OffthreadVideo src={staticFile("diciembre.mp4")} />
    </Sequence>
    <Sequence from={VIDEO_FRAMES - FADE} durationInFrames={END_CARD + FADE}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
