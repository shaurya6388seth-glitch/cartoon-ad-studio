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
import { FONT_FAMILY } from "../config/theme";
import { crSplineClamped, smootherstep } from "../utils/motion";

interface SceneProps {
  brief: AdBrief;
  scene: SceneConfig;
}

/** Scene 1 (0-5s): Wide colorful environment; character enters; gentle push-in. */
export const HookScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const walkX = crSplineClamped(
    [
      [0, -480],
      [110, -80],
      [scene.durationFrames, -60],
    ],
    frame
  );
  const isWalking = frame < 110 ? 1 : 0;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      showBrandBadge
      cameraXKeys={[
        [0, -35],
        [scene.durationFrames, 35],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.08],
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
  const glowScale = 0.8 + 0.25 * Math.sin(frame * 0.08);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, -20],
        [scene.durationFrames, 40],
      ]}
      cameraZoomKeys={[
        [0, 1.04],
        [scene.durationFrames, 1.1],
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
        <div
          style={{
            width: 90,
            height: 90,
            borderRadius: 999,
            background: `radial-gradient(circle, ${brief.palette.secondary}, ${brief.palette.primary})`,
            boxShadow: `0 0 60px 24px ${brief.palette.secondary}AA`,
            transform: `scale(${glowScale})`,
          }}
        />
      </div>
    </SceneFrame>
  );
};

/** Scene 3 (11-17s): Camera pans across layered hills toward the product. */
export const CuriosityPanScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const charX = crSplineClamped(
    [
      [0, -320],
      [scene.durationFrames, 120],
    ],
    frame
  );

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, -90],
        [scene.durationFrames, 110],
      ]}
      cameraZoomKeys={[
        [0, 1.02],
        [scene.durationFrames, 1.06],
      ]}
    >
      <div style={{ transform: `translate(${charX}px, 145px)` }}>
        <SunnyCharacter
          expression="happy"
          gesture="point"
          walkSpeed={1.1}
          primaryColor={brief.palette.primary}
          accentColor={brief.palette.secondary}
          inkColor={brief.palette.ink}
        />
      </div>
    </SceneFrame>
  );
};

/** Scene 4 (17-24s): Product reveal with spring entrance & multi-rate parallax. */
export const ProductRevealScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const halo = smootherstep(10, 45, frame);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, -30],
        [scene.durationFrames, 30],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.1],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: "translateY(40px)",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 340,
            height: 340,
            borderRadius: 999,
            background: `radial-gradient(circle, ${brief.palette.secondary}99, transparent 70%)`,
            transform: `scale(${halo})`,
          }}
        />
        <ProductReveal startFrame={8}>
          <FloatingObject>
            <SunnySipBottle
              brandName={brief.brandName}
              scale={1.15}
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

/** Scene 5 (24-31s): Product close-up with 2.5D layered tilt & label sweep. */
export const ProductCloseupScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const tilt = Math.sin((frame / 45) * Math.PI) * 6;
  const spinOffset = Math.sin((frame / 60) * Math.PI) * 14;
  const badgeOpacity = smootherstep(18, 36, frame);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, 20],
        [scene.durationFrames, -20],
      ]}
      cameraZoomKeys={[
        [0, 1.04],
        [scene.durationFrames, 1.15],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: "translateY(25px)",
        }}
      >
        <SunnySipBottle
          brandName={brief.brandName}
          scale={1.35}
          tiltDeg={tilt}
          spinOffset={spinOffset}
          primaryColor={brief.palette.primary}
          secondaryColor={brief.palette.secondary}
          accentColor={brief.palette.accent}
          inkColor={brief.palette.ink}
        />
        {scene.callout ? (
          <div
            style={{
              opacity: badgeOpacity,
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize: 30,
              color: brief.palette.ink,
              backgroundColor: "#FFFBEB",
              padding: "10px 26px",
              borderRadius: 999,
              border: `3px solid ${brief.palette.primary}`,
            }}
          >
            {scene.callout}
          </div>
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
      cameraXKeys={[
        [0, -25],
        [scene.durationFrames, 25],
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
        <CharacterGesture startFrame={12}>
          <SunnyCharacter
            expression="amazed"
            gesture="wave"
            primaryColor={brief.palette.primary}
            accentColor={brief.palette.secondary}
            inkColor={brief.palette.ink}
          />
        </CharacterGesture>
        <FloatingObject amplitude={6}>
          <SunnySipBottle
            brandName={brief.brandName}
            scale={0.95}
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

/** Scene 7 (38-45s): Visual feature moment with neutral editable copy & callouts. */
export const FeatureMomentScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, 30],
        [scene.durationFrames, -30],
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
        <FloatingObject amplitude={7}>
          <SunnySipBottle
            brandName={brief.brandName}
            scale={1.08}
            primaryColor={brief.palette.primary}
            secondaryColor={brief.palette.secondary}
            accentColor={brief.palette.accent}
            inkColor={brief.palette.ink}
          />
        </FloatingObject>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: isVertical ? 48 : 54,
              fontWeight: 900,
              color: brief.palette.ink,
              backgroundColor: "rgba(255,255,255,0.92)",
              padding: "18px 28px",
              borderRadius: 24,
              border: `4px solid ${brief.palette.primary}`,
            }}
          >
            {scene.callout || brief.mainMessage}
          </div>
          {brief.verifiedFeatures.map((feat, i) => {
            const o = smootherstep(15 + i * 16, 35 + i * 16, frame);
            return (
              <div
                key={feat}
                style={{
                  opacity: o,
                  transform: `translateX(${(1 - o) * 30}px)`,
                  fontFamily: FONT_FAMILY,
                  fontSize: isVertical ? 26 : 24,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  backgroundColor: `${brief.palette.ink}DD`,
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
      cameraXKeys={[
        [0, -20],
        [scene.durationFrames, 20],
      ]}
      cameraZoomKeys={[
        [0, 1.08],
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
            scale={1.0}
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

/** Scene 9 (51-56s): Brand lockup with SunnySip name and slogan. */
export const BrandLockupScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const enter = smootherstep(0, 22, frame);

  return (
    <SceneFrame
      brief={brief}
      durationInFrames={scene.durationFrames}
      caption={scene.caption}
      cameraXKeys={[
        [0, -10],
        [scene.durationFrames, 10],
      ]}
      cameraZoomKeys={[
        [0, 1.0],
        [scene.durationFrames, 1.03],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          opacity: enter,
          transform: `scale(${0.92 + 0.08 * enter})`,
        }}
      >
        <SunnySipBottle
          brandName={brief.brandName}
          scale={0.9}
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
            backgroundColor: "rgba(255,255,255,0.9)",
            padding: "10px 44px",
            borderRadius: 28,
            border: `4px solid ${brief.palette.secondary}`,
          }}
        >
          {brief.brandName}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 32 : 36,
            fontWeight: 800,
            color: brief.palette.ink,
          }}
        >
          {brief.mainMessage}
        </div>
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
      cameraXKeys={[
        [0, 0],
        [scene.durationFrames, 0],
      ]}
      cameraZoomKeys={[
        [0, 1],
        [scene.durationFrames, 1.02],
      ]}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          backgroundColor: "rgba(255, 251, 235, 0.92)",
          padding: "44px 64px",
          borderRadius: 40,
          border: `5px solid ${brief.palette.primary}`,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.18)",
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
