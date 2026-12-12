import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { AdBrief, SceneConfig } from "../config/adConfig";
import { SceneFrame } from "./SceneFrame";
import {
  CharacterGesture,
  CharacterIdle,
  SunnyCharacter,
} from "../components/characters/SunnyCharacter";
import {
  FloatingObject,
  ProductReveal,
  SunnySipBottle,
} from "../components/products/SunnySipBottle";
import { CallToAction } from "../components/typography/Typography";
import { AnimatedCallout, KineticHeadline } from "../components/vfx/KineticText";
import { LiquidSplash, SparkleBurst } from "../components/vfx/ParticleEffects";
import { FONT_FAMILY } from "../config/theme";
import { beatPulse, crSplineClamped, smootherstep } from "../utils/motion";

interface SceneProps {
  brief: AdBrief;
  scene: SceneConfig;
}

/** Scene 1 (0-5s): Wide colorful environment; character enters; gentle push-in. */
export const HookScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const walkX = crSplineClamped(
    [
      [0, -520],
      [95, -60],
      [scene.durationFrames, -40],
    ],
    frame
  );
  const isWalking = frame < 95 ? 1.2 : 0;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="fade"
      showBrandBadge
      cameraXKeys={[
        [0, -45],
        [scene.durationFrames, 45],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.1],
      ]}
    >
      <div style={{ transform: `translate(${walkX}px, 145px)` }}>
        <SunnyCharacter
          expression="happy"
          gesture="idle"
          walkSpeed={isWalking}
          primaryColor={brief.palette.primary}
          accentColor={brief.palette.secondary}
          inkColor={brief.palette.ink}
        />
      </div>
    </SceneFrame>
  );
};

/** Scene 2 (5-11s): Character notices something bright; blink & curious reaction. */
export const CharacterIntroScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);
  const glowScale = 0.85 + 0.25 * pulse;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="whip"
      cameraXKeys={[
        [0, -30],
        [scene.durationFrames, 45],
      ]}
      cameraZoomKeys={[
        [0, 1.04],
        [scene.durationFrames, 1.12],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 60 : 180,
          transform: "translateY(115px)",
        }}
      >
        <CharacterIdle>
          <SunnyCharacter
            expression="curious"
            gesture="idle"
            scale={1.08}
            primaryColor={brief.palette.primary}
            accentColor={brief.palette.secondary}
            inkColor={brief.palette.ink}
          />
        </CharacterIdle>
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <SparkleBurst startFrame={16} color={brief.palette.secondary} />
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 999,
              background: `radial-gradient(circle, ${brief.palette.secondary}, ${brief.palette.primary})`,
              boxShadow: `0 0 70px 28px ${brief.palette.secondary}BB`,
              transform: `scale(${glowScale})`,
            }}
          />
        </div>
      </div>
    </SceneFrame>
  );
};

/** Scene 3 (11-17s): Camera pans across layered hills toward the product. */
export const CuriosityPanScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const charX = crSplineClamped(
    [
      [0, -340],
      [scene.durationFrames, 140],
    ],
    frame
  );

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="whip"
      cameraXKeys={[
        [0, -110],
        [scene.durationFrames, 120],
      ]}
      cameraZoomKeys={[
        [0, 1.02],
        [scene.durationFrames, 1.08],
      ]}
    >
      <div style={{ transform: `translate(${charX}px, 145px)` }}>
        <SunnyCharacter
          expression="happy"
          gesture="point"
          walkSpeed={1.2}
          primaryColor={brief.palette.primary}
          accentColor={brief.palette.secondary}
          inkColor={brief.palette.ink}
        />
      </div>
    </SceneFrame>
  );
};

/** Scene 4 (17-24s): Product reveal with spring entrance, splash, & sparkle burst. */
export const ProductRevealScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);
  const halo = smootherstep(6, 40, frame) * (1 + 0.08 * pulse);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="zoom"
      cameraXKeys={[
        [0, -35],
        [scene.durationFrames, 35],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.12],
      ]}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: "translateY(35px)",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 380,
            height: 380,
            borderRadius: 999,
            background: `radial-gradient(circle, ${brief.palette.secondary}AA, transparent 70%)`,
            transform: `scale(${halo})`,
          }}
        />
        <LiquidSplash
          startFrame={10}
          primaryColor={brief.palette.primary}
          secondaryColor={brief.palette.secondary}
        />
        <SparkleBurst startFrame={14} radius={220} color="#FFFFFF" />
        <ProductReveal startFrame={6}>
          <FloatingObject>
            <SunnySipBottle
              brandName={brief.brandName}
              scale={1.18}
              primaryColor={brief.palette.primary}
              secondaryColor={brief.palette.secondary}
              accentColor={brief.palette.accent}
              inkColor={brief.palette.ink}
            />
          </FloatingObject>
        </ProductReveal>
      </div>
    </SceneFrame>
  );
};

/** Scene 5 (24-31s): Product close-up with 2.5D layered tilt & animated callout. */
export const ProductCloseupScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);
  const tilt = Math.sin((frame / 42) * Math.PI) * 7;
  const spinOffset = Math.sin((frame / 55) * Math.PI) * 16;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="whip"
      cameraXKeys={[
        [0, 25],
        [scene.durationFrames, -25],
      ]}
      cameraZoomKeys={[
        [0, 1.04],
        [scene.durationFrames, 1.16],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `translateY(20px) scale(${1 + 0.025 * pulse})`,
        }}
      >
        <SunnySipBottle
          brandName={brief.brandName}
          scale={1.36}
          tiltDeg={tilt}
          spinOffset={spinOffset}
          primaryColor={brief.palette.primary}
          secondaryColor={brief.palette.secondary}
          accentColor={brief.palette.accent}
          inkColor={brief.palette.ink}
        />
        {scene.callout ? (
          <AnimatedCallout
            text={scene.callout}
            startFrame={16}
            primaryColor={brief.palette.primary}
            inkColor={brief.palette.ink}
          />
        ) : null}
      </div>
    </SceneFrame>
  );
};

/** Scene 6 (31-38s): Character interacts with SunnySip, waving & smiling. */
export const InteractionScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="whip"
      cameraXKeys={[
        [0, -30],
        [scene.durationFrames, 30],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 24 : 90,
          transform: "translateY(75px)",
        }}
      >
        <CharacterGesture startFrame={10}>
          <SunnyCharacter
            expression="amazed"
            gesture="wave"
            primaryColor={brief.palette.primary}
            accentColor={brief.palette.secondary}
            inkColor={brief.palette.ink}
          />
        </CharacterGesture>
        <FloatingObject amplitude={7}>
          <SunnySipBottle
            brandName={brief.brandName}
            scale={0.98}
            primaryColor={brief.palette.primary}
            secondaryColor={brief.palette.secondary}
            accentColor={brief.palette.accent}
            inkColor={brief.palette.ink}
          />
        </FloatingObject>
      </div>
    </SceneFrame>
  );
};

/** Scene 7 (38-45s): Visual feature moment with kinetic headline & callout pills. */
export const FeatureMomentScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="zoom"
      cameraXKeys={[
        [0, 35],
        [scene.durationFrames, -35],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 32 : 80,
          padding: "0 60px",
          transform: "translateY(25px)",
        }}
      >
        <FloatingObject amplitude={8}>
          <SunnySipBottle
            brandName={brief.brandName}
            scale={1.12}
            primaryColor={brief.palette.primary}
            secondaryColor={brief.palette.secondary}
            accentColor={brief.palette.accent}
            inkColor={brief.palette.ink}
          />
        </FloatingObject>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 680 }}>
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.94)",
              padding: "20px 30px",
              borderRadius: 24,
              border: `4px solid ${brief.palette.primary}`,
            }}
          >
            <KineticHeadline
              text={scene.callout || brief.mainMessage}
              startFrame={6}
              fontSize={isVertical ? 46 : 52}
              color={brief.palette.ink}
              accentColor={brief.palette.primary}
              align="left"
            />
          </div>
          {brief.verifiedFeatures.map((feat, i) => {
            const o = smootherstep(18 + i * 16, 36 + i * 16, frame);
            return (
              <div
                key={feat}
                style={{
                  opacity: o,
                  transform: `translateX(${(1 - o) * 36}px)`,
                  fontFamily: FONT_FAMILY,
                  fontSize: isVertical ? 26 : 24,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  backgroundColor: `${brief.palette.ink}E0`,
                  padding: "12px 22px",
                  borderRadius: 16,
                }}
              >
                • {feat}
              </div>
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
};

/** Scene 8 (45-51s): Brand moment — character and product share the frame. */
export const BrandMomentScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="whip"
      cameraXKeys={[
        [0, -25],
        [scene.durationFrames, 25],
      ]}
      cameraZoomKeys={[
        [0, 1.09],
        [scene.durationFrames, 1.0],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 20 : 60,
          transform: "translateY(80px)",
        }}
      >
        <CharacterIdle>
          <SunnyCharacter
            expression="smiling"
            gesture="hold"
            primaryColor={brief.palette.primary}
            accentColor={brief.palette.secondary}
            inkColor={brief.palette.ink}
          />
        </CharacterIdle>
        <FloatingObject amplitude={6}>
          <SunnySipBottle
            brandName={brief.brandName}
            scale={1.02}
            tiltDeg={-4}
            primaryColor={brief.palette.primary}
            secondaryColor={brief.palette.secondary}
            accentColor={brief.palette.accent}
            inkColor={brief.palette.ink}
          />
        </FloatingObject>
      </div>
    </SceneFrame>
  );
};

/** Scene 9 (51-56s): Brand lockup with SunnySip name, slogan, and sparkle burst. */
export const BrandLockupScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const enter = smootherstep(0, 20, frame);
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="zoom"
      cameraXKeys={[
        [0, -10],
        [scene.durationFrames, 10],
      ]}
      cameraZoomKeys={[
        [0, 1.0],
        [scene.durationFrames, 1.04],
      ]}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          opacity: enter,
          transform: `scale(${0.92 + 0.08 * enter + 0.015 * pulse})`,
        }}
      >
        <SparkleBurst startFrame={8} radius={240} color={brief.palette.secondary} />
        <SunnySipBottle
          brandName={brief.brandName}
          scale={0.92}
          primaryColor={brief.palette.primary}
          secondaryColor={brief.palette.secondary}
          accentColor={brief.palette.accent}
          inkColor={brief.palette.ink}
        />
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 76 : 88,
            fontWeight: 900,
            color: brief.palette.ink,
            backgroundColor: "rgba(255,255,255,0.92)",
            padding: "10px 44px",
            borderRadius: 28,
            border: `4px solid ${brief.palette.secondary}`,
          }}
        >
          {brief.brandName}
        </div>
        <KineticHeadline
          text={brief.mainMessage}
          startFrame={14}
          fontSize={isVertical ? 32 : 36}
          color={brief.palette.ink}
          accentColor={brief.palette.primary}
        />
      </div>
    </SceneFrame>
  );
};

/** Scene 10 (56-60s): Clean end card with editable CTA. */
export const EndCardScene: React.FC<SceneProps> = ({ brief, scene }) => {
  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      transition="zoom"
      cameraXKeys={[
        [0, 0],
        [scene.durationFrames, 0],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.03],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          backgroundColor: "rgba(255, 251, 235, 0.94)",
          padding: "44px 64px",
          borderRadius: 40,
          border: `5px solid ${brief.palette.primary}`,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
        }}
      >
        <CallToAction
          headline={brief.brandName}
          ctaText={brief.callToAction}
          notice={brief.sampleNotice}
          primaryColor={brief.palette.primary}
          secondaryColor={brief.palette.secondary}
          inkColor={brief.palette.ink}
        />
      </div>
    </SceneFrame>
  );
};
