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
import { crSplineClamped } from "../utils/motion";

export interface SceneFrameProps {
  brief: AdBrief;
  durationInFrames: number;
  caption: string;
  cameraXKeys?: ReadonlyArray<readonly [number, number]>;
  cameraZoomKeys?: ReadonlyArray<readonly [number, number]>;
  showBrandBadge?: boolean;
  children: React.ReactNode;
}

export const SceneFrame: React.FC<SceneFrameProps> = ({
  brief,
  durationInFrames,
  caption,
  cameraXKeys = [
    [0, -25],
    [durationInFrames, 25],
  ],
  cameraZoomKeys = [
    [0, 1],
    [durationInFrames, 1.06],
  ],
  showBrandBadge = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const camX = crSplineClamped(cameraXKeys, frame);
  const camZoom = crSplineClamped(cameraZoomKeys, frame);

  return (
    <ParallaxScene backgroundColor={brief.palette.skyTop}>
      <FadeTransition durationInFrames={durationInFrames}>
        <AbsoluteFill
          style={{
            transform: `scale(${camZoom})`,
            transformOrigin: "center center",
          }}
        >
          {/* Plane 1: Far Background */}
          <Layer plane="far" cameraX={camX}>
            <SkyLayer palette={brief.palette} />
          </Layer>

          {/* Plane 2: Back Midground */}
          <Layer plane="backMid" cameraX={camX}>
            <FarHillsLayer palette={brief.palette} />
          </Layer>

          {/* Plane 3: Main Midground (scenery + stage) */}
          <Layer plane="mainMid" cameraX={camX}>
            <MidHillsAndTreesLayer palette={brief.palette} />
          </Layer>

          {/* Plane 3b: Main Character & Product Stage */}
          <Layer plane="mainMid" cameraX={camX}>
            <AbsoluteFill
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingBottom: isVertical ? 140 : 60,
              }}
            >
              {children}
            </AbsoluteFill>
          </Layer>

          {/* Plane 4: Foreground */}
          <Layer plane="foreground" cameraX={camX}>
            <ForegroundFoliageLayer palette={brief.palette} />
          </Layer>
        </AbsoluteFill>

        {/* Plane 5: Overlay */}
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
      </FadeTransition>
    </ParallaxScene>
  );
};
