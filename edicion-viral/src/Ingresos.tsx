import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EndCard } from "./Musculosas";

// IMG_2849: already has subtitles for the first 13 s. We add the missing
// ones (product names + prices, same look as "Musculosas"), a big
// "desde $6.000" price, camera moves and the closing card.
const anton = "Anton";
loadFont({ family: anton, url: staticFile("Anton.woff2"), weight: "400" });
const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';
const RED = "#C8102E";

const VIDEO_END = 1145;
const END_CARD = 120;
const FADE = 8;
const TOTAL = VIDEO_END + END_CARD;

type Move = "pushIn" | "pullOut" | "panLeft" | "panRight";
type Shot = {
  from: number;
  to: number;
  move: Move;
  zoom: number;
  zoomTo?: number;
  focus?: [number, number];
};

// First 13 s keep zoom low so the burned-in subtitles stay inside the frame.
const shots: Shot[] = [
  {
    from: 0,
    to: 90,
    move: "pushIn",
    zoom: 1.22,
    zoomTo: 1.36,
    focus: [0.5, 0.45],
  },
  { from: 90, to: 200, move: "pushIn", zoom: 1.04, zoomTo: 1.12 },
  { from: 200, to: 300, move: "pullOut", zoom: 1.16, zoomTo: 1.06 },
  { from: 300, to: 396, move: "pushIn", zoom: 1.04, zoomTo: 1.14 },
  // Products
  { from: 396, to: 490, move: "pushIn", zoom: 1.12, zoomTo: 1.22 },
  {
    from: 490,
    to: 569,
    move: "pushIn",
    zoom: 1.34,
    zoomTo: 1.44,
    focus: [0.5, 0.42],
  },
  { from: 569, to: 650, move: "panLeft", zoom: 1.2 },
  {
    from: 650,
    to: 721,
    move: "pushIn",
    zoom: 1.32,
    zoomTo: 1.42,
    focus: [0.5, 0.42],
  },
  { from: 721, to: 790, move: "pullOut", zoom: 1.34, zoomTo: 1.16 },
  {
    from: 790,
    to: 856,
    move: "pushIn",
    zoom: 1.3,
    zoomTo: 1.4,
    focus: [0.5, 0.42],
  },
  { from: 856, to: 975, move: "panRight", zoom: 1.2 },
  { from: 975, to: 1060, move: "pushIn", zoom: 1.12, zoomTo: 1.24 },
  {
    from: 1060,
    to: 1145,
    move: "pushIn",
    zoom: 1.32,
    zoomTo: 1.46,
    focus: [0.5, 0.42],
  },
];

type Product = {
  from: number;
  to: number;
  title: string;
  price?: string;
  detail?: string;
};

const products: Product[] = [
  {
    from: 396,
    to: 569,
    title: "Modelo Maki",
    price: "$13.999",
    detail: "Talle XL",
  },
  { from: 569, to: 721, title: "Modelo Isa", price: "$9.999" },
  { from: 721, to: 856, title: "Modelo Victoria", price: "$10.999" },
  { from: 856, to: 975, title: "Modelo Greta", price: "$9.500" },
  {
    from: 975,
    to: 1145,
    title: "Nuevo modelo push-up",
    detail: "Hasta talle L ✨",
  },
];

export const IngresosComposition = () => (
  <Composition
    id="Ingresos"
    component={Ingresos}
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
  if (shot.move === "pushIn")
    scale = interpolate(
      t,
      [0, 1],
      [shot.zoom, shot.zoomTo ?? shot.zoom + 0.12],
    );
  if (shot.move === "pullOut")
    scale = interpolate(
      t,
      [0, 1],
      [shot.zoom, shot.zoomTo ?? shot.zoom - 0.12],
    );
  if (shot.move === "panLeft") tx = interpolate(t, [0, 1], [50, -50]);
  if (shot.move === "panRight") tx = interpolate(t, [0, 1], [-50, 50]);
  if (cut) {
    const p = interpolate(frame, [0, 7], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    scale *= 1 + 0.05 * p;
  }
  const [fx, fy] = shot.focus ?? [0.5, 0.5];
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translateX(${tx}px) scale(${scale})`,
        }}
      >
        <OffthreadVideo
          src={staticFile("ingresos.mp4")}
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

const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness: 200 },
  });
};

// Big red price tag, like the reference reel.
const PriceTag: React.FC<{ text: string; size?: number; delay?: number }> = ({
  text,
  size = 120,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const s = usePop(delay, 9);
  const pulse = 1 + 0.03 * Math.sin((frame - delay) / 4);
  return (
    <div
      style={{
        display: "inline-block",
        background: RED,
        color: "white",
        fontFamily: anton,
        fontSize: size,
        lineHeight: 1.1,
        padding: `${size * 0.06}px ${size * 0.28}px`,
        boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
        transform: `scale(${s * (s > 0.98 ? pulse : 1)}) rotate(${-3 + (1 - s) * -12}deg)`,
        textShadow: "0 3px 0 rgba(0,0,0,0.25)",
      }}
    >
      {text} <span style={{ fontFamily: EMOJI, fontSize: size * 0.7 }}>💸</span>
    </div>
  );
};

const Desde: React.FC = () => {
  const a = usePop(0);
  return (
    <AbsoluteFill style={{ top: 760, height: "auto", alignItems: "center" }}>
      <div
        style={{
          fontFamily: anton,
          fontSize: 92,
          color: "white",
          textTransform: "uppercase",
          transform: `scale(${a})`,
          ...outline,
        }}
      >
        Básicas desde
      </div>
      <div style={{ marginTop: 16 }}>
        <PriceTag text="$6.000" size={150} delay={6} />
      </div>
    </AbsoluteFill>
  );
};

const ProductText: React.FC<{ p: Product }> = ({ p }) => {
  const a = usePop(2);
  const b = usePop(9);
  return (
    <AbsoluteFill
      style={{
        top: 1180,
        height: "auto",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: anton,
          fontSize: 100,
          lineHeight: 1.05,
          color: "white",
          textTransform: "uppercase",
          transform: `scale(${a})`,
          ...outline,
        }}
      >
        {p.title}
      </div>
      {p.price ? (
        <div style={{ marginTop: 18 }}>
          <PriceTag text={p.price} delay={8} />
        </div>
      ) : null}
      {p.detail ? (
        <div
          style={{
            marginTop: 14,
            fontFamily: anton,
            fontSize: 84,
            color: "white",
            textTransform: "uppercase",
            transform: `scale(${b})`,
            ...outline,
          }}
        >
          {p.detail}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Ingresos: React.FC = () => (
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
    {/* "...que estamos armando desde los $6.000" */}
    <Sequence from={270} durationInFrames={396 - 270}>
      <Desde />
    </Sequence>
    {products.map((p) => (
      <Sequence key={p.from} from={p.from} durationInFrames={p.to - p.from}>
        <ProductText p={p} />
      </Sequence>
    ))}
    <Sequence from={VIDEO_END - FADE} durationInFrames={END_CARD + FADE}>
      <EndCard url="rechulaind.github.io" />
    </Sequence>
  </AbsoluteFill>
);
