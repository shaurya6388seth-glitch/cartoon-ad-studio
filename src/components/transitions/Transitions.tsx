import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { smootherstep } from "../../utils/motion";

export interface TransitionProps {
  durationInFrames: number;
  fadeFrames?: number;
  children: React.ReactNode;
}

export const FadeTransition: React.FC<TransitionProps> = ({
  durationInFrames,
  fadeFrames = 12,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = smootherstep(0, fadeFrames, frame);
  const fadeOut = 1 - smootherstep(durationInFrames - fadeFrames, durationInFrames, frame);
  const opacity = Math.min(fadeIn, fadeOut);

  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const SlideTransition: React.FC<
  TransitionProps & { direction?: "left" | "right"; distance?: number }
> = ({ durationInFrames, fadeFrames = 14, direction = "left", distance = 80, children }) => {
  const frame = useCurrentFrame();
  const enter = smootherstep(0, fadeFrames, frame);
  const sign = direction === "left" ? 1 : -1;
  const tx = (1 - enter) * distance * sign;
  const fadeOut = 1 - smootherstep(durationInFrames - fadeFrames, durationInFrames, frame);

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(enter, fadeOut),
        transform: `translate3d(${tx}px, 0, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
