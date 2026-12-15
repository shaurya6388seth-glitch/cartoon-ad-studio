import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AdBrief, SceneConfig, ShotRecipeId } from "../../config/briefSchema";
import { FONT_FAMILY } from "../../config/theme";
import { ScreenShowcase } from "../products/ScreenShowcase";
import {
  MaskReveal,
  MetricCounter,
  PopIn,
  TypedText,
} from "../motion/MotionPrimitives";

export interface ShotCardProps {
  brief: AdBrief;
  scene: SceneConfig;
  sceneIndex: number;
  pulse: number;
}

const HookBoldShot: React.FC<ShotCardProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 72px 180px" : "0 120px 60px",
        gap: 28,
      }}
    >
      {scene.callout && (
        <PopIn delay={2} preset="bouncy">
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: isVertical ? 28 : 24,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              backgroundColor: brief.palette.accent,
              padding: "10px 26px",
              borderRadius: 999,
            }}
          >
            {scene.callout}
          </div>
        </PopIn>
      )}
      <MaskReveal delay={6} durationFrames={18}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 84 : 92,
            fontWeight: 900,
            color: brief.palette.textLight,
            textAlign: "center",
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          }}
        >
          {scene.title}
        </div>
      </MaskReveal>
      {scene.metric && (
        <PopIn delay={14} preset="snappy">
          <div style={{ textAlign: "center" }}>
            <MetricCounter
              value={scene.metric.value}
              prefix={scene.metric.prefix}
              suffix={scene.metric.suffix}
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: isVertical ? 96 : 88,
                fontWeight: 900,
                color: brief.palette.secondary,
              }}
            />
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 28,
                fontWeight: 700,
                color: "rgba(255,255,255,0.82)",
              }}
            >
              {scene.metric.label}
            </div>
          </div>
        </PopIn>
      )}
    </AbsoluteFill>
  );
};

const ProblemSplitShot: React.FC<ShotCardProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const bullets =
    scene.bullets && scene.bullets.length > 0
      ? scene.bullets
      : brief.verifiedFeatures.slice(0, 3);
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 64px 200px" : "0 120px 80px",
        gap: 24,
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: isVertical ? 54 : 58,
          fontWeight: 900,
          color: brief.palette.textLight,
          textAlign: "center",
        }}
      >
        <TypedText text={scene.title} startFrame={4} cursorColor={brief.palette.primary} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          width: "100%",
          maxWidth: isVertical ? 880 : 1040,
        }}
      >
        {bullets.map((b, i) => (
          <PopIn key={b} delay={12 + i * 8} preset="snappy">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "20px 28px",
                borderRadius: 20,
                backgroundColor: "rgba(255,255,255,0.08)",
                border: `2px solid ${brief.palette.primary}66`,
                fontFamily: FONT_FAMILY,
                fontSize: isVertical ? 32 : 30,
                fontWeight: 800,
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  backgroundColor: brief.palette.secondary,
                  flexShrink: 0,
                }}
              />
              {b}
            </div>
          </PopIn>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const UiCursorDemoShot: React.FC<ShotCardProps> = ({
  brief,
  scene,
  sceneIndex,
  pulse,
}) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "120px 48px 260px" : "64px 120px 120px",
        gap: 24,
      }}
    >
      <MaskReveal delay={2}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 48 : 44,
            fontWeight: 900,
            color: brief.palette.textLight,
            textAlign: "center",
          }}
        >
          {scene.title}
        </div>
      </MaskReveal>
      <div style={{ width: "100%", maxWidth: isVertical ? 960 : 1220, flex: 1, minHeight: 0 }}>
        {scene.screenshot ? (
          <ScreenShowcase
            screenshot={scene.screenshot}
            urlLabel={brief.callToAction}
            accentColor={brief.palette.primary}
            secondaryColor={brief.palette.secondary}
            inkColor={brief.palette.ink}
            surfaceColor={brief.palette.surface}
            pulse={pulse}
            sceneIndex={sceneIndex}
            cursorTarget={scene.cursorTarget}
            durationFrames={scene.durationFrames}
          />
        ) : (
          <ProblemSplitShot brief={brief} scene={scene} sceneIndex={sceneIndex} pulse={pulse} />
        )}
      </div>
    </AbsoluteFill>
  );
};

const BentoGridShot: React.FC<ShotCardProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const items =
    scene.bullets && scene.bullets.length > 0
      ? scene.bullets
      : brief.verifiedFeatures.slice(0, 4);
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 60px 200px" : "0 120px 80px",
        gap: 28,
      }}
    >
      <MaskReveal delay={2}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 56 : 54,
            fontWeight: 900,
            color: brief.palette.textLight,
            textAlign: "center",
          }}
        >
          {scene.title}
        </div>
      </MaskReveal>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
          width: "100%",
          maxWidth: isVertical ? 920 : 1240,
        }}
      >
        {items.map((feat, idx) => (
          <PopIn key={feat} delay={8 + idx * 6} preset="snappy">
            <div
              style={{
                padding: isVertical ? "32px 24px" : "28px 28px",
                borderRadius: 24,
                background: `linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))`,
                border: `2px solid ${idx % 2 === 0 ? brief.palette.primary : brief.palette.secondary}88`,
                fontFamily: FONT_FAMILY,
                fontSize: isVertical ? 30 : 28,
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1.25,
              }}
            >
              {feat}
            </div>
          </PopIn>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SocialProofShot: React.FC<ShotCardProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const q = scene.quote ?? {
    text: brief.mainMessage,
    author: brief.brandName,
    role: brief.sampleNotice,
    rating: 5,
  };
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 64px 180px" : "0 140px 60px",
      }}
    >
      <PopIn delay={4} preset="editorial" style={{ width: "100%", maxWidth: 960 }}>
        <div
          style={{
            padding: isVertical ? 48 : 52,
            borderRadius: 32,
            backgroundColor: "rgba(255,255,255,0.09)",
            border: `2px solid ${brief.palette.primary}88`,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ fontSize: 38, color: "#FACC15", letterSpacing: 6 }}>
            {"★".repeat(q.rating)}
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: isVertical ? 44 : 42,
              fontWeight: 800,
              color: "#FFFFFF",
              lineHeight: 1.25,
            }}
          >
            “{q.text}”
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 26,
              fontWeight: 700,
              color: brief.palette.secondary,
            }}
          >
            — {q.author}
            {q.role ? ` · ${q.role}` : ""}
          </div>
        </div>
      </PopIn>
    </AbsoluteFill>
  );
};

const CtaHeroShot: React.FC<ShotCardProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 64px 140px" : "0 120px",
        gap: 28,
      }}
    >
      <PopIn delay={2} preset="editorial">
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 30 : 26,
            fontWeight: 800,
            color: brief.palette.secondary,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          {brief.brandName}
        </div>
      </PopIn>
      <MaskReveal delay={6}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 72 : 76,
            fontWeight: 900,
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.08,
          }}
        >
          {brief.mainMessage}
        </div>
      </MaskReveal>
      <PopIn delay={14} preset="bouncy">
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 42 : 40,
            fontWeight: 900,
            color: "#FFFFFF",
            background: `linear-gradient(135deg, ${brief.palette.primary}, ${brief.palette.secondary})`,
            padding: "24px 54px",
            borderRadius: 999,
            boxShadow: `0 18px 44px ${brief.palette.primary}66`,
          }}
        >
          {scene.callout || brief.callToAction}
        </div>
      </PopIn>
    </AbsoluteFill>
  );
};

export const SHOT_REGISTRY: Record<ShotRecipeId, React.FC<ShotCardProps>> = {
  "hook-bold": HookBoldShot,
  "problem-split": ProblemSplitShot,
  "ui-cursor-demo": UiCursorDemoShot,
  "bento-grid": BentoGridShot,
  "social-proof": SocialProofShot,
  "cta-hero": CtaHeroShot,
};

export function inferShotRecipe(scene: SceneConfig, idx: number, total: number): ShotRecipeId {
  if (scene.shotRecipe) return scene.shotRecipe;
  if (idx === 0 || scene.id.includes("hook")) return "hook-bold";
  if (idx === total - 1 || scene.id.includes("cta") || scene.id.includes("end")) return "cta-hero";
  if (scene.screenshot) return "ui-cursor-demo";
  if (scene.quote) return "social-proof";
  if (scene.id.includes("grid") || scene.id.includes("tools") || scene.id.includes("feature")) {
    return "bento-grid";
  }
  return "problem-split";
}
