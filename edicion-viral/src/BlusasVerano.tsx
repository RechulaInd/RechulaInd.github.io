import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { pieces } from "./Blusas";
import { EditedVideo, totalOf } from "./Edit";
import { Closing, EMOJI, Tag } from "./Fiestas";

// Same edit as "Blusas" (detail zooms), with a summery title.
const SCRIPT = "Pacifico";
const ROUND = "Poppins";
loadFont({ family: SCRIPT, url: staticFile("Pacifico.woff2"), weight: "400" });
loadFont({ family: ROUND, url: staticFile("Poppins700.woff2"), weight: "700" });

const SUN = "linear-gradient(180deg, #FFE27A 0%, #FFB547 45%, #FF7A59 100%)";
const VIDEO = totalOf(pieces);
const FADE = 8;
const CLOSING = 105;

export const BlusasVeranoComposition = () => (
  <Composition
    id="BlusasVerano"
    component={BlusasVerano}
    durationInFrames={VIDEO - FADE + CLOSING}
    fps={30}
    width={1080}
    height={1920}
  />
);

const useBounce = (delay: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 8, stiffness: 160 },
  });
};

const Plain: React.FC<{ children: React.ReactNode; delay: number }> = ({
  children,
  delay,
}) => {
  const s = useBounce(delay);
  return (
    <div
      style={{
        fontFamily: ROUND,
        fontWeight: 700,
        fontSize: 64,
        letterSpacing: "0.04em",
        color: "white",
        textTransform: "uppercase",
        textShadow: "0 4px 14px rgba(0,0,0,0.45), 0 0 2px rgba(0,0,0,0.4)",
        opacity: Math.min(1, s * 1.5),
        transform: `translateY(${(1 - s) * 40}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Script: React.FC<{
  children: React.ReactNode;
  delay: number;
  size: number;
  tilt: number;
}> = ({ children, delay, size, tilt }) => {
  const frame = useCurrentFrame();
  const s = useBounce(delay);
  const wave = Math.sin((frame - delay) / 9) * 1.5;
  return (
    <div
      style={{
        position: "relative",
        fontFamily: SCRIPT,
        fontSize: size,
        lineHeight: 1.15,
        transform: `scale(${s}) rotate(${tilt + wave * (s > 0.95 ? 1 : 0)}deg)`,
        opacity: Math.min(1, s * 1.5),
        padding: "0 20px",
      }}
    >
      {/* white outline + shadow underneath, sunny gradient on top */}
      <span
        style={{
          position: "absolute",
          inset: 0,
          padding: "0 20px",
          color: "white",
          WebkitTextStroke: `${size / 9}px white`,
          textShadow: "0 10px 26px rgba(0,0,0,0.35)",
        }}
      >
        {children}
      </span>
      <span
        style={{
          position: "relative",
          background: SUN,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {children}
      </span>
    </div>
  );
};

const Sun: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const s = useBounce(delay);
  return (
    <span
      style={{
        position: "absolute",
        right: -40,
        top: -30,
        fontFamily: EMOJI,
        fontSize: 110,
        transform: `scale(${s}) rotate(${frame * 2}deg)`,
      }}
    >
      ☀️
    </span>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [VIDEO - FADE - 8, VIDEO - FADE], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* soft shade so the white letters read on light fabrics */}
      <AbsoluteFill
        style={{
          top: 1000,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(40,20,10,0.38) 45%, rgba(40,20,10,0.5) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          top: 1130,
          height: "auto",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Plain delay={2}>Las blusas que</Plain>
        <Script delay={8} size={128} tilt={-4}>
          necesitás
        </Script>
        <Plain delay={16}>para este</Plain>
        <div style={{ position: "relative" }}>
          <Script delay={22} size={190} tilt={-3}>
            verano
          </Script>
          <Sun delay={30} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const BlusasVerano: React.FC = () => (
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
