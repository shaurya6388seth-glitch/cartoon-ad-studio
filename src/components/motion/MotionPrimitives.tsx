import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SPRING_PRESETS = {
  snappy: { damping: 22, stiffness: 220, mass: 0.7 },
  bouncy: { damping: 12, stiffness: 180, mass: 0.8 },
  editorial: { damping: 28, stiffness: 120, mass: 1.0 },
  heavy: { damping: 20, stiffness: 90, mass: 1.4 },
} as const;

export type SpringPresetName = keyof typeof SPRING_PRESETS;

export const PopIn: React.FC<{
  delay?: number;
  preset?: SpringPresetName;
  fromScale?: number;
  fromY?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, preset = "snappy", fromScale = 0.82, fromY = 24, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS[preset],
  });
  const scale = interpolate(p, [0, 1], [fromScale, 1]);
  const y = interpolate(p, [0, 1], [fromY, 0]);
  const opacity = interpolate(frame - delay, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ opacity, transform: `translate3d(0, ${y}px, 0) scale(${scale})`, ...style }}>
      {children}
    </div>
  );
};

export const MaskReveal: React.FC<{
  delay?: number;
  durationFrames?: number;
  direction?: "up" | "left";
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, durationFrames = 18, direction = "up", children, style }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const transform =
    direction === "up"
      ? `translate3d(0, ${(1 - progress) * 110}%, 0)`
      : `translate3d(${(1 - progress) * -105}%, 0, 0)`;
  return (
    <div style={{ overflow: "hidden", display: "inline-block", ...style }}>
      <div style={{ transform }}>{children}</div>
    </div>
  );
};

export const TypedText: React.FC<{
  text: string;
  startFrame?: number;
  charsPerSecond?: number;
  showCursor?: boolean;
  cursorColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  startFrame = 0,
  charsPerSecond = 26,
  showCursor = true,
  cursorColor = "#2546F0",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - startFrame);
  const count = Math.min(text.length, Math.floor((elapsed / fps) * charsPerSecond));
  const blink = Math.floor(frame / 12) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, count)}
      {showCursor && (
        <span
          style={{
            display: "inline-block",
            width: "0.08em",
            height: "0.95em",
            marginLeft: 4,
            verticalAlign: "text-bottom",
            backgroundColor: cursorColor,
            opacity: count < text.length || blink ? 1 : 0,
          }}
        />
      )}
    </span>
  );
};

export const MetricCounter: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  startFrame?: number;
  durationFrames?: number;
  decimals?: number;
  style?: React.CSSProperties;
}> = ({
  value,
  prefix = "",
  suffix = "",
  startFrame = 6,
  durationFrames = 32,
  decimals = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const current = value * p;
  const formatted =
    decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString("en-US");
  return (
    <span style={style}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const ZoomPunch: React.FC<{
  triggerFrames: readonly number[];
  strength?: number;
  children: React.ReactNode;
}> = ({ triggerFrames, strength = 0.045, children }) => {
  const frame = useCurrentFrame();
  let boost = 0;
  for (const tf of triggerFrames) {
    const dt = frame - tf;
    if (dt >= 0 && dt < 12) {
      boost = Math.max(boost, Math.exp(-dt * 0.42) * strength);
    }
  }
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `scale(${1 + boost})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};
