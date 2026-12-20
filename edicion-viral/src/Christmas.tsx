import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Closing, SANS, SERIF, Tag } from "./Fiestas";

// The original "autumn therapy" text was removed with ffmpeg delogo when
// preparing public/christmas.mp4; this title sits on the same spot.
const VIDEO_FRAMES = 300;
const FADE = 8;
const CLOSING = 105;
const CENTER_Y = 956; // where the old text was

export const ChristmasComposition = () => (
  <Composition
    id="Christmas"
    component={Christmas}
    durationInFrames={VIDEO_FRAMES - FADE + CLOSING}
    fps={30}
    width={1080}
    height={1920}
  />
);

const sparkles: [number, number, number][] = [
  [-430, -95, 0],
  [410, -110, 9],
  [-360, 85, 17],
  [450, 70, 5],
  [-40, -150, 12],
  [150, 120, 21],
];

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const b = spring({ frame: frame - 10, fps, config: { damping: 18 } });
  const out = interpolate(
    frame,
    [VIDEO_FRAMES - FADE - 8, VIDEO_FRAMES - FADE],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const glow = 0.5 + 0.5 * Math.sin(frame / 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: CENTER_Y,
          transform: "translateY(-50%)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 30,
            letterSpacing: "0.42em",
            color: "white",
            textTransform: "uppercase",
            textShadow: "0 2px 10px rgba(0,0,0,0.5)",
            opacity: b,
            marginBottom: 6,
          }}
        >
          ✦ Tiempo de Navidad ✦
        </div>
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 124,
            lineHeight: 1.05,
            color: "white",
            letterSpacing: "0.01em",
            textShadow: `0 4px 18px rgba(0,0,0,0.45), 0 0 ${20 + glow * 24}px rgba(255,236,190,${0.35 + 0.3 * glow})`,
            opacity: a,
            transform: `translateY(${(1 - a) * 30}px)`,
            filter: `blur(${(1 - a) * 8}px)`,
          }}
        >
          Christmas time
        </div>
        {sparkles.map(([x, y, d], i) => {
          const tw = Math.max(0, Math.sin((frame - d) / 8));
          return (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                fontSize: 34 + (i % 2) * 16,
                color: "#FFF4D6",
                opacity: frame > d ? tw : 0,
                transform: `translate(-50%, -50%) scale(${0.6 + 0.6 * tw}) rotate(${frame * 2}deg)`,
                textShadow: "0 0 12px rgba(255,230,170,0.9)",
              }}
            >
              ✦
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Christmas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Sequence durationInFrames={VIDEO_FRAMES}>
      <OffthreadVideo src={staticFile("christmas.mp4")} />
    </Sequence>
    <Sequence durationInFrames={VIDEO_FRAMES - FADE}>
      <Title />
    </Sequence>
    <Sequence from={VIDEO_FRAMES - FADE}>
      <Closing solid extra={<Tag dark>Felices fiestas</Tag>} />
    </Sequence>
  </AbsoluteFill>
);
