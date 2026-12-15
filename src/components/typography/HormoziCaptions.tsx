import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../../config/theme";
import { WordTimestamp } from "../../config/briefSchema";
import { SPRING_PRESETS } from "../motion/MotionPrimitives";

export interface HormoziCaptionsProps {
  text: string;
  words?: WordTimestamp[];
  durationFrames: number;
  highlightColor?: string;
  textColor?: string;
  strokeColor?: string;
  wordsPerChunk?: number;
  show?: boolean;
}

function synthesizeWordTimings(
  text: string,
  durationMs: number
): WordTimestamp[] {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const totalChars = tokens.reduce((s, w) => s + Math.max(2, w.length), 0);
  const usableMs = Math.max(300, durationMs * 0.92);
  let cursor = durationMs * 0.04;
  return tokens.map((word) => {
    const share = (Math.max(2, word.length) / totalChars) * usableMs;
    const item = { word, startMs: cursor, endMs: cursor + share };
    cursor += share;
    return item;
  });
}

export const HormoziCaptions: React.FC<HormoziCaptionsProps> = ({
  text,
  words,
  durationFrames,
  highlightColor = "#FACC15",
  textColor = "#FFFFFF",
  strokeColor = "#0F172A",
  wordsPerChunk = 4,
  show = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!show) return null;

  const durationMs = (durationFrames / Math.max(1, fps)) * 1000;
  const timeline =
    words && words.length > 0 ? words : synthesizeWordTimings(text, durationMs);
  if (timeline.length === 0) return null;

  const nowMs = (frame / Math.max(1, fps)) * 1000;
  let activeIdx = timeline.findIndex(
    (w) => nowMs >= w.startMs && nowMs < w.endMs
  );
  if (activeIdx === -1) {
    activeIdx = nowMs < timeline[0].startMs ? 0 : timeline.length - 1;
  }

  const chunkIndex = Math.floor(activeIdx / wordsPerChunk);
  const chunkStart = chunkIndex * wordsPerChunk;
  const chunk = timeline.slice(chunkStart, chunkStart + wordsPerChunk);

  const isVertical = height > width;
  const isSquareOr45 = Math.abs(width - height) <= 300;
  const bottomOffset = isVertical ? 230 : isSquareOr45 ? 110 : 72;
  const fontSize = isVertical ? 60 : isSquareOr45 ? 48 : 46;

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px 16px",
          padding: "14px 28px",
          borderRadius: 20,
          backgroundColor: "rgba(9, 13, 28, 0.72)",
          backdropFilter: "blur(6px)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.45)",
          maxWidth: isVertical ? 940 : 1280,
        }}
      >
        {chunk.map((item, i) => {
          const globalIdx = chunkStart + i;
          const isActive = globalIdx === activeIdx;
          const wordStartFrame = Math.floor((item.startMs / 1000) * fps);
          const pop = isActive
            ? spring({
                frame: Math.max(0, frame - wordStartFrame),
                fps,
                config: SPRING_PRESETS.bouncy,
              })
            : 0;
          const scale = isActive ? 1 + 0.14 * pop : 1;
          return (
            <span
              key={`${item.word}-${globalIdx}`}
              style={{
                fontFamily: FONT_FAMILY,
                fontSize,
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                color: isActive ? highlightColor : textColor,
                textShadow: `0 4px 0 ${strokeColor}, 0 8px 20px rgba(0,0,0,0.65)`,
                transform: `scale(${scale})`,
                display: "inline-block",
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
