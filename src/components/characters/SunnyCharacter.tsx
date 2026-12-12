import React from "react";
import { useCurrentFrame } from "remotion";
import { springFollow } from "../../utils/motion";

export type CharacterExpression = "curious" | "happy" | "amazed" | "smiling";
export type CharacterGestureType = "idle" | "wave" | "point" | "hold";

export interface SunnyCharacterProps {
  expression?: CharacterExpression;
  gesture?: CharacterGestureType;
  walkSpeed?: number;
  scale?: number;
  flipX?: boolean;
  primaryColor?: string;
  accentColor?: string;
  inkColor?: string;
}

export const SunnyCharacter: React.FC<SunnyCharacterProps> = ({
  expression = "happy",
  gesture = "idle",
  walkSpeed = 0,
  scale = 1,
  flipX = false,
  primaryColor = "#F97316",
  accentColor = "#FACC15",
  inkColor = "#1E293B",
}) => {
  const frame = useCurrentFrame();

  // Deterministic idle breathing
  const breathY = Math.sin((frame / 30) * Math.PI * 1.4) * 3.5;

  // Deterministic blink every ~96 frames for 5 frames
  const blinkCycle = frame % 96;
  const isBlinking = blinkCycle >= 88 && blinkCycle <= 92;
  const eyeScaleY = isBlinking ? 0.12 : 1;

  // Walk cycle leg swing
  const walkSwing = walkSpeed > 0 ? Math.sin(frame * 0.35 * walkSpeed) * 16 : 0;
  const walkBob = walkSpeed > 0 ? Math.abs(Math.sin(frame * 0.35 * walkSpeed)) * 6 : 0;

  // Gesture arm angles
  const waveAngle =
    gesture === "wave" ? -125 + Math.sin(frame * 0.45) * 22 : gesture === "point" ? -68 : gesture === "hold" ? -38 : 14;
  const leftArmAngle = gesture === "hold" ? 36 : -14 - walkSwing * 0.5;

  const mouthPath =
    expression === "amazed"
      ? "M 138 112 A 10 12 0 1 0 158 112 A 10 12 0 1 0 138 112 Z"
      : expression === "curious"
      ? "M 140 112 Q 148 109 156 113"
      : "M 134 108 Q 148 122 162 108";

  return (
    <svg
      width={300}
      height={360}
      viewBox="0 0 300 360"
      style={{
        transform: `scale(${flipX ? -scale : scale}, ${scale}) translateY(${-(breathY + walkBob)}px)`,
        overflow: "visible",
      }}
    >
      {/* Ground shadow */}
      <ellipse cx={150} cy={340 + walkBob} rx={64} ry={14} fill="rgba(15, 23, 42, 0.18)" />

      {/* Left Leg */}
      <g transform={`translate(128, 255) rotate(${walkSwing})`}>
        <rect x={-10} y={0} width={20} height={66} rx={10} fill="#334155" stroke={inkColor} strokeWidth={4} />
        <ellipse cx={4} cy={68} rx={18} ry={10} fill={primaryColor} stroke={inkColor} strokeWidth={4} />
      </g>

      {/* Right Leg */}
      <g transform={`translate(172, 255) rotate(${-walkSwing})`}>
        <rect x={-10} y={0} width={20} height={66} rx={10} fill="#334155" stroke={inkColor} strokeWidth={4} />
        <ellipse cx={4} cy={68} rx={18} ry={10} fill={primaryColor} stroke={inkColor} strokeWidth={4} />
      </g>

      {/* Left Arm */}
      <g transform={`translate(95, 178) rotate(${leftArmAngle})`}>
        <rect x={-10} y={0} width={20} height={74} rx={10} fill={accentColor} stroke={inkColor} strokeWidth={4} />
        <circle cx={0} cy={74} r={12} fill="#FDBA74" stroke={inkColor} strokeWidth={4} />
      </g>

      {/* Torso */}
      <rect
        x={96}
        y={152}
        width={108}
        height={114}
        rx={46}
        fill={primaryColor}
        stroke={inkColor}
        strokeWidth={4.5}
      />
      {/* Jacket stripe */}
      <path d="M 104 210 Q 150 226 196 210" fill="none" stroke={accentColor} strokeWidth={10} strokeLinecap="round" />

      {/* Right Arm (gesture arm) */}
      <g transform={`translate(205, 178) rotate(${waveAngle})`}>
        <rect x={-10} y={0} width={20} height={76} rx={10} fill={accentColor} stroke={inkColor} strokeWidth={4} />
        <circle cx={0} cy={76} r={12} fill="#FDBA74" stroke={inkColor} strokeWidth={4} />
      </g>

      {/* Head */}
      <g transform={`translate(0, ${breathY * 0.4})`}>
        <circle cx={150} cy={95} r={58} fill="#FFEDD5" stroke={inkColor} strokeWidth={4.5} />
        {/* Hair tuft */}
        <path
          d="M 118 46 Q 135 20 156 38 Q 175 18 186 48 Q 162 42 118 46 Z"
          fill={inkColor}
        />
        {/* Cheeks */}
        <ellipse cx={116} cy={104} rx={10} ry={6} fill="#FB7185" opacity={0.45} />
        <ellipse cx={184} cy={104} rx={10} ry={6} fill="#FB7185" opacity={0.45} />

        {/* Eyes */}
        <g transform={`translate(130, 88) scale(1, ${eyeScaleY})`}>
          <ellipse cx={0} cy={0} rx={8} ry={11} fill={inkColor} />
          <circle cx={3} cy={-3} r={3} fill="#FFFFFF" />
        </g>
        <g transform={`translate(170, 88) scale(1, ${eyeScaleY})`}>
          <ellipse cx={0} cy={0} rx={8} ry={11} fill={inkColor} />
          <circle cx={3} cy={-3} r={3} fill="#FFFFFF" />
        </g>

        {/* Eyebrows */}
        <path
          d={expression === "curious" ? "M 118 70 Q 130 62 142 70" : "M 118 72 Q 130 66 142 72"}
          fill="none"
          stroke={inkColor}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d={expression === "curious" ? "M 158 67 Q 170 59 182 67" : "M 158 72 Q 170 66 182 72"}
          fill="none"
          stroke={inkColor}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Mouth */}
        <path
          d={mouthPath}
          fill={expression === "amazed" ? "#FB7185" : "none"}
          stroke={inkColor}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export const CharacterIdle: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const y = Math.sin(frame * 0.1) * 3;
  return <div style={{ transform: `translateY(${y}px)` }}>{children}</div>;
};

export const CharacterBlink: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

export const CharacterGesture: React.FC<{
  startFrame: number;
  children: React.ReactNode;
}> = ({ startFrame, children }) => {
  const frame = useCurrentFrame();
  const scale = springFollow(frame, startFrame, 0.94, 1, 0.18, 0.7);
  return <div style={{ transform: `scale(${scale})` }}>{children}</div>;
};
