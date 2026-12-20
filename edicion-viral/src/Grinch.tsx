import { loadFont } from "@remotion/fonts";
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
import { Closing, EMOJI, Tag } from "./Fiestas";

const XMAS = "Mountains of Christmas";
const ROUND = "Poppins";
loadFont({
  family: XMAS,
  url: staticFile("MountainsXmas.woff2"),
  weight: "700",
});
loadFont({ family: ROUND, url: staticFile("Poppins700.woff2"), weight: "700" });

const RED = "#D7263D";
const VIDEO_FRAMES = 1059;
const FADE = 8;
const CLOSING = 105;

export const GrinchComposition = () => (
  <Composition
    id="Grinch"
    component={Grinch}
    durationInFrames={VIDEO_FRAMES - FADE + CLOSING}
    fps={30}
    width={1080}
    height={1920}
  />
);

const useBounce = (delay: number, damping = 9) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness: 170 },
  });
};

const line: React.CSSProperties = {
  fontFamily: ROUND,
  fontWeight: 700,
  fontSize: 46,
  lineHeight: 1.2,
  color: "white",
  textShadow: "0 3px 10px rgba(0,0,0,0.55)",
};

const Plain: React.FC<{ children: React.ReactNode; delay: number }> = ({
  children,
  delay,
}) => {
  const s = useBounce(delay, 14);
  return (
    <div
      style={{
        ...line,
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${(1 - s) * 24}px)`,
      }}
    >
      {children}
    </div>
  );
};

// "GRINCH": festive green letters, white outline, red shadow, each letter bobbing.
const GrinchWord: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const s = useBounce(delay, 7);
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        margin: "2px 0 6px",
        transform: `scale(${s}) rotate(${(1 - s) * -10}deg)`,
      }}
    >
      {"GRINCH".split("").map((ch, i) => {
        const bob = Math.sin((frame - delay) / 7 + i * 0.9) * 6;
        const tilt = Math.sin((frame - delay) / 11 + i) * 4;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: XMAS,
              fontWeight: 700,
              fontSize: 132,
              lineHeight: 1,
              color: i % 2 ? "#3FBF4A" : "#2E9E3A",
              WebkitTextStroke: "9px white",
              paintOrder: "stroke fill",
              textShadow: `5px 7px 0 ${RED}, 0 12px 26px rgba(0,0,0,0.45)`,
              transform: `translateY(${bob}px) rotate(${tilt}deg)`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

const Snow: React.FC = () => {
  const frame = useCurrentFrame();
  const flakes = Array.from({ length: 14 }, (_, i) => i);
  return (
    <>
      {flakes.map((i) => {
        const x = (i * 71) % 100;
        const speed = 0.8 + ((i * 37) % 10) / 10;
        const y = ((frame * speed + i * 53) % 260) - 30;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: y,
              fontSize: 18 + (i % 3) * 6,
              color: "white",
              opacity: 0.85,
              transform: `translateX(${Math.sin((frame + i * 20) / 15) * 8}px)`,
            }}
          >
            ❄
          </span>
        );
      })}
    </>
  );
};

const Pov: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useBounce(0, 14);
  const tag = useBounce(4);
  const out = interpolate(
    frame,
    [VIDEO_FRAMES - FADE - 8, VIDEO_FRAMES - FADE],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", opacity: out }}
    >
      <div
        style={{
          position: "relative",
          width: 600,
          padding: "34px 30px 38px",
          borderRadius: 48,
          textAlign: "center",
          background: "rgba(16,40,24,0.42)",
          backdropFilter: "blur(6px)",
          border: "3px solid rgba(255,255,255,0.35)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          overflow: "hidden",
          opacity: a,
          transform: `scale(${0.85 + 0.15 * a})`,
        }}
      >
        <Snow />
        <div
          style={{
            display: "inline-block",
            fontFamily: ROUND,
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: "0.1em",
            color: "white",
            background: RED,
            padding: "6px 22px",
            borderRadius: 999,
            transform: `scale(${tag}) rotate(-4deg)`,
          }}
        >
          POV:
        </div>
        <Plain delay={8}>sos el</Plain>
        <GrinchWord delay={14} />
        <Plain delay={24}>de las fiestas</Plain>
        <Plain delay={40}>
          pero ves este perchero <span style={{ fontFamily: EMOJI }}>👀</span>
        </Plain>
      </div>
    </AbsoluteFill>
  );
};

export const Grinch: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Sequence durationInFrames={VIDEO_FRAMES}>
      <OffthreadVideo src={staticFile("grinch.mp4")} />
    </Sequence>
    <Sequence durationInFrames={VIDEO_FRAMES - FADE}>
      <Pov />
    </Sequence>
    <Sequence from={VIDEO_FRAMES - FADE}>
      <Closing solid extra={<Tag dark>Felices fiestas</Tag>} />
    </Sequence>
  </AbsoluteFill>
);
