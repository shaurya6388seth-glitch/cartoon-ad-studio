import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ScreenShowcase } from "../components/products/ScreenShowcase";
import {
  DropFileKycScene,
  HookUploadTrapScene,
  PagefortMark,
  ReadyPayoffScene,
  ToolsBentoScene,
} from "../components/products/PagefortCreativeScenes";
import { ZoomPunch } from "../components/motion/MotionPrimitives";
import { HormoziCaptions } from "../components/typography/HormoziCaptions";
import {
  AdBrief,
  AdPalette,
  SceneConfig,
  defaultAdBrief,
} from "../config/adConfig";
import { DISPLAY_FONT_FAMILY } from "../config/theme";
export interface ShortsAdProps {
  brief?: AdBrief;
  /** Number of overlapping frames between consecutive scenes for seamless cross-transitions. */ overlapFrames?: number;
}
const DEFAULT_OVERLAP_FRAMES = 14;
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
const AmbientBackdrop: React.FC<{ palette: AdPalette }> = ({ palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const orb1X = Math.sin(t * 0.34) * 58;
  const orb1Y = Math.cos(t * 0.27) * 46;
  const orb1Scale = 1 + Math.sin(t * 0.42) * 0.05;
  const orb2X = Math.cos(t * 0.29 + 1.2) * 64;
  const orb2Y = Math.sin(t * 0.24 + 0.7) * 52;
  const orb2Scale = 1 + Math.cos(t * 0.36 + 0.9) * 0.06;
  const orb3X = Math.sin(t * 0.22 + 2.4) * 50;
  const orb3Y = Math.cos(t * 0.31 + 1.8) * 42;
  const orb3Scale = 1 + Math.sin(t * 0.33 + 2.1) * 0.05;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, #0D1B4C 0%, #15245E 42%, #0B1437 100%)`,
        overflow: "hidden",
      }}
    >
      {" "}
      <div
        style={{
          position: "absolute",
          top: -160,
          left: -140,
          width: 820,
          height: 820,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${withAlpha(palette.primary, 0.56)} 0%, ${withAlpha(palette.primary, 0.2)} 45%, transparent 72%)`,
          transform: `translate3d(${orb1X}px, ${orb1Y}px, 0) scale(${orb1Scale})`,
          willChange: "transform",
          pointerEvents: "none",
        }}
      />{" "}
      <div
        style={{
          position: "absolute",
          top: "30%",
          right: -190,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${withAlpha(palette.secondary, 0.34)} 0%, ${withAlpha(palette.secondary, 0.12)} 46%, transparent 74%)`,
          transform: `translate3d(${orb2X}px, ${orb2Y}px, 0) scale(${orb2Scale})`,
          willChange: "transform",
          pointerEvents: "none",
        }}
      />{" "}
      <div
        style={{
          position: "absolute",
          bottom: -180,
          left: "10%",
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(99, 102, 241, 0.36) 0%, ${withAlpha(palette.primary, 0.18)} 48%, transparent 74%)`,
          transform: `translate3d(${orb3X}px, ${orb3Y}px, 0) scale(${orb3Scale})`,
          willChange: "transform",
          pointerEvents: "none",
        }}
      />{" "}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(6, 11, 30, 0.42) 100%)",
          pointerEvents: "none",
        }}
      />{" "}
    </AbsoluteFill>
  );
};
const KineticHeadline: React.FC<{
  text: string;
  startFrame?: number;
  staggerFrames?: number;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  highlightLastWord?: boolean;
  align?: "left" | "center";
}> = ({
  text,
  startFrame = 4,
  staggerFrames = 3,
  fontSize = 44,
  color = "#F8FAFC",
  accentColor = "#60A5FA",
  highlightLastWord = true,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.trim().split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: Math.round(fontSize * 0.28),
        rowGap: Math.round(fontSize * 0.14),
        fontFamily: DISPLAY_FONT_FAMILY,
        fontSize,
        fontWeight: 900,
        lineHeight: 1.12,
        letterSpacing: -0.6,
        textAlign: align,
      }}
    >
      {" "}
      {words.map((word, idx) => {
        const wordFrame = Math.max(
          0,
          frame - (startFrame + idx * staggerFrames),
        );
        const reveal = spring({
          frame: wordFrame,
          fps,
          config: { damping: 22, stiffness: 165, mass: 0.72 },
        });
        const opacity = interpolate(wordFrame, [0, 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const yPct = interpolate(reveal, [0, 1], [108, 0]);
        const isPunchWord =
          highlightLastWord && words.length > 1 && idx === words.length - 1;
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: 4,
              marginBottom: -4,
            }}
          >
            {" "}
            <span
              style={{
                display: "inline-block",
                color: isPunchWord ? accentColor : color,
                opacity,
                transform: `translate3d(0, ${yPct}%, 0)`,
                willChange: "transform, opacity",
              }}
            >
              {" "}
              {word}{" "}
            </span>{" "}
          </span>
        );
      })}{" "}
    </div>
  );
};
const SceneTransition: React.FC<{
  mode?: "slide" | "zoom" | "zoom-in" | "zoom-out" | "wipe" | "fade";
  exitDirection?: "zoom-in" | "zoom-out";
  sequenceDuration: number;
  enterOverlapFrames: number;
  exitOverlapFrames: number;
  isFirstScene: boolean;
  isLastScene: boolean;
  zIndex: number;
  children: React.ReactNode;
}> = ({
  mode = "zoom-in",
  exitDirection = "zoom-in",
  sequenceDuration,
  enterOverlapFrames,
  exitOverlapFrames,
  isFirstScene,
  isLastScene,
  zIndex,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeSeqDur = Math.max(1, sequenceDuration);

  const enterDur = isFirstScene ? 12 : Math.max(10, enterOverlapFrames);
  const enterProgress = interpolate(frame, [0, enterDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const enterSpring = spring({
    frame,
    fps,
    durationInFrames: enterDur + 4,
    config: { damping: 24, stiffness: 165, mass: 0.85 },
  });
  const enterOpacity = interpolate(
    frame,
    [0, isFirstScene ? 6 : Math.max(6, Math.floor(enterDur * 0.6))],
    [isFirstScene ? 0.35 : 0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const exitDur = isLastScene
    ? 14
    : Math.min(safeSeqDur - 1, Math.max(10, exitOverlapFrames));
  const exitStart = Math.max(0, safeSeqDur - exitDur);
  const exitProgress = interpolate(frame, [exitStart, safeSeqDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.76, 0, 0.24, 1),
  });
  const exitOpacity = 1 - exitProgress;

  const invEnter = 1 - enterProgress;
  let ty = 0;
  let tz = 0;
  let rx = 0;
  let ry = 0;
  let scale = 1;
  let blurPx = 0;
  let clipPath = "none";

  if (mode === "zoom-in" || mode === "zoom-out" || mode === "zoom") {
    const enterStartScale = isFirstScene
      ? 0.72
      : mode === "zoom-out"
        ? 1.4
        : 0.62;
    const enterScale = interpolate(enterProgress, [0, 1], [enterStartScale, 1]);
    const exitTargetScale = isLastScene
      ? 0.7
      : exitDirection === "zoom-out"
        ? 0.65
        : 1.46;
    const exitScaleDelta = interpolate(
      exitProgress,
      [0, 1],
      [0, exitTargetScale - 1],
    );
    scale = enterScale + exitScaleDelta;

    const enterBlur = isFirstScene
      ? interpolate(frame, [0, 4], [4, 0], { extrapolateRight: "clamp" })
      : interpolate(frame, [0, 5], [5.5, 0], { extrapolateRight: "clamp" });
    const exitBlur = isLastScene
      ? interpolate(frame, [exitStart + 4, safeSeqDur], [0, 4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [exitStart + 2, safeSeqDur], [0, 5.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
    blurPx = Math.max(enterBlur, exitBlur);
  } else if (mode === "slide") {
    const invSpr = 1 - enterSpring;
    ty = invSpr * 92 - exitProgress * 68;
    tz = invSpr * -120 - exitProgress * 140;
    rx = invSpr * 7 - exitProgress * 5.5;
    scale = 1 - invSpr * 0.05 - exitProgress * 0.055;
  } else if (mode === "wipe") {
    const invSpr = 1 - enterSpring;
    ty = invSpr * 30 - exitProgress * 44;
    tz = -exitProgress * 110;
    scale = 1 - invSpr * 0.03 - exitProgress * 0.05;
    if (enterSpring < 0.995) {
      const topInset = invSpr * 100;
      clipPath = `inset(${topInset}% 0% 0% 0% round 28px)`;
    }
  } else {
    ty = invEnter * 18 - exitProgress * 14;
    tz = -exitProgress * 65;
    ry = invEnter * 2.5 - exitProgress * 2.5;
    scale = 1 - invEnter * 0.02 - exitProgress * 0.025;
  }

  return (
    <AbsoluteFill style={{ zIndex, perspective: 1400, pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          opacity: enterOpacity * exitOpacity,
          transform: `translate3d(0, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`,
          transformOrigin: "center center",
          filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
          clipPath,
          willChange: "transform, opacity",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const CtaLockup: React.FC<{ brief: AdBrief; ctaLabel: string }> = ({
  brief,
  ctaLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = brief;
  const cardSpring = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 24, stiffness: 120, mass: 0.92 },
  });
  const buttonSpring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 22, stiffness: 145, mass: 0.85 },
  });
  const sheenProgress = interpolate(frame, [28, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const sheenX = interpolate(sheenProgress, [0, 1], [-45, 145]);
  const sheenOpacity = Math.sin(sheenProgress * Math.PI) * 0.55;
  const t = frame / Math.max(1, fps);
  const arrowNudge = Math.sin(t * 2.6) * 4 * buttonSpring;
  const ringPulse = 0.25 + (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.22;
  const features = (brief.verifiedFeatures || []).slice(0, 3);
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        borderRadius: 34,
        padding: "52px 42px 46px",
        background: `linear-gradient(155deg, ${withAlpha(palette.ink, 0.92)} 0%, rgba(15, 23, 42, 0.88) 100%)`,
        border: `1.5px solid ${withAlpha("#FFFFFF", 0.16)}`,
        boxShadow: [
          "0 36px 90px rgba(0, 0, 0, 0.52)",
          `0 14px 44px ${withAlpha(palette.primary, 0.28)}`,
        ].join(", "),
        transform: `translate3d(0, ${interpolate(cardSpring, [0, 1], [36, 0])}px, 0) scale(${interpolate(cardSpring, [0, 1], [0.94, 1])})`,
        opacity: interpolate(cardSpring, [0, 0.4, 1], [0, 0.85, 1]),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        overflow: "hidden",
      }}
    >
      {" "}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: `linear-gradient(90deg, ${palette.primary} 0%, ${palette.secondary} 50%, ${palette.accent} 100%)`,
        }}
      />
      {brief.brandName.toLowerCase() === "pagefort" ? (
        <PagefortMark
          size={104}
          primary={palette.primary}
          secondary={palette.secondary}
        />
      ) : null}
      <div
        style={{
          padding: "8px 22px",
          borderRadius: 999,
          backgroundColor: withAlpha(palette.primary, 0.2),
          border: `1px solid ${withAlpha(palette.primary, 0.48)}`,
          color: "#E2E8F0",
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 0.6,
          textTransform: "uppercase",
        }}
      >
        {" "}
        {brief.productName}{" "}
      </div>{" "}
      <KineticHeadline
        text={brief.mainMessage}
        startFrame={6}
        staggerFrames={3}
        fontSize={52}
        color="#FFFFFF"
        accentColor={palette.secondary}
        highlightLastWord
        align="center"
      />{" "}
      {features.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 12,
            marginTop: 2,
          }}
        >
          {" "}
          {features.map((feat, idx) => {
            const chipFrame = Math.max(0, frame - (14 + idx * 4));
            const chipSpring = spring({
              frame: chipFrame,
              fps,
              config: { damping: 24, stiffness: 150, mass: 0.8 },
            });
            return (
              <div
                key={`${feat}-${idx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "10px 18px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  color: "#F1F5F9",
                  fontSize: 20,
                  fontWeight: 700,
                  opacity: interpolate(chipFrame, [0, 8], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translate3d(0, ${interpolate(chipSpring, [0, 1], [16, 0])}px, 0)`,
                }}
              >
                {" "}
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    backgroundColor: palette.secondary,
                    flexShrink: 0,
                  }}
                />{" "}
                <span>{feat}</span>{" "}
              </div>
            );
          })}{" "}
        </div>
      ) : null}{" "}
      <div
        style={{
          position: "relative",
          marginTop: 8,
          transform: `translate3d(0, ${interpolate(buttonSpring, [0, 1], [24, 0])}px, 0) scale(${interpolate(buttonSpring, [0, 1], [0.92, 1])})`,
          opacity: interpolate(buttonSpring, [0, 0.5, 1], [0, 0.9, 1]),
        }}
      >
        {" "}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            padding: "22px 44px",
            borderRadius: 999,
            background: `linear-gradient(135deg, ${palette.primary} 0%, ${withAlpha(palette.primary, 0.86)} 100%)`,
            color: palette.textLight,
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: -0.3,
            boxShadow: [
              `0 18px 44px ${withAlpha(palette.primary, 0.55)}`,
              `0 0 0 6px ${withAlpha(palette.primary, ringPulse)}`,
            ].join(", "),
          }}
        >
          {" "}
          <span>{ctaLabel}</span>{" "}
          <span
            style={{
              display: "inline-block",
              transform: `translate3d(${arrowNudge}px, 0, 0)`,
              fontWeight: 900,
            }}
          >
            {" "}
            →{" "}
          </span>{" "}
          {sheenOpacity > 0.002 ? (
            <div
              style={{
                position: "absolute",
                top: "-30%",
                bottom: "-30%",
                left: `${sheenX}%`,
                width: "30%",
                transform: "skewX(-22deg)",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)",
                opacity: sheenOpacity,
                pointerEvents: "none",
              }}
            />
          ) : null}{" "}
        </div>{" "}
      </div>{" "}
      {brief.sampleNotice ? (
        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: "rgba(226, 232, 240, 0.68)",
            letterSpacing: 0.4,
          }}
        >
          {" "}
          {brief.sampleNotice}{" "}
        </div>
      ) : null}{" "}
    </div>
  );
};
const ShortsScene: React.FC<{
  brief: AdBrief;
  scene: SceneConfig;
  index: number;
  totalScenes: number;
  sequenceDuration: number;
  enterOverlapFrames: number;
  exitOverlapFrames: number;
}> = ({
  brief,
  scene,
  index,
  totalScenes,
  sequenceDuration,
  enterOverlapFrames,
  exitOverlapFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isFirstScene = index === 0;
  const isLastScene = index === totalScenes - 1;
  const { palette } = brief;
  const headerSpring = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 24, stiffness: 150, mass: 0.85 },
  });
  const captionSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 24, stiffness: 140, mass: 0.88 },
  });
  const ctaLabel = scene.callout || brief.callToAction;
  const isPagefort = brief.brandName.toLowerCase() === "pagefort";
  const exitDirection: "zoom-in" | "zoom-out" =
    index % 2 === 0 ? "zoom-in" : "zoom-out";
  return (
    <SceneTransition
      mode={scene.transition || "zoom-in"}
      exitDirection={exitDirection}
      sequenceDuration={sequenceDuration}
      enterOverlapFrames={enterOverlapFrames}
      exitOverlapFrames={exitOverlapFrames}
      isFirstScene={isFirstScene}
      isLastScene={isLastScene}
      zIndex={index + 1}
    >
      {" "}
      <AbsoluteFill
        style={{
          padding: "96px 52px 136px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          fontFamily: DISPLAY_FONT_FAMILY,
        }}
      >
        {" "}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `translate3d(0, ${interpolate(headerSpring, [0, 1], [-18, 0])}px, 0)`,
            opacity: interpolate(headerSpring, [0, 0.5, 1], [0, 0.85, 1]),
          }}
        >
          {" "}
          <div
            style={{
              backgroundColor: palette.primary,
              color: palette.textLight,
              padding: "10px 24px",
              borderRadius: 999,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 0.4,
              boxShadow: `0 12px 28px ${withAlpha(palette.primary, 0.4)}`,
            }}
          >
            {" "}
            {brief.brandName}{" "}
          </div>{" "}
          <div
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              color: "#F8FAFC",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              padding: "8px 20px",
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {" "}
            {scene.title}{" "}
          </div>{" "}
        </div>{" "}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 32,
          }}
        >
          {" "}
          {isLastScene && !scene.screenshot ? (
            <CtaLockup brief={brief} ctaLabel={ctaLabel} />
          ) : isPagefort && scene.id === "hook" ? (
            <HookUploadTrapScene palette={palette} />
          ) : isPagefort && scene.id === "drop-file" ? (
            <DropFileKycScene palette={palette} />
          ) : isPagefort && scene.id === "processing" ? (
            <ToolsBentoScene palette={palette} />
          ) : isPagefort && scene.id === "ready" ? (
            <ReadyPayoffScene palette={palette} />
          ) : (
            <>
              {" "}
              {scene.callout ? (
                <div style={{ padding: "0 12px" }}>
                  {" "}
                  <KineticHeadline
                    text={scene.callout}
                    startFrame={isFirstScene ? 3 : 6}
                    staggerFrames={3}
                    fontSize={48}
                    color="#FFFFFF"
                    accentColor={palette.secondary}
                    highlightLastWord
                    align="center"
                  />{" "}
                </div>
              ) : null}{" "}
              {scene.screenshot ? (
                <ScreenShowcase
                  screenshot={scene.screenshot}
                  urlLabel={brief.callToAction}
                  accentColor={palette.primary}
                  secondaryColor={palette.secondary}
                  inkColor={palette.ink}
                  surfaceColor={palette.surface}
                  sceneIndex={index}
                  durationFrames={sequenceDuration}
                  showCursor
                  showHighlightSweep
                />
              ) : (
                <div
                  style={{
                    background: `linear-gradient(155deg, ${withAlpha(palette.ink, 0.9)} 0%, rgba(15, 23, 42, 0.85) 100%)`,
                    borderRadius: 30,
                    padding: "56px 44px",
                    boxShadow: "0 30px 76px rgba(0, 0, 0, 0.42)",
                    border: `1.5px solid ${withAlpha(palette.primary, 0.35)}`,
                    textAlign: "center",
                  }}
                >
                  {" "}
                  <KineticHeadline
                    text={scene.title}
                    startFrame={5}
                    staggerFrames={3}
                    fontSize={50}
                    color="#FFFFFF"
                    accentColor={palette.primary}
                    highlightLastWord
                    align="center"
                  />{" "}
                  <div
                    style={{
                      marginTop: 20,
                      fontSize: 28,
                      fontWeight: 700,
                      color: palette.secondary,
                    }}
                  >
                    {" "}
                    {brief.productName}{" "}
                  </div>{" "}
                </div>
              )}{" "}
            </>
          )}{" "}
        </div>{" "}
        {brief.showCaptions && (scene.narration || scene.caption) ? (
          brief.captionStyle === "pill" ? (
            <div
              style={{
                backgroundColor: "rgba(10, 16, 32, 0.88)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                color: "#F8FAFC",
                padding: "22px 30px",
                borderRadius: 24,
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 1.32,
                textAlign: "center",
                boxShadow: "0 18px 40px rgba(0, 0, 0, 0.38)",
                transform: `translate3d(0, ${interpolate(captionSpring, [0, 1], [22, 0])}px, 0)`,
                opacity: interpolate(captionSpring, [0, 0.5, 1], [0, 0.9, 1]),
              }}
            >
              {scene.caption}
            </div>
          ) : (
            <HormoziCaptions
              text={scene.narration || scene.caption}
              words={scene.words}
              durationFrames={sequenceDuration}
              highlightColor={palette.secondary}
              wordsPerChunk={4}
              show
            />
          )
        ) : null}
      </AbsoluteFill>{" "}
    </SceneTransition>
  );
};
interface ScheduledScene {
  scene: SceneConfig;
  index: number;
  from: number;
  durationInFrames: number;
  enterOverlapFrames: number;
  exitOverlapFrames: number;
}
const buildOverlappingSchedule = (
  scenes: SceneConfig[],
  requestedOverlap: number,
): { scheduled: ScheduledScene[]; totalFrames: number } => {
  let cursor = 0;
  const normalized = scenes.map((scene) => {
    const start =
      typeof scene.startFrame === "number" ? scene.startFrame : cursor;
    cursor = start + scene.durationFrames;
    return { scene, start, end: start + scene.durationFrames };
  });
  const totalFrames = scenes.reduce((sum, s) => sum + s.durationFrames, 0);
  const boundaryOverlaps: number[] = [];
  for (let i = 0; i < normalized.length - 1; i++) {
    const currDur = normalized[i].scene.durationFrames;
    const nextDur = normalized[i + 1].scene.durationFrames;
    const maxSafe = Math.floor(Math.min(currDur, nextDur) * 0.3);
    boundaryOverlaps.push(Math.max(0, Math.min(requestedOverlap, maxSafe)));
  }
  const scheduled: ScheduledScene[] = normalized.map((item, idx) => {
    const prevOverlap = idx > 0 ? boundaryOverlaps[idx - 1] : 0;
    const nextOverlap =
      idx < boundaryOverlaps.length ? boundaryOverlaps[idx] : 0;
    const leadIn = Math.floor(prevOverlap / 2);
    const trailOut = nextOverlap - Math.floor(nextOverlap / 2);
    const from = idx === 0 ? 0 : Math.max(0, item.start - leadIn);
    const end =
      idx === normalized.length - 1
        ? totalFrames
        : Math.min(totalFrames, item.end + trailOut);
    return {
      scene: item.scene,
      index: idx,
      from,
      durationInFrames: Math.max(1, end - from),
      enterOverlapFrames: prevOverlap,
      exitOverlapFrames: nextOverlap,
    };
  });
  return { scheduled, totalFrames };
};
export const ShortsAd: React.FC<ShortsAdProps> = ({
  brief = defaultAdBrief,
  overlapFrames = DEFAULT_OVERLAP_FRAMES,
}) => {
  const frame = useCurrentFrame();
  const { scheduled, totalFrames } = buildOverlappingSchedule(
    brief.scenes,
    Math.max(0, Math.floor(overlapFrames)),
  );
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, totalFrames)));
  const musicFile =
    brief.music?.enabled && brief.music.file
      ? staticFile(brief.music.file)
      : null;
  const voiceoverFile =
    brief.voiceover?.enabled && brief.voiceover.file
      ? staticFile(brief.voiceover.file)
      : null;
  return (
    <AbsoluteFill>
      {" "}
      <AmbientBackdrop palette={brief.palette} />{" "}
      {musicFile ? <Audio src={musicFile} /> : null}{" "}
      {voiceoverFile ? <Audio src={voiceoverFile} /> : null}{" "}
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 52,
          right: 52,
          height: 6,
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.16)",
          overflow: "hidden",
          zIndex: 50,
        }}
      >
        {" "}
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${brief.palette.primary} 0%, ${brief.palette.secondary} 100%)`,
            boxShadow: `0 0 14px ${withAlpha(brief.palette.primary, 0.75)}`,
          }}
        />{" "}
      </div>{" "}
      {scheduled.map((item) => {
        const localDownbeats = (brief.beatGrid?.downbeatFrames ?? [])
          .filter(
            (bf) => bf >= item.from && bf < item.from + item.durationInFrames,
          )
          .map((bf) => bf - item.from);
        return (
          <Sequence
            key={item.scene.id}
            from={item.from}
            durationInFrames={item.durationInFrames}
          >
            <ZoomPunch triggerFrames={localDownbeats} strength={0.025}>
              <ShortsScene
                brief={brief}
                scene={item.scene}
                index={item.index}
                totalScenes={brief.scenes.length}
                sequenceDuration={item.durationInFrames}
                enterOverlapFrames={item.enterOverlapFrames}
                exitOverlapFrames={item.exitOverlapFrames}
              />
            </ZoomPunch>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
