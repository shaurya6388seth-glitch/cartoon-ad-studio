import React from "react";
import { useCurrentFrame } from "remotion";
import { springFollow } from "../../utils/motion";

export interface SunnySipBottleProps {
  brandName?: string;
  scale?: number;
  tiltDeg?: number;
  spinOffset?: number;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  inkColor?: string;
}

export const SunnySipBottle: React.FC<SunnySipBottleProps> = ({
  brandName = "SunnySip",
  scale = 1,
  tiltDeg = 0,
  spinOffset = 0,
  primaryColor = "#F97316",
  secondaryColor = "#FACC15",
  accentColor = "#EC4899",
  inkColor = "#1E293B",
}) => {
  return (
    <svg
      width={220}
      height={380}
      viewBox="0 0 220 380"
      style={{
        transform: `scale(${scale}) rotate(${tiltDeg}deg)`,
        overflow: "visible",
      }}
    >
      <defs>
        <linearGradient id="sunnysip-liquid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={secondaryColor} />
          <stop offset="55%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={accentColor} />
        </linearGradient>
        <clipPath id="bottle-clip">
          <path d="M 80 76 L 140 76 L 154 120 Q 162 140 162 170 L 162 328 Q 162 350 138 350 L 82 350 Q 58 350 58 328 L 58 170 Q 58 140 66 120 Z" />
        </clipPath>
      </defs>

      {/* Drop shadow */}
      <ellipse cx={110} cy={362} rx={58} ry={12} fill="rgba(15, 23, 42, 0.2)" />

      {/* Bottle Cap */}
      <rect x={78} y={34} width={64} height={32} rx={10} fill={accentColor} stroke={inkColor} strokeWidth={4.5} />
      <rect x={84} y={64} width={52} height={14} rx={5} fill="#FFFFFF" stroke={inkColor} strokeWidth={4} />

      {/* Bottle Body */}
      <path
        d="M 80 76 L 140 76 L 154 120 Q 162 140 162 170 L 162 328 Q 162 350 138 350 L 82 350 Q 58 350 58 328 L 58 170 Q 58 140 66 120 Z"
        fill="url(#sunnysip-liquid)"
        stroke={inkColor}
        strokeWidth={5}
      />

      {/* 2.5D Layered Label Wrap (shifts horizontally with spinOffset) */}
      <g clipPath="url(#bottle-clip)">
        <g transform={`translate(${spinOffset}, 0)`}>
          <rect x={40} y={176} width={140} height={106} fill="#FFFBEB" stroke={inkColor} strokeWidth={3.5} />
          <circle cx={110} cy={214} r={24} fill={secondaryColor} stroke={primaryColor} strokeWidth={3} />
          <text
            x={110}
            y={258}
            textAnchor="middle"
            fontFamily="Nunito, sans-serif"
            fontWeight="900"
            fontSize="21"
            fill={inkColor}
          >
            {brandName}
          </text>
        </g>

        {/* Glossy specular highlight */}
        <rect
          x={70 + spinOffset * 0.25}
          y={104}
          width={14}
          height={220}
          rx={7}
          fill="#FFFFFF"
          opacity={0.38}
        />
      </g>

      {/* Cute sparkle droplets */}
      <circle cx={146} cy={138} r={5} fill="#FFFFFF" opacity={0.7} />
      <circle cx={152} cy={154} r={3.5} fill="#FFFFFF" opacity={0.6} />
    </svg>
  );
};

export const ProductReveal: React.FC<{
  startFrame?: number;
  children: React.ReactNode;
}> = ({ startFrame = 0, children }) => {
  const frame = useCurrentFrame();
  const s = springFollow(frame, startFrame, 0.2, 1, 0.16, 0.72);
  const y = (1 - s) * 90;
  return (
    <div style={{ transform: `translateY(${y}px) scale(${s})` }}>{children}</div>
  );
};

export const FloatingObject: React.FC<{
  amplitude?: number;
  speed?: number;
  children: React.ReactNode;
}> = ({ amplitude = 8, speed = 0.09, children }) => {
  const frame = useCurrentFrame();
  const y = Math.sin(frame * speed) * amplitude;
  return <div style={{ transform: `translateY(${y}px)` }}>{children}</div>;
};
