import React from "react";
import { useCurrentFrame } from "remotion";
import { AdPalette } from "../../config/adConfig";

export const SkyLayer: React.FC<{ palette: AdPalette; sunX?: number; sunY?: number }> = ({
  palette,
  sunX = 82,
  sunY = 18,
}) => {
  const frame = useCurrentFrame();
  const cloudDrift = (frame * 0.45) % 400;
  const sunRot = frame * 0.25;
  const sx = (sunX / 100) * 1920;
  const sy = (sunY / 100) * 1080;

  return (
    <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#sky-grad)" />

      {/* Rotating sunbeams */}
      <g transform={`translate(${sx}, ${sy}) rotate(${sunRot})`} opacity={0.22}>
        {Array.from({ length: 12 }).map((_, i) => (
          <polygon
            key={i}
            points="0,0 -22,-260 22,-260"
            fill={palette.sun}
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>

      <circle cx={sx} cy={sy} r={140} fill={palette.sun} opacity={0.35} />
      <circle cx={sx} cy={sy} r={88} fill={palette.sun} />

      {/* Drifting soft clouds */}
      <g fill="#FFFFFF" opacity={0.82} transform={`translate(${cloudDrift}, 0)`}>
        <ellipse cx={260} cy={220} rx={120} ry={44} />
        <ellipse cx={330} cy={205} rx={85} ry={40} />
        <ellipse cx={1060} cy={170} rx={140} ry={48} />
        <ellipse cx={1140} cy={158} rx={92} ry={38} />
      </g>
    </svg>
  );
};

export const FarHillsLayer: React.FC<{ palette: AdPalette }> = ({ palette }) => (
  <svg width="100%" height="100%" viewBox="0 0 2200 1080" preserveAspectRatio="xMidYMid slice">
    <path
      d="M -100 1080 L -100 620 Q 380 430 840 610 T 1740 580 T 2300 630 L 2300 1080 Z"
      fill={palette.farHill}
      opacity={0.78}
    />
  </svg>
);

export const MidHillsAndTreesLayer: React.FC<{ palette: AdPalette }> = ({ palette }) => (
  <svg width="100%" height="100%" viewBox="0 0 2200 1080" preserveAspectRatio="xMidYMid slice">
    <path
      d="M -100 1080 L -100 720 Q 420 580 960 720 T 2020 680 L 2300 710 L 2300 1080 Z"
      fill={palette.midHill}
    />
    {[240, 560, 1540, 1880].map((tx) => (
      <g key={tx} transform={`translate(${tx}, 630)`}>
        <rect x={-12} y={30} width={24} height={95} rx={8} fill="#78350F" />
        <circle cx={0} cy={18} r={54} fill="#059669" />
        <circle cx={-18} cy={6} r={34} fill="#10B981" />
      </g>
    ))}
    <rect x={-100} y={820} width={2400} height={320} fill={palette.nearGround} />
  </svg>
);

export const ForegroundFoliageLayer: React.FC<{ palette: AdPalette }> = ({ palette }) => (
  <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
    <g fill="#047857" opacity={0.92}>
      <ellipse cx={60} cy={1040} rx={180} ry={95} />
      <ellipse cx={210} cy={1060} rx={120} ry={70} fill={palette.nearGround} />
      <ellipse cx={1860} cy={1040} rx={190} ry={95} />
      <ellipse cx={1700} cy={1060} rx={130} ry={75} fill={palette.nearGround} />
    </g>
  </svg>
);
