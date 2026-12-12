import React from "react";
import { AbsoluteFill } from "remotion";

export type DepthPlane = "far" | "backMid" | "mainMid" | "foreground" | "overlay";

const DEPTH_SPEED: Record<DepthPlane, number> = {
  far: 0.15,
  backMid: 0.4,
  mainMid: 0.75,
  foreground: 1.18,
  overlay: 0,
};

export interface LayerProps {
  plane: DepthPlane;
  cameraX?: number;
  cameraY?: number;
  parallaxMultiplier?: number;
  scale?: number;
  zIndex?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const Layer: React.FC<LayerProps> = ({
  plane,
  cameraX = 0,
  cameraY = 0,
  parallaxMultiplier = 1,
  scale = 1,
  zIndex,
  style,
  children,
}) => {
  const speed = DEPTH_SPEED[plane] * parallaxMultiplier;
  const tx = -cameraX * speed;
  const ty = -cameraY * speed;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
        transformOrigin: "center center",
        zIndex,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
