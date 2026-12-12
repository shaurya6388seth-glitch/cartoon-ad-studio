import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clampedInterpolate, smootherstep } from "../../utils/motion";

export interface CameraMoveProps {
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  fromZoom?: number;
  toZoom?: number;
  durationInFrames: number;
  children: React.ReactNode;
}

export const CameraMove: React.FC<CameraMoveProps> = ({
  fromX = 0,
  toX = 0,
  fromY = 0,
  toY = 0,
  fromZoom = 1,
  toZoom = 1,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const t = smootherstep(0, Math.max(1, durationInFrames), frame);
  const x = fromX + (toX - fromX) * t;
  const y = fromY + (toY - fromY) * t;
  const zoom = fromZoom + (toZoom - fromZoom) * t;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${zoom})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const CameraPushIn: React.FC<{
  fromZoom?: number;
  toZoom?: number;
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ fromZoom = 1, toZoom = 1.08, durationInFrames, children }) => (
  <CameraMove fromZoom={fromZoom} toZoom={toZoom} durationInFrames={durationInFrames}>
    {children}
  </CameraMove>
);

export const CameraPan: React.FC<{
  fromX?: number;
  toX?: number;
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ fromX = 40, toX = -40, durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const x = clampedInterpolate(frame, [0, Math.max(1, durationInFrames)], [fromX, toX]);
  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, 0, 0)`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
