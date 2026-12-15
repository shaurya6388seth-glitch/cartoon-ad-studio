import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clampedInterpolate, smootherstep } from "../../utils/motion";
import { CameraMovePreset } from "../../config/briefSchema";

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

export interface StageProps {
  durationInFrames: number;
  move?: CameraMovePreset;
  beatFrames?: readonly number[];
  children: React.ReactNode;
}

export const Stage: React.FC<StageProps> = ({
  durationInFrames,
  move = "push-in",
  beatFrames = [],
  children,
}) => {
  const frame = useCurrentFrame();
  const safeDur = Math.max(1, durationInFrames);

  let scale = 1;
  let tx = 0;

  if (move === "push-in") {
    scale = interpolate(frame, [0, safeDur], [1.0, 1.07], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    });
  } else if (move === "pull-back") {
    scale = interpolate(frame, [0, safeDur], [1.08, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    });
  } else if (move === "whip-left") {
    tx = interpolate(frame, [0, 8], [180, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  } else if (move === "whip-right") {
    tx = interpolate(frame, [0, 8], [-180, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  } else if (move === "dolly-pan") {
    tx = interpolate(frame, [0, safeDur], [32, -32], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  let beatBoost = 0;
  for (const bf of beatFrames) {
    const dt = frame - bf;
    if (dt >= 0 && dt < 10) {
      beatBoost = Math.max(beatBoost, Math.exp(-dt * 0.45) * 0.04);
    }
  }
  if (move === "beat-punch" && beatFrames.length === 0) {
    const mod = frame % 15;
    beatBoost = Math.exp(-mod * 0.4) * 0.03;
  }

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${tx}px, 0, 0) scale(${scale + beatBoost})`,
        transformOrigin: "center center",
        willChange: "transform",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
