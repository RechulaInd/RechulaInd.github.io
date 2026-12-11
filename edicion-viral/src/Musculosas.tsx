import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const anton = "Anton";
loadFont({ family: anton, url: staticFile("Anton.woff2"), weight: "400" });

const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';

type Move = "pushIn" | "pullOut" | "panLeft" | "panRight";

type Shot = {
  from: number; // source frame (30 fps)
  to: number;
  move: Move;
  zoom: number;
  zoomTo?: number;
  focus?: [number, number];
};

type Product = {
  from: number; // source frame where the product starts
  to: number;
  title: string;
  detail: string;
  emoji: string;
};

// Cuts of the original clip (scene detection) — one product per cut.
const products: Product[] = [
  { from: 0, to: 125, title: "Modelo Greta", detail: "$9.500", emoji: "💸" },
  {
    from: 125,
    to: 231,
    title: "Modelo Victoria",
    detail: "$10.999",
    emoji: "💸",
  },
  {
    from: 231,
    to: 341,
    title: "Nuevo modelo push-up",
    detail: "Hasta talle L",
    emoji: "✨",
  },
  {
    from: 341,
    to: 535,
    title: "Modelo Maki",
    detail: "$13.999 · Talle XL",
    emoji: "💸",
  },
  { from: 535, to: 693, title: "Modelo Isa", detail: "$9.999", emoji: "💸" },
  {
    from: 693,
    to: 836,
    title: "Modelo push-up",
    detail: "$10.999",
    emoji: "💸",
  },
];

// Camera moves. Long shots are split into two framings (jump zoom).
const shots: Shot[] = [
  { from: 0, to: 62, move: "pushIn", zoom: 1.12, zoomTo: 1.24 },
  {
    from: 62,
    to: 125,
    move: "pushIn",
    zoom: 1.32,
    zoomTo: 1.4,
    focus: [0.45, 0.45],
  },
  { from: 125, to: 231, move: "panLeft", zoom: 1.2 },
  { from: 231, to: 285, move: "pullOut", zoom: 1.4, zoomTo: 1.18 },
  {
    from: 285,
    to: 341,
    move: "pushIn",
    zoom: 1.3,
    zoomTo: 1.4,
    focus: [0.5, 0.4],
  },
  { from: 341, to: 440, move: "pushIn", zoom: 1.12, zoomTo: 1.22 },
  { from: 440, to: 535, move: "panRight", zoom: 1.35, focus: [0.5, 0.42] },
  { from: 535, to: 615, move: "pushIn", zoom: 1.14, zoomTo: 1.26 },
  {
    from: 615,
    to: 693,
    move: "pushIn",
    zoom: 1.38,
    zoomTo: 1.48,
    focus: [0.5, 0.4],
  },
  { from: 693, to: 765, move: "panLeft", zoom: 1.2 },
  {
    from: 765,
    to: 836,
    move: "pushIn",
    zoom: 1.3,
    zoomTo: 1.45,
    focus: [0.5, 0.42],
  },
];

const VIDEO_END = 836;
const END_CARD = 105; // 3.5 s
const FADE = 8;
const TOTAL = VIDEO_END + END_CARD;

export const MusculosasComposition = () => (
  <Composition
    id="Musculosas"
    component={Musculosas}
    durationInFrames={TOTAL}
    fps={30}
    width={1080}
    height={1920}
  />
);

const ShotView: React.FC<{ shot: Shot; cut: boolean }> = ({ shot, cut }) => {
  const frame = useCurrentFrame();
  const dur = shot.to - shot.from;
  const t = interpolate(frame, [0, dur], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  let scale = shot.zoom;
  let tx = 0;
  switch (shot.move) {
    case "pushIn":
      scale = interpolate(
        t,
        [0, 1],
        [shot.zoom, shot.zoomTo ?? shot.zoom + 0.12],
      );
      break;
    case "pullOut":
      scale = interpolate(
        t,
        [0, 1],
        [shot.zoom, shot.zoomTo ?? shot.zoom - 0.12],
      );
      break;
    case "panLeft":
      tx = interpolate(t, [0, 1], [50, -50]);
      break;
    case "panRight":
      tx = interpolate(t, [0, 1], [-50, 50]);
      break;
  }
  if (cut) {
    // small zoom punch on every cut
    const p = interpolate(frame, [0, 7], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    scale *= 1 + 0.06 * p;
  }
  const [fx, fy] = shot.focus ?? [0.5, 0.48];
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translateX(${tx}px) scale(${scale})`,
        }}
      >
        <OffthreadVideo
          src={staticFile("musculosas.mp4")}
          trimBefore={shot.from}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.05) saturate(1.1) brightness(1.03)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const outline: React.CSSProperties = {
  WebkitTextStroke: "10px black",
  paintOrder: "stroke fill",
  textShadow: "0 6px 18px rgba(0,0,0,0.5)",
};

const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 200 },
  });
};

// Opening header, like the reference: location + category strip.
const Header: React.FC = () => {
  const a = usePop(0);
  const b = usePop(8);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 560, height: "auto" }}>
      <div
        style={{
          fontFamily: anton,
          fontSize: 82,
          lineHeight: 1.05,
          color: "white",
          textAlign: "center",
          textTransform: "uppercase",
          transform: `scale(${a})`,
          ...outline,
        }}
      >
        <span style={{ fontFamily: EMOJI, WebkitTextStroke: 0 }}>📍</span>San
        Miguel de Tucumán
        <br />
        Yerba Buena
      </div>
      <div
        style={{
          marginTop: 24,
          fontFamily: "Helvetica, Arial, sans-serif",
          fontSize: 54,
          color: "white",
          background: "rgba(70, 120, 220, 0.85)",
          padding: "6px 22px",
          transform: `scaleX(${b})`,
        }}
      >
        Musculosas y remeras en tendencia
      </div>
    </AbsoluteFill>
  );
};

const ProductText: React.FC<{ p: Product }> = ({ p }) => {
  const a = usePop(2);
  const b = usePop(9);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1240, height: "auto" }}>
      <div
        style={{
          fontFamily: anton,
          fontSize: 96,
          lineHeight: 1.05,
          color: "white",
          textTransform: "uppercase",
          textAlign: "center",
          transform: `scale(${a})`,
          ...outline,
        }}
      >
        {p.title}
      </div>
      <div
        style={{
          fontFamily: anton,
          fontSize: 104,
          lineHeight: 1.1,
          color: "white",
          textTransform: "uppercase",
          transform: `scale(${b})`,
          ...outline,
        }}
      >
        {p.detail}{" "}
        <span style={{ fontFamily: EMOJI, WebkitTextStroke: 0, fontSize: 80 }}>
          {p.emoji}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// Closing card: logo + store address.
export const EndCard: React.FC<{ url?: string }> = ({ url }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, FADE], [0, 1], {
    extrapolateRight: "clamp",
  });
  const logo = usePop(FADE - 2);
  const l1 = usePop(FADE + 8);
  const l2 = usePop(FADE + 13);
  const l3 = usePop(FADE + 18);
  const l4 = usePop(FADE + 26);
  const line = (s: number): React.CSSProperties => ({
    opacity: s,
    transform: `translateY(${(1 - s) * 30}px)`,
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F1EA",
        opacity: fade,
        alignItems: "center",
        justifyContent: "center",
        color: "#1E1A17",
        textAlign: "center",
      }}
    >
      <Img
        src={staticFile("logo-rechula.png")}
        style={{
          width: 560,
          height: 560,
          transform: `scale(${0.85 + 0.15 * logo})`,
          opacity: logo,
        }}
      />
      <div
        style={{
          ...line(l1),
          marginTop: 90,
          fontFamily: anton,
          fontSize: 64,
          letterSpacing: 6,
          textTransform: "uppercase",
        }}
      >
        Te esperamos en
      </div>
      <div
        style={{
          ...line(l2),
          marginTop: 18,
          fontFamily: anton,
          fontSize: 96,
          lineHeight: 1.05,
          textTransform: "uppercase",
        }}
      >
        <span style={{ fontFamily: EMOJI }}>📍</span>Camino de Sirga 1452
      </div>
      <div
        style={{
          ...line(l3),
          marginTop: 22,
          fontFamily: "Helvetica, Arial, sans-serif",
          fontSize: 54,
          lineHeight: 1.35,
        }}
      >
        Local 9 · Galería Quara
        <br />
        Yerba Buena
      </div>
      {url ? (
        <div
          style={{
            ...line(l4),
            marginTop: 56,
            fontFamily: "Helvetica, Arial, sans-serif",
            fontWeight: 700,
            fontSize: 52,
            color: "#F6F1EA",
            background: "#1E1A17",
            padding: "16px 40px",
            borderRadius: 999,
          }}
        >
          🛍️ {url}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Musculosas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {shots.map((s, i) => (
      <Sequence
        key={s.from}
        from={s.from}
        durationInFrames={s.to - s.from}
        premountFor={30}
      >
        <ShotView shot={s} cut={i > 0} />
      </Sequence>
    ))}
    <Sequence durationInFrames={products[0].to}>
      <Header />
    </Sequence>
    {products.map((p) => (
      <Sequence key={p.from} from={p.from} durationInFrames={p.to - p.from}>
        <ProductText p={p} />
      </Sequence>
    ))}
    <Sequence from={VIDEO_END - FADE} durationInFrames={END_CARD + FADE}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
