import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AdBrief } from "../config/adConfig";
import { Layer } from "../components/parallax/Layer";
import { ParallaxScene } from "../components/parallax/ParallaxScene";
import {
  FarHillsLayer,
  ForegroundFoliageLayer,
  MidHillsAndTreesLayer,
  SkyLayer,
} from "../components/backgrounds/SceneryLayers";
import { Caption, LowerThird } from "../components/typography/Typography";
import { FadeTransition } from "../components/transitions/Transitions";
import {
  WhipWipeTransition,
  ZoomCutTransition,
} from "../components/transitions/DynamicTransitions";
import { FloatingOrbs } from "../components/vfx/ParticleEffects";
import { crSplineClamped } from "../utils/motion";

export interface SceneFrameProps {
  brief: AdBrief;
  durationInFrames: number;
  caption: string;
  transition?: "fade" | "whip" | "zoom";
  cameraXKeys?: ReadonlyArray<readonly [number, number]>;
  cameraZoomKeys?: ReadonlyArray<readonly [number, number]>;
  showBrandBadge?: boolean;
  children: React.ReactNode;
}

export const SceneFrame: React.FC<SceneFrameProps> = ({
  brief,
  durationInFrames,
  caption,
  transition = "whip",
  cameraXKeys = [
    [0, -25],
    [durationInFrames, 25],
  ],
  cameraZoomKeys = [
    [0, 1],
    [durationInFrames, 1.07],
  ],
  showBrandBadge = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const camX = crSplineClamped(cameraXKeys, frame);
  const camZoom = crSplineClamped(cameraZoomKeys, frame);

  const inner = (
    <>
      <AbsoluteFill
        style={{
          transform: `scale(${camZoom})`,
          transformOrigin: "center center",
        }}
      >
        <Layer plane="far" cameraX={camX}>
          <SkyLayer palette={brief.palette} />
        </Layer>
        <Layer plane="backMid" cameraX={camX}>
          <FarHillsLayer palette={brief.palette} />
        </Layer>
        <Layer plane="mainMid" cameraX={camX}>
          <MidHillsAndTreesLayer palette={brief.palette} />
        </Layer>
        <Layer plane="mainMid" cameraX={camX}>
          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: isVertical ? 140 : 60,
            }}
          >
            <FloatingOrbs colorA={brief.palette.secondary} colorB={brief.palette.accent} />
            {children}
          </AbsoluteFill>
        </Layer>
        <Layer plane="foreground" cameraX={camX}>
          <ForegroundFoliageLayer palette={brief.palette} />
        </Layer>
      </AbsoluteFill>

      <Layer plane="overlay">
        {showBrandBadge ? (
          <LowerThird
            title={brief.brandName}
            subtitle={brief.sampleNotice}
            accentColor={brief.palette.primary}
          />
        ) : null}
        <Caption
          text={caption}
          show={brief.showCaptions}
          inkColor={brief.palette.ink}
        />
      </Layer>
    </>
  );

  return (
    <ParallaxScene backgroundColor={brief.palette.skyTop}>
      {transition === "zoom" ? (
        <ZoomCutTransition durationInFrames={durationInFrames}>
          {inner}
        </ZoomCutTransition>
      ) : transition === "fade" ? (
        <FadeTransition durationInFrames={durationInFrames}>
          {inner}
        </FadeTransition>
      ) : (
        <WhipWipeTransition durationInFrames={durationInFrames}>
          {inner}
        </WhipWipeTransition>
      )}
    </ParallaxScene>
  );
};
