import React from "react";
import { AbsoluteFill } from "remotion";

export interface ParallaxSceneProps {
  backgroundColor?: string;
  children: React.ReactNode;
}

export const ParallaxScene: React.FC<ParallaxSceneProps> = ({
  backgroundColor = "#38BDF8",
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
