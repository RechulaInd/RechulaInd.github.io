import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { Clip, EditedVideo, place, totalOf } from "./Edit";
import {
  C,
  Caption,
  CaptionCard,
  Closing,
  EMOJI,
  SANS,
  SERIF,
  Tag,
  useOut,
  usePop,
} from "./Fiestas";

// IMG_7454. Source frames at 30 fps. Silences (first 4 s and the pauses
// between sentences) are cut out; framings keep her and the sign above the
// caption area (focus point low = subject higher in the frame).
const clips: Clip[] = [
  // "Llegó Diciembre" sign, as a 1 s opener
  { from: 75, framings: [{ to: 104, zoom: 1.08, zoomTo: 1.2 }] },
  // "Llegó diciembre, mes de todas las fiestas"
  {
    from: 117,
    framings: [
      { to: 160, zoom: 1.3, zoomTo: 1.4, focus: [0.5, 0.8] },
      { to: 201, zoom: 1.85, zoomTo: 1.95, focus: [0.5, 0.76] },
    ],
  },
  // 20% sign
  {
    from: 228,
    framings: [
      { to: 275, zoom: 1.85, zoomTo: 1.95, focus: [0.42, 0.82] },
      { to: 347, zoom: 1.35, zoomTo: 1.5, focus: [0.45, 0.86] },
    ],
  },
  // 25% sign
  {
    from: 393,
    framings: [
      { to: 440, zoom: 1.8, zoomTo: 1.9, focus: [0.41, 0.9] },
      { to: 501, zoom: 1.3, zoomTo: 1.42, focus: [0.44, 1] },
    ],
  },
  // "¿Te lo pensás perder? Te esperamos en..."
  {
    from: 537,
    framings: [
      { to: 600, zoom: 1.5, zoomTo: 1.6, focus: [0.48, 0.55] },
      { to: 670, zoom: 1.95, zoomTo: 2.05, focus: [0.48, 0.5] },
      { to: 730, zoom: 1.45, zoomTo: 1.55, focus: [0.48, 0.55], pan: 40 },
      { to: 783, zoom: 1.85, zoomTo: 2.0, focus: [0.48, 0.5] },
    ],
  },
];

const pieces = place(clips);
const VIDEO = totalOf(pieces);
const FADE = 8;
const CLOSING = 105;
const TOTAL = VIDEO + CLOSING;

const cap = (parts: Caption["parts"]): Caption => ({ start: 0, end: 0, parts });

export const DescuentosComposition = () => (
  <Composition
    id="Descuentos"
    component={Descuentos}
    durationInFrames={TOTAL - FADE}
    fps={30}
    width={1080}
    height={1920}
  />
);

// Discount card in the site's style: tag, big serif number, detail line.
const Discount: React.FC<{
  pct: string;
  tag: string;
  detail: React.ReactNode;
  dur: number;
}> = ({ pct, tag, detail, dur }) => {
  const a = usePop(0, 15);
  const b = usePop(7, 10);
  const c = usePop(14);
  const out = useOut(dur, 6);
  return (
    <AbsoluteFill
      style={{ top: 1290, height: "auto", alignItems: "center", opacity: out }}
    >
      <div
        style={{
          width: 880,
          background: "rgba(255,251,246,0.96)",
          borderRadius: 44,
          padding: "30px 40px 34px",
          textAlign: "center",
          boxShadow: "0 20px 46px rgba(74,48,41,0.3)",
          transform: `translateY(${(1 - a) * 50}px) scale(${0.92 + 0.08 * a})`,
          opacity: a,
        }}
      >
        <Tag>{tag}</Tag>
        <div
          style={{
            marginTop: 8,
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: 170,
            lineHeight: 1,
            color: C.deep,
            transform: `scale(${0.6 + 0.4 * b})`,
            opacity: b,
          }}
        >
          {pct}
          <i style={{ fontWeight: 500, fontSize: 96, color: C.gold }}> off</i>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 40,
            color: C.soft,
            opacity: c,
            transform: `translateY(${(1 - c) * 14}px)`,
          }}
        >
          {detail}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Address: React.FC<{ dur: number }> = ({ dur }) => {
  const a = usePop(0, 15);
  const b = usePop(30);
  const out = useOut(dur, 6);
  return (
    <AbsoluteFill
      style={{ top: 1250, height: "auto", alignItems: "center", opacity: out }}
    >
      <div
        style={{
          width: 900,
          background: C.deep,
          color: C.bg,
          borderRadius: 44,
          padding: "34px 40px 38px",
          textAlign: "center",
          boxShadow: "0 22px 50px rgba(36,33,31,0.4)",
          transform: `translateY(${(1 - a) * 50}px) scale(${0.92 + 0.08 * a})`,
          opacity: a,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: C.rose,
          }}
        >
          <span style={{ fontFamily: EMOJI }}>📍</span> Te esperamos en
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 80,
            lineHeight: 1.1,
          }}
        >
          Camino de Sirga <i style={{ color: C.rose }}>1452</i>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 40,
            opacity: b,
            transform: `translateY(${(1 - b) * 14}px)`,
          }}
        >
          Local 9 · Galería Quara ·{" "}
          <span style={{ color: C.rose }}>Yerba Buena</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const At: React.FC<{
  from: number;
  to: number;
  children: (dur: number) => React.ReactNode;
}> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={to - from}>
    {children(to - from)}
  </Sequence>
);

export const Descuentos: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <EditedVideo file="descuentos.mp4" pieces={pieces} />
    <At from={32} to={68}>
      {(d) => (
        <CaptionCard
          c={cap([{ t: "Llegó" }, { t: "diciembre,", em: true }])}
          dur={d}
        />
      )}
    </At>
    <At from={68} to={113}>
      {(d) => (
        <CaptionCard
          c={cap([{ t: "mes de" }, { t: "todas las fiestas", em: true }])}
          dur={d}
        />
      )}
    </At>
    <At from={117} to={232}>
      {(d) => (
        <Discount
          pct="20%"
          tag="Especial fiestas"
          detail="en efectivo o transferencia"
          dur={d}
        />
      )}
    </At>
    <At from={236} to={340}>
      {(d) => (
        <Discount
          pct="25%"
          tag="Especial fiestas"
          detail="en compras superiores a $100.000"
          dur={d}
        />
      )}
    </At>
    <At from={343} to={390}>
      {(d) => (
        <CaptionCard
          c={cap([{ t: "¿Te lo pensás" }, { t: "perder?", em: true }])}
          dur={d}
        />
      )}
    </At>
    <At from={390} to={520}>
      {(d) => <Address dur={d} />}
    </At>
    <At from={520} to={VIDEO}>
      {(d) => (
        <CaptionCard
          c={cap([{ t: "Válido" }, { t: "todo diciembre", em: true }])}
          dur={d}
        />
      )}
    </At>
    <Sequence from={VIDEO - FADE}>
      <Closing solid extra={<Tag dark>Válido todo diciembre</Tag>} />
    </Sequence>
  </AbsoluteFill>
);
