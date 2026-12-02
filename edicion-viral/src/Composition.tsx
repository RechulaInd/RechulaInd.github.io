import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { PlacedSegment, segments, TOTAL_FRAMES } from "./timeline";

const WIDTH = 1080;
const HEIGHT = 1920;

export const MyComposition = () => {
  return (
    <Composition
      id="EdicionViral"
      component={EdicionViral}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

const Shot: React.FC<{ seg: PlacedSegment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, seg.duration], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const fast = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  let scale = seg.zoom;
  let tx = 0;
  let ty = 0;
  switch (seg.move) {
    case "pushIn":
      scale = interpolate(t, [0, 1], [seg.zoom, seg.zoomTo ?? seg.zoom + 0.14]);
      break;
    case "pullOut":
      // whip-style: most of the move happens in the first frames
      scale =
        seg.zoomTo !== undefined
          ? interpolate(fast, [0, 1], [seg.zoom, seg.zoomTo])
          : interpolate(t, [0, 1], [seg.zoom + 0.16, seg.zoom]);
      break;
    case "panLeft":
      scale = seg.zoom + 0.06;
      tx = interpolate(t, [0, 1], [45, -45]);
      break;
    case "panRight":
      scale = seg.zoom + 0.06;
      tx = interpolate(t, [0, 1], [-45, 45]);
      break;
    case "tiltUp":
      scale = seg.zoom + 0.08;
      ty = interpolate(t, [0, 1], [-50, 50]);
      break;
    case "hold":
      break;
  }

  // Beat punch on entry: overshoot zoom + small tilt that settles.
  if (seg.punch) {
    const p = interpolate(frame, [0, 7], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    scale *= 1 + 0.05 * p;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${seg.focus[0] * 100}% ${seg.focus[1] * 100}%`,
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        }}
      >
        <OffthreadVideo
          src={staticFile("source.mp4")}
          trimBefore={seg.from}
          playbackRate={seg.rate}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: `contrast(1.05) saturate(1.1) brightness(1.04)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EdicionViral: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {segments.map((seg) => (
        <Sequence
          key={seg.from}
          from={seg.start}
          durationInFrames={seg.duration}
          premountFor={30}
        >
          <Shot seg={seg} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
