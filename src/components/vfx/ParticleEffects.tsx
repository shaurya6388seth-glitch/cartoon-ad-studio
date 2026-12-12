import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp01, smootherstep } from "../../utils/motion";

export const SparkleBurst: React.FC<{
  startFrame?: number;
  count?: number;
  radius?: number;
  color?: string;
}> = ({ startFrame = 8, count = 12, radius = 190, color = "#FDE047" }) => {
  const frame = useCurrentFrame();
  const t = clamp01((frame - startFrame) / 28);
  if (t <= 0 || t >= 1) return null;
  const opacity = 1 - smootherstep(0.55, 1, t);

  return (
    <svg
      width={radius * 2.4}
      height={radius * 2.4}
      viewBox={`${-radius * 1.2} ${-radius * 1.2} ${radius * 2.4} ${radius * 2.4}`}
      style={{ position: "absolute", pointerEvents: "none", opacity }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.2;
        const dist = (0.25 + 0.75 * Math.sqrt(t)) * radius;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist;
        const r = (1 - t * 0.5) * (i % 2 === 0 ? 11 : 7);
        return (
          <g key={i} transform={`translate(${x}, ${y}) rotate(${t * 90 + i * 30})`}>
            <path
              d={`M 0 ${-r} L ${r * 0.3} ${-r * 0.3} L ${r} 0 L ${r * 0.3} ${r * 0.3} L 0 ${r} L ${-r * 0.3} ${r * 0.3} L ${-r} 0 L ${-r * 0.3} ${-r * 0.3} Z`}
              fill={color}
            />
          </g>
        );
      })}
    </svg>
  );
};

export const LiquidSplash: React.FC<{
  startFrame?: number;
  primaryColor?: string;
  secondaryColor?: string;
}> = ({ startFrame = 6, primaryColor = "#F97316", secondaryColor = "#FACC15" }) => {
  const frame = useCurrentFrame();
  const t = clamp01((frame - startFrame) / 36);
  if (t <= 0) return null;
  const spread = Math.sin(t * Math.PI * 0.5);
  const opacity = 1 - smootherstep(0.65, 1, t);

  return (
    <svg
      width={560}
      height={420}
      viewBox="-280 -210 560 420"
      style={{ position: "absolute", pointerEvents: "none", opacity }}
    >
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = -Math.PI * 0.85 + (i / 9) * Math.PI * 0.7;
        const dist = (60 + (i % 3) * 35) * spread + 70;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist + t * t * 48;
        const rx = 16 - (i % 3) * 3;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={rx}
            ry={rx * 0.68}
            transform={`rotate(${(angle * 180) / Math.PI}, ${x}, ${y})`}
            fill={i % 2 === 0 ? primaryColor : secondaryColor}
          />
        );
      })}
    </svg>
  );
};

export const FloatingOrbs: React.FC<{
  colorA?: string;
  colorB?: string;
}> = ({ colorA = "#FDE047", colorB = "#FB7185" }) => {
  const frame = useCurrentFrame();
  const orbs = [
    { x: -340, y: -140, r: 18, speed: 0.05, phase: 0 },
    { x: 320, y: -110, r: 24, speed: 0.04, phase: 1.5 },
    { x: -260, y: 120, r: 14, speed: 0.06, phase: 2.8 },
    { x: 290, y: 140, r: 16, speed: 0.055, phase: 4.1 },
  ];

  return (
    <svg
      width={900}
      height={500}
      viewBox="-450 -250 900 500"
      style={{ position: "absolute", pointerEvents: "none" }}
    >
      {orbs.map((o, i) => {
        const dy = Math.sin(frame * o.speed + o.phase) * 18;
        const dx = Math.cos(frame * o.speed * 0.7 + o.phase) * 10;
        return (
          <circle
            key={i}
            cx={o.x + dx}
            cy={o.y + dy}
            r={o.r}
            fill={i % 2 === 0 ? colorA : colorB}
            opacity={0.45}
          />
        );
      })}
    </svg>
  );
};
