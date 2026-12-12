import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { smootherstep } from "../../utils/motion";

export interface DynamicTransitionProps {
  durationInFrames: number;
  transitionFrames?: number;
  direction?: "left" | "right";
  children: React.ReactNode;
}

/**
 * Punchy commercial whip-pan & scale-settle transition.
 */
export const WhipWipeTransition: React.FC<DynamicTransitionProps> = ({
  durationInFrames,
  transitionFrames = 10,
  direction = "left",
  children,
}) => {
  const frame = useCurrentFrame();
  const enter = smootherstep(0, transitionFrames, frame);
  const exit = smootherstep(durationInFrames - transitionFrames, durationInFrames, frame);
  const sign = direction === "left" ? 1 : -1;

  const tx = (1 - enter) * 140 * sign - exit * 120 * sign;
  const scale = 1.06 - 0.06 * enter + exit * 0.04;
  const opacity = Math.min(smootherstep(0, 6, frame), 1 - smootherstep(durationInFrames - 6, durationInFrames, frame));

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translate3d(${tx}px, 0, 0) scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const ZoomCutTransition: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const enter = smootherstep(0, 8, frame);
  const exit = smootherstep(durationInFrames - 8, durationInFrames, frame);
  const scale = 0.92 + 0.08 * enter + exit * 0.08;
  const opacity = Math.min(enter, 1 - exit);

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
