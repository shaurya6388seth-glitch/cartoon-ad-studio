import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../../config/theme";
import { smootherstep, springFollow } from "../../utils/motion";

export interface KineticHeadlineProps {
  text: string;
  startFrame?: number;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  align?: "left" | "center";
}

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  text,
  startFrame = 4,
  fontSize = 54,
  color = "#1E293B",
  accentColor = "#F97316",
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        gap: "10px 14px",
        fontFamily: FONT_FAMILY,
        fontSize,
        fontWeight: 900,
        lineHeight: 1.12,
      }}
    >
      {words.map((word, idx) => {
        const delay = startFrame + idx * 4;
        const s = springFollow(frame, delay, 0.35, 1, 0.22, 0.68);
        const opacity = smootherstep(delay, delay + 6, frame);
        const y = (1 - opacity) * 24;
        const isLast = idx === words.length - 1;
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: "inline-block",
              opacity,
              color: isLast ? accentColor : color,
              transform: `translateY(${y}px) scale(${s})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const AnimatedCallout: React.FC<{
  text: string;
  startFrame?: number;
  primaryColor?: string;
  inkColor?: string;
}> = ({ text, startFrame = 10, primaryColor = "#F97316", inkColor = "#1E293B" }) => {
  const frame = useCurrentFrame();
  const s = springFollow(frame, startFrame, 0.2, 1, 0.2, 0.68);
  const opacity = smootherstep(startFrame, startFrame + 8, frame);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${s}) rotate(${(1 - s) * -6}deg)`,
        fontFamily: FONT_FAMILY,
        fontWeight: 900,
        fontSize: 32,
        color: "#FFFFFF",
        background: `linear-gradient(135deg, ${primaryColor}, #FB7185)`,
        padding: "12px 30px",
        borderRadius: 999,
        border: `4px solid ${inkColor}`,
        boxShadow: "0 12px 28px rgba(15, 23, 42, 0.22)",
      }}
    >
      {text}
    </div>
  );
};
