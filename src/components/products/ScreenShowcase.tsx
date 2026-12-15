import React from "react";
import {
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_FAMILY } from "../../config/theme";
export interface CursorTarget {
  /** Normalized horizontal position inside the screenshot viewport (0..1). */ x: number;
  /** Normalized vertical position inside the screenshot viewport (0..1). */ y: number;
}
export interface ScreenShowcaseProps {
  screenshot: string;
  urlLabel?: string;
  accentColor: string;
  inkColor: string;
  surfaceColor: string;
  pulse?: number;
  secondaryColor?: string;
  sceneIndex?: number;
  showCursor?: boolean;
  showHighlightSweep?: boolean;
  cursorTarget?: CursorTarget;
  durationFrames?: number;
}
const DEFAULT_CURSOR_TARGETS: readonly CursorTarget[] = [
  { x: 0.62, y: 0.46 },
  { x: 0.47, y: 0.54 },
  { x: 0.58, y: 0.42 },
  { x: 0.52, y: 0.56 },
];
const withAlpha = (color: string, alpha: number): string => {
  const clamped = Math.max(0, Math.min(1, alpha));
  const trimmed = color.trim();
  if (!trimmed.startsWith("#")) {
    return trimmed;
  }
  const hex = trimmed.slice(1);
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${clamped})`;
    }
  }
  if (hex.length === 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${clamped})`;
    }
  }
  return trimmed;
};
export const ScreenShowcase: React.FC<ScreenShowcaseProps> = ({
  screenshot,
  urlLabel,
  accentColor,
  inkColor,
  surfaceColor,
  pulse = 0,
  secondaryColor,
  sceneIndex = 0,
  showCursor = true,
  showHighlightSweep = true,
  cursorTarget,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: sequenceDuration } = useVideoConfig();
  const activeDuration = Math.max(30, durationFrames ?? sequenceDuration);
  const clampedPulse = Math.max(0, Math.min(1, pulse));
  const glowSecondary = secondaryColor || accentColor;
  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 115, mass: 0.95 },
  });
  const timeSec = frame / Math.max(1, fps);
  const floatY = Math.sin(timeSec * 1.35 + sceneIndex * 1.4) * 3.5 * enter;
  const floatRotateY =
    Math.sin(timeSec * 0.9 + sceneIndex * 2.1) * 0.85 * enter;
  const translateY = interpolate(enter, [0, 1], [34, 0]) + floatY;
  const scale = interpolate(enter, [0, 1], [0.94, 1]);
  const rotateX = interpolate(enter, [0, 1], [6, 0]);
  const kenBurnsProgress = interpolate(frame, [0, activeDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const panDirection = sceneIndex % 2 === 0 ? 1 : -1;
  const kenBurnsScale = 1 + kenBurnsProgress * 0.042;
  const kenBurnsX = interpolate(
    kenBurnsProgress,
    [0, 1],
    [0, panDirection * -1.35],
  );
  const kenBurnsY = interpolate(kenBurnsProgress, [0, 1], [0, -1.15]);
  const sweepStart = 16;
  const sweepEnd = Math.min(activeDuration - 10, 58);
  const sweepProgress = interpolate(frame, [sweepStart, sweepEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const sweepX = interpolate(sweepProgress, [0, 1], [-48, 148]);
  const sweepOpacity =
    showHighlightSweep && sweepEnd > sweepStart
      ? Math.sin(sweepProgress * Math.PI) * 0.42
      : 0;
  const target =
    cursorTarget ??
    DEFAULT_CURSOR_TARGETS[
      Math.abs(sceneIndex) % DEFAULT_CURSOR_TARGETS.length
    ];
  const startX = Math.min(0.92, target.x + 0.25);
  const startY = Math.min(0.92, target.y + 0.27);
  const ctrlX = Math.min(0.95, target.x + 0.2);
  const ctrlY = Math.max(0.08, target.y - 0.05);
  const cursorEnterStart = 14;
  const clickFrame = Math.min(
    Math.max(30, Math.floor(activeDuration * 0.34)),
    Math.max(30, activeDuration - 32),
  );
  const cursorMoveProgress = interpolate(
    frame,
    [cursorEnterStart, clickFrame - 4],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    },
  );
  const invT = 1 - cursorMoveProgress;
  const cursorX =
    invT * invT * startX +
    2 * invT * cursorMoveProgress * ctrlX +
    cursorMoveProgress * cursorMoveProgress * target.x;
  const cursorY =
    invT * invT * startY +
    2 * invT * cursorMoveProgress * ctrlY +
    cursorMoveProgress * cursorMoveProgress * target.y;
  const cursorFadeIn = interpolate(
    frame,
    [cursorEnterStart, cursorEnterStart + 8],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const cursorFadeOut = interpolate(
    frame,
    [activeDuration - 22, activeDuration - 10],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );
  const cursorOpacity = showCursor ? cursorFadeIn * cursorFadeOut : 0;
  const clickPressDown = interpolate(
    frame,
    [clickFrame, clickFrame + 4],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const clickRelease = interpolate(
    frame,
    [clickFrame + 4, clickFrame + 11],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const cursorScale = 1 - 0.16 * clickPressDown + 0.16 * clickRelease;
  const ripple1Progress = interpolate(
    frame,
    [clickFrame + 2, clickFrame + 30],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const ripple2Progress = interpolate(
    frame,
    [clickFrame + 6, clickFrame + 32],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const spotlightProgress = interpolate(
    frame,
    [clickFrame + 1, clickFrame + 36],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const spotlightOpacity = showCursor
    ? Math.sin(spotlightProgress * Math.PI) * 0.34
    : 0;
  const rimGlowAlpha = 0.24 + clampedPulse * 0.14;
  return (
    <div style={{ width: "100%", perspective: 1400 }}>
      {" "}
      <div
        style={{
          position: "relative",
          width: "100%",
          transform: `translate3d(0, ${translateY}px, 0) rotateX(${rotateX}deg) rotateY(${floatRotateY}deg) scale(${scale})`,
          transformOrigin: "center center",
          willChange: "transform",
          borderRadius: 28,
          overflow: "hidden",
          backgroundColor: surfaceColor,
          border: `1.5px solid ${withAlpha("#FFFFFF", 0.16)}`,
          boxShadow: [
            "0 34px 80px rgba(0, 0, 0, 0.42)",
            `0 12px 38px ${withAlpha(accentColor, rimGlowAlpha)}`,
            `0 0 0 1px ${withAlpha(accentColor, 0.22)}`,
          ].join(", "),
        }}
      >
        {" "}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "12%",
            right: "12%",
            height: 2,
            background: `linear-gradient(90deg, transparent 0%, ${withAlpha("#FFFFFF", 0.5)} 50%, transparent 100%)`,
            zIndex: 6,
            pointerEvents: "none",
          }}
        />{" "}
        <div
          style={{
            height: 46,
            background: `linear-gradient(180deg, ${inkColor} 0%, ${withAlpha(inkColor, 0.94)} 100%)`,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            padding: "0 18px",
            gap: 10,
          }}
        >
          {" "}
          <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
            {" "}
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: "#EF4444",
              }}
            />{" "}
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: "#F59E0B",
              }}
            />{" "}
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: "#22C55E",
              }}
            />{" "}
          </div>{" "}
          {urlLabel ? (
            <div
              style={{
                flex: 1,
                marginLeft: 10,
                backgroundColor: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 999,
                padding: "4px 14px",
                color: "#F8FAFC",
                fontSize: 15,
                fontWeight: 600,
                fontFamily: FONT_FAMILY,
                letterSpacing: 0.2,
                display: "flex",
                alignItems: "center",
                gap: 8,
                overflow: "hidden",
              }}
            >
              {" "}
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: glowSecondary,
                  flexShrink: 0,
                }}
              />{" "}
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {" "}
                {urlLabel}{" "}
              </span>{" "}
            </div>
          ) : null}{" "}
        </div>{" "}
        <div
          style={{
            position: "relative",
            width: "100%",
            overflow: "hidden",
            backgroundColor: surfaceColor,
          }}
        >
          {" "}
          <Img
            src={staticFile(screenshot)}
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              transform: `translate3d(${kenBurnsX}%, ${kenBurnsY}%, 0) scale(${kenBurnsScale})`,
              transformOrigin: "center top",
              willChange: "transform",
            }}
          />{" "}
          {sweepOpacity > 0.002 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                overflow: "hidden",
                zIndex: 3,
              }}
            >
              {" "}
              <div
                style={{
                  position: "absolute",
                  top: "-25%",
                  bottom: "-25%",
                  left: `${sweepX}%`,
                  width: "34%",
                  transform: "skewX(-22deg)",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 28%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0.12) 72%, transparent 100%)",
                  opacity: sweepOpacity,
                }}
              />{" "}
            </div>
          ) : null}{" "}
          {showCursor && (cursorOpacity > 0.002 || spotlightOpacity > 0.002) ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 4,
              }}
            >
              {" "}
              {spotlightOpacity > 0.002 ? (
                <div
                  style={{
                    position: "absolute",
                    left: `${target.x * 100}%`,
                    top: `${target.y * 100}%`,
                    width: 170,
                    height: 170,
                    transform: "translate3d(-50%, -50%, 0)",
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${withAlpha(accentColor, 0.55)} 0%, ${withAlpha(accentColor, 0.16)} 45%, transparent 72%)`,
                    opacity: spotlightOpacity,
                  }}
                />
              ) : null}{" "}
              {ripple1Progress > 0 && ripple1Progress < 1 ? (
                <div
                  style={{
                    position: "absolute",
                    left: `${target.x * 100}%`,
                    top: `${target.y * 100}%`,
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    border: `3px solid ${accentColor}`,
                    backgroundColor: withAlpha(accentColor, 0.14),
                    transform: `translate3d(-50%, -50%, 0) scale(${interpolate(ripple1Progress, [0, 1], [0.25, 2.55])})`,
                    opacity: interpolate(
                      ripple1Progress,
                      [0, 0.2, 1],
                      [0, 0.85, 0],
                    ),
                  }}
                />
              ) : null}{" "}
              {ripple2Progress > 0 && ripple2Progress < 1 ? (
                <div
                  style={{
                    position: "absolute",
                    left: `${target.x * 100}%`,
                    top: `${target.y * 100}%`,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "2.5px solid #FFFFFF",
                    transform: `translate3d(-50%, -50%, 0) scale(${interpolate(ripple2Progress, [0, 1], [0.2, 1.9])})`,
                    opacity: interpolate(
                      ripple2Progress,
                      [0, 0.25, 1],
                      [0, 0.7, 0],
                    ),
                  }}
                />
              ) : null}{" "}
              {cursorOpacity > 0.002 ? (
                <div
                  style={{
                    position: "absolute",
                    left: `${cursorX * 100}%`,
                    top: `${cursorY * 100}%`,
                    transform: `translate3d(-4px, -3px, 0) scale(${cursorScale})`,
                    transformOrigin: "4px 3px",
                    opacity: cursorOpacity,
                    filter: "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.42))",
                  }}
                >
                  {" "}
                  <svg width="34" height="38" viewBox="0 0 34 38" fill="none">
                    {" "}
                    <path
                      d="M4.5 3.5L29.5 18.2L17.8 20.8L12.6 32.5L4.5 3.5Z"
                      fill="#FFFFFF"
                      stroke={inkColor}
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />{" "}
                  </svg>{" "}
                </div>
              ) : null}{" "}
            </div>
          ) : null}{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
};
