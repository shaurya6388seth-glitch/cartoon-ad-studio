import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY, SAFE_AREA } from "../../config/theme";
import { smootherstep } from "../../utils/motion";

export interface CaptionProps {
  text: string;
  show?: boolean;
  inkColor?: string;
}

export const Caption: React.FC<CaptionProps> = ({
  text,
  show = true,
  inkColor = "#1E293B",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!show || !text) return null;

  const isVertical = height > width;
  const bottom = isVertical ? SAFE_AREA.vertical.bottom - 30 : SAFE_AREA.landscape.vertical;
  const opacity = smootherstep(0, 10, frame);

  return (
    <div
      style={{
        position: "absolute",
        left: isVertical ? SAFE_AREA.vertical.horizontal : SAFE_AREA.landscape.horizontal,
        right: isVertical ? SAFE_AREA.vertical.horizontal : SAFE_AREA.landscape.horizontal,
        bottom,
        display: "flex",
        justifyContent: "center",
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: isVertical ? 38 : 34,
          fontWeight: 800,
          color: "#FFFFFF",
          backgroundColor: `${inkColor}CC`,
          padding: "14px 28px",
          borderRadius: 18,
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(15, 23, 42, 0.25)",
          border: "2px solid rgba(255,255,255,0.22)",
          maxWidth: isVertical ? 880 : 1200,
          lineHeight: 1.25,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const LowerThird: React.FC<{
  title: string;
  subtitle?: string;
  accentColor?: string;
}> = ({ title, subtitle, accentColor = "#F97316" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const enter = smootherstep(4, 18, frame);

  return (
    <div
      style={{
        position: "absolute",
        top: isVertical ? SAFE_AREA.vertical.top : SAFE_AREA.landscape.vertical,
        left: isVertical ? SAFE_AREA.vertical.horizontal : SAFE_AREA.landscape.horizontal,
        transform: `translateY(${(1 - enter) * -16}px)`,
        opacity: enter,
        display: "flex",
        alignItems: "center",
        gap: 12,
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        padding: "10px 20px",
        borderRadius: 999,
        boxShadow: "0 8px 20px rgba(15,23,42,0.12)",
      }}
    >
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: 999,
          backgroundColor: accentColor,
          display: "inline-block",
        }}
      />
      <span
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: isVertical ? 22 : 20,
          color: "#1E293B",
        }}
      >
        {title}
      </span>
      {subtitle ? (
        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 600,
            fontSize: isVertical ? 20 : 18,
            color: "#475569",
          }}
        >
          • {subtitle}
        </span>
      ) : null}
    </div>
  );
};

export const CallToAction: React.FC<{
  headline: string;
  ctaText: string;
  notice?: string;
  primaryColor?: string;
  secondaryColor?: string;
  inkColor?: string;
}> = ({
  headline,
  ctaText,
  notice,
  primaryColor = "#F97316",
  secondaryColor = "#FACC15",
  inkColor = "#1E293B",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const scale = 0.9 + 0.1 * smootherstep(0, 18, frame);
  const pulse = 1 + 0.025 * Math.sin((frame / 30) * Math.PI * 2);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: isVertical ? 28 : 22,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: isVertical ? 64 : 74,
          fontWeight: 900,
          color: inkColor,
          textAlign: "center",
          lineHeight: 1.1,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: isVertical ? 40 : 42,
          fontWeight: 900,
          color: "#FFFFFF",
          background: `linear-gradient(135deg, ${primaryColor}, #FB7185)`,
          padding: isVertical ? "22px 48px" : "22px 56px",
          borderRadius: 999,
          boxShadow: `0 16px 36px ${primaryColor}55`,
          border: `4px solid ${secondaryColor}`,
          transform: `scale(${pulse})`,
        }}
      >
        {ctaText}
      </div>
      {notice ? (
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: isVertical ? 22 : 20,
            fontWeight: 700,
            color: "#475569",
            backgroundColor: "rgba(255,255,255,0.8)",
            padding: "8px 18px",
            borderRadius: 999,
          }}
        >
          {notice}
        </div>
      ) : null}
    </div>
  );
};
