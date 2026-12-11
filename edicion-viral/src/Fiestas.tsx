import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Same type and colours as the website (index.html :root).
export const SERIF = "Playfair Display";
export const SANS = "Montserrat";
loadFont({
  family: SERIF,
  url: staticFile("Playfair.woff2"),
  weight: "400 900",
});
loadFont({
  family: SERIF,
  url: staticFile("PlayfairItalic.woff2"),
  weight: "400 900",
  style: "italic",
});
loadFont({
  family: SANS,
  url: staticFile("Montserrat.woff2"),
  weight: "100 900",
});
export const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';

export const C = {
  bg: "#F7F1E9",
  card: "#FFFBF6",
  ink: "#24211F",
  deep: "#4A3029",
  gold: "#B58A52",
  rose: "#DDB4AC",
  blush: "#F3E3DE",
  soft: "#7b6760",
};

export const FPS = 30;
const VIDEO_FRAMES = 744;
const URL = "rechulaind.github.io";
export const s2f = (s: number) => Math.round(s * FPS);

export type Part = { t: string; em?: boolean };
export type Caption = { start: number; end: number; parts: Part[] };

// Transcript, split into short phrases. `em` = gold italic, like the site's hero.
const captions: Caption[] = [
  {
    start: 1.0,
    end: 2.0,
    parts: [{ t: "Llegó" }, { t: "lo nuevo", em: true }],
  },
  {
    start: 2.0,
    end: 3.0,
    parts: [{ t: "se vienen" }, { t: "las fiestas", em: true }],
  },
  {
    start: 3.0,
    end: 4.0,
    parts: [{ t: "y no tenés tiempo de recorrer locales" }],
  },
  {
    start: 4.0,
    end: 6.0,
    parts: [{ t: "te mostramos" }, { t: "muchas opciones", em: true }],
  },
  {
    start: 6.0,
    end: 8.0,
    parts: [{ t: "Elegís tranquila" }, { t: "desde el celular", em: true }],
  },
  {
    start: 8.0,
    end: 9.6,
    parts: [{ t: "y venís directo" }, { t: "a probártelo", em: true }],
  },
  {
    start: 9.6,
    end: 11.0,
    parts: [{ t: "o" }, { t: "podemos enviarte", em: true }],
  },
  {
    start: 11.0,
    end: 13.0,
    parts: [{ t: "Mirá todo" }, { t: "en la web", em: true }],
  },
  {
    start: 13.0,
    end: 15.0,
    parts: [{ t: "o vení directamente" }, { t: "al local", em: true }],
  },
];

const ADDRESS_START = 15.0;
const ADDRESS_LINE2 = 17.0;
const ADDRESS_END = 19.3;
const WEB_START = 11.0;
const WEB_END = 15.0;
const END_START = 19.3;

export const FiestasComposition = () => (
  <Composition
    id="Fiestas"
    component={Fiestas}
    durationInFrames={VIDEO_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

export const usePop = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness: 170 },
  });
};

export const useOut = (dur: number, len = 6) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [dur - len, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const CaptionCard: React.FC<{ c: Caption; dur: number }> = ({
  c,
  dur,
}) => {
  const frame = useCurrentFrame();
  const card = usePop(0, 16);
  const out = useOut(dur, 5);
  const words = c.parts.flatMap((p) =>
    p.t.split(" ").map((w) => ({ w, em: p.em })),
  );
  const step = Math.min(5, (dur * 0.55) / words.length);
  return (
    <AbsoluteFill style={{ top: 1250, height: "auto", alignItems: "center" }}>
      <div
        style={{
          maxWidth: 940,
          background: "rgba(255,251,246,0.95)",
          borderRadius: 40,
          padding: "26px 44px 30px",
          boxShadow: "0 18px 40px rgba(74,48,41,0.28)",
          textAlign: "center",
          fontFamily: SERIF,
          fontWeight: 500,
          fontSize: 70,
          lineHeight: 1.15,
          color: C.deep,
          opacity: out,
          transform: `translateY(${(1 - card) * 40}px) scale(${0.9 + 0.1 * card})`,
        }}
      >
        {words.map((x, i) => {
          const a = interpolate(frame, [i * step, i * step + 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.26em",
                opacity: a,
                transform: `translateY(${(1 - a) * 16}px)`,
                fontStyle: x.em ? "italic" : "normal",
                color: x.em ? C.gold : C.deep,
              }}
            >
              {x.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Tag: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({
  children,
  dark,
}) => (
  <div
    style={{
      display: "inline-block",
      background: dark ? C.deep : C.blush,
      color: dark ? C.bg : C.deep,
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: 30,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      padding: "12px 24px",
      borderRadius: 999,
    }}
  >
    {children}
  </div>
);

export const UrlPill: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 16,
      background: C.deep,
      color: C.bg,
      fontFamily: SANS,
      fontWeight: 500,
      fontSize: size,
      letterSpacing: "0.02em",
      padding: `${size * 0.42}px ${size * 0.8}px`,
      borderRadius: 999,
      boxShadow: "0 10px 26px rgba(74,48,41,0.3)",
    }}
  >
    <span style={{ fontFamily: EMOJI, fontSize: size * 0.9 }}>🛍️</span>
    <span>
      rechula<b style={{ color: C.rose, fontWeight: 600 }}>ind</b>.github.io
    </span>
  </div>
);

// "Mirá todo en la web": a mini version of the site's header + hero.
const WebCard: React.FC<{ dur: number }> = ({ dur }) => {
  const a = usePop(0, 15);
  const b = usePop(8);
  const out = useOut(dur, 8);
  return (
    <AbsoluteFill
      style={{ top: 330, height: "auto", alignItems: "center", opacity: out }}
    >
      <div
        style={{
          width: 860,
          background: C.card,
          borderRadius: 44,
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(36,33,31,0.35)",
          transform: `translateY(${(1 - a) * -60}px) scale(${0.92 + 0.08 * a})`,
          opacity: a,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: C.bg,
            borderBottom: "2px solid #E6D8C8",
            padding: "20px 30px",
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 32,
            color: C.soft,
          }}
        >
          <span style={{ fontFamily: EMOJI, fontSize: 26 }}>🔒</span>
          {URL}
        </div>
        <div style={{ padding: "40px 44px 46px", textAlign: "center" }}>
          <Tag>Catálogo online</Tag>
          <div
            style={{
              marginTop: 26,
              fontFamily: SERIF,
              fontWeight: 500,
              fontSize: 72,
              lineHeight: 1.12,
              color: C.deep,
              opacity: b,
              transform: `translateY(${(1 - b) * 20}px)`,
            }}
          >
            Prendas que te hacen sentir{" "}
            <i style={{ color: C.gold }}>re linda</i>
          </div>
          <div
            style={{
              marginTop: 20,
              fontFamily: SANS,
              fontSize: 32,
              color: C.soft,
              opacity: b,
            }}
          >
            Precios, talles y pedido por WhatsApp
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const AddressCard: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const a = usePop(0, 15);
  const line2 = usePop(s2f(ADDRESS_LINE2 - ADDRESS_START));
  const out = useOut(dur, 6);
  const pin = Math.sin(frame / 5) * 6;
  return (
    <AbsoluteFill
      style={{ top: 1160, height: "auto", alignItems: "center", opacity: out }}
    >
      <div
        style={{
          width: 920,
          background: C.deep,
          color: C.bg,
          borderRadius: 44,
          padding: "40px 44px 44px",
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
          <span
            style={{
              fontFamily: EMOJI,
              display: "inline-block",
              transform: `translateY(${pin}px)`,
            }}
          >
            📍
          </span>{" "}
          Te esperamos en
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 82,
            lineHeight: 1.1,
          }}
        >
          Camino de Sirga <i style={{ color: C.rose }}>1452</i>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 40,
            lineHeight: 1.4,
            opacity: line2,
            transform: `translateY(${(1 - line2) * 16}px)`,
          }}
        >
          Local 9 · Galería Quara
          <br />
          <span style={{ color: C.rose }}>Yerba Buena</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Closing: React.FC<{
  solid?: boolean;
  extra?: React.ReactNode;
}> = ({ solid, extra }) => {
  const frame = useCurrentFrame();
  const bg = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const logo = usePop(4, 13);
  const t1 = usePop(12);
  const t2 = usePop(18);
  const t3 = usePop(26, 11);
  const rise = (s: number): React.CSSProperties => ({
    opacity: s,
    transform: `translateY(${(1 - s) * 30}px)`,
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ backgroundColor: C.bg, opacity: (solid ? 1 : 0.9) * bg }}
      />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          color: C.deep,
        }}
      >
        <Img
          src={staticFile("logo-rechula.png")}
          style={{
            width: 480,
            height: 480,
            opacity: logo,
            transform: `scale(${0.8 + 0.2 * logo})`,
          }}
        />
        <div
          style={{
            ...rise(t1),
            marginTop: 60,
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 92,
            lineHeight: 1.1,
          }}
        >
          Te <i style={{ color: C.gold }}>esperamos</i>
        </div>
        <div
          style={{
            ...rise(t2),
            marginTop: 26,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 42,
            lineHeight: 1.45,
          }}
        >
          <span style={{ fontFamily: EMOJI }}>📍</span> Camino de Sirga 1452
          <br />
          Local 9 · Galería Quara · Yerba Buena
        </div>
        <div style={{ ...rise(t3), marginTop: 56 }}>
          <UrlPill size={48} />
        </div>
        {extra ? (
          <div style={{ ...rise(t3), marginTop: 34 }}>{extra}</div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(
    frame,
    [s2f(END_START), s2f(END_START) + 12],
    [0, 14],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const scale = interpolate(frame, [0, VIDEO_FRAMES], [1, 1.06]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile("fiestas.mp4")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: `contrast(1.04) saturate(1.08) blur(${endBlur}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Fiestas: React.FC = () => {
  const web = [s2f(WEB_START), s2f(WEB_END)];
  const addr = [s2f(ADDRESS_START), s2f(ADDRESS_END)];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Background />
      {captions.map((c) => {
        const from = s2f(c.start);
        const dur = s2f(c.end) - from;
        return (
          <Sequence key={c.start} from={from} durationInFrames={dur}>
            <CaptionCard c={c} dur={dur} />
          </Sequence>
        );
      })}
      <Sequence from={web[0]} durationInFrames={web[1] - web[0]}>
        <WebCard dur={web[1] - web[0]} />
      </Sequence>
      <Sequence from={addr[0]} durationInFrames={addr[1] - addr[0]}>
        <AddressCard dur={addr[1] - addr[0]} />
      </Sequence>
      <Sequence from={s2f(END_START)}>
        <Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
