import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AdPalette } from "../../config/adConfig";
import { DISPLAY_FONT_FAMILY, FONT_FAMILY } from "../../config/theme";

const withAlpha = (color: string, alpha: number): string => {
  const clamped = Math.max(0, Math.min(1, alpha));
  const trimmed = color.trim();
  if (!trimmed.startsWith("#")) {
    return trimmed;
  }
  const hex = trimmed.slice(1);
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${clamped})`;
    }
  }
  if (hex.length === 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${clamped})`;
    }
  }
  return trimmed;
};

/** Pagefort cobalt shield + page mark for Hook intercept & CTA lockup. */
export const PagefortMark: React.FC<{
  size?: number;
  primary: string;
  secondary?: string;
  animateOrb?: boolean;
}> = ({ size = 96, primary, secondary = "#16A34A", animateOrb = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const pulse = animateOrb ? 0.28 + (Math.sin(t * 2.8) * 0.5 + 0.5) * 0.22 : 0.28;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -14,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${withAlpha(primary, pulse)} 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none">
        <defs>
          <linearGradient id="pf-shield-grad" x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path
          d="M48 6L84 20V46C84 67.5 68.5 83.8 48 90C27.5 83.8 12 67.5 12 46V20L48 6Z"
          fill="url(#pf-shield-grad)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="2.5"
        />
        <rect x="31" y="28" width="34" height="40" rx="5" fill="#FFFFFF" />
        <path d="M53 28L65 40H55C53.9 40 53 39.1 53 38V28Z" fill="#DBEAFE" />
        <rect x="37" y="46" width="22" height="3.6" rx="1.8" fill={primary} />
        <rect x="37" y="53" width="16" height="3.6" rx="1.8" fill="#94A3B8" />
        <circle cx="66" cy="64" r="10" fill={secondary} stroke="#0F172A" strokeWidth="2.5" />
        <path
          d="M61.5 64L64.5 67L70.5 61"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Scene 1: "The Upload Trap"
 * Custom motion-graphic metaphor: Aadhaar_KYC.pdf floats toward a pulsing crimson cloud
 * (random-pdf-site.com) until the Pagefort shield slams down at f84, severing the upload.
 */
export const HookUploadTrapScene: React.FC<{ palette: AdPalette }> = ({
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const interceptFrame = 84;
  const isBlocked = frame >= interceptFrame;

  const shieldSpring = spring({
    frame: Math.max(0, frame - interceptFrame),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.85 },
  });

  // Tension camera drift & shake before shield slams down
  const driftScale = isBlocked
    ? 1.06 -
      interpolate(frame, [interceptFrame, interceptFrame + 10], [0, 0.02], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) +
      Math.sin(Math.min(1, (frame - interceptFrame) / 8) * Math.PI) * 0.05
    : interpolate(frame, [10, interceptFrame - 1], [1.0, 1.06], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const shakeX = isBlocked ? 0 : Math.sin(frame * 1.9) * (frame > 40 ? 2.2 : 0.8);
  const shakeY = isBlocked ? 0 : Math.cos(frame * 2.3) * (frame > 40 ? 1.8 : 0.6);

  const uploadPct = Math.min(
    68,
    Math.round(
      interpolate(frame, [12, interceptFrame - 2], [0, 68], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );

  // Document rises toward cloud, then snaps safely back down on shield slam
  const docY = isBlocked
    ? interpolate(shieldSpring, [0, 1], [-58, 38])
    : interpolate(frame, [10, interceptFrame], [30, -58], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const docTilt = isBlocked
    ? interpolate(shieldSpring, [0, 1], [-3, 0])
    : Math.sin(frame * 0.12) * 2.5;

  const dashOffset = -(frame * 8);
  const cloudPulse = 0.75 + Math.sin(frame * 0.25) * 0.25;

  // Shockwave ring on shield impact
  const shockProgress = interpolate(
    frame,
    [interceptFrame, interceptFrame + 22],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
  );

  // Headline swap: "UPLOAD YOUR AADHAAR?" -> "DON'T."
  const dontSpring = spring({
    frame: Math.max(0, frame - (interceptFrame + 2)),
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.78 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
        transform: `translate3d(${shakeX}px, ${shakeY}px, 0) scale(${driftScale})`,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Kinetic Hook Headline */}
      <div style={{ minHeight: 132, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
        {!isBlocked ? (
          <>
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 24,
                fontWeight: 700,
                color: "#93C5FD",
                letterSpacing: 0.4,
              }}
            >
              Rent agreement? Job KYC? Bank form?
            </div>
            <div
              style={{
                fontFamily: DISPLAY_FONT_FAMILY,
                textAlign: "center",
                fontSize: 54,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: -0.8,
                color: "#F8FAFC",
              }}
            >
              UPLOAD YOUR{" "}
              <span style={{ color: "#F87171" }}>AADHAAR?</span>
            </div>
          </>
        ) : (
          <div
            style={{
              fontFamily: DISPLAY_FONT_FAMILY,
              textAlign: "center",
              fontSize: 96,
              fontWeight: 700,
              lineHeight: 1.0,
              letterSpacing: -2.0,
              color: "#FFFFFF",
              textShadow: `0 12px 40px ${withAlpha(palette.primary, 0.6)}`,
              transform: `scale(${interpolate(dontSpring, [0, 1], [1.45, 1])})`,
              opacity: interpolate(dontSpring, [0, 0.35, 1], [0, 1, 1]),
            }}
          >
            DON&apos;T.
          </div>
        )}
      </div>

      {/* Threat -> Shield Intercept Stage */}
      <div
        style={{
          position: "relative",
          width: 820,
          height: 620,
          borderRadius: 34,
          background: isBlocked
            ? `linear-gradient(160deg, rgba(15, 23, 42, 0.94) 0%, rgba(12, 24, 58, 0.9) 100%)`
            : `linear-gradient(160deg, rgba(24, 12, 22, 0.94) 0%, rgba(15, 23, 42, 0.92) 100%)`,
          border: `1.5px solid ${
            isBlocked
              ? withAlpha(palette.primary, 0.55)
              : withAlpha(palette.accent, 0.45)
          }`,
          boxShadow: isBlocked
            ? `0 32px 84px rgba(0,0,0,0.55), 0 0 60px ${withAlpha(palette.primary, 0.25)}`
            : `0 32px 84px rgba(0,0,0,0.55), 0 0 60px ${withAlpha(palette.accent, 0.22)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "40px 36px 44px",
          overflow: "hidden",
        }}
      >
        {/* Top Crimson Cloud Node */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: isBlocked ? 0.32 : cloudPulse,
            transform: `scale(${isBlocked ? 0.92 : 1})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 26px",
              borderRadius: 999,
              backgroundColor: withAlpha(palette.accent, 0.18),
              border: `1.5px solid ${withAlpha(palette.accent, 0.55)}`,
              color: "#FCA5A5",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 0.4,
            }}
          >
            <span>☁</span>
            <span>random-pdf-site.com</span>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                backgroundColor: isBlocked ? palette.primary : palette.accent,
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: 900,
              }}
            >
              {isBlocked ? "BLOCKED" : `${uploadPct}% UPLOADING`}
            </span>
          </div>
        </div>

        {/* Animated Dashed Upload Beam */}
        <svg
          width="160"
          height="170"
          viewBox="0 0 160 170"
          style={{
            position: "absolute",
            top: 118,
            left: "50%",
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }}
        >
          <path
            d="M80 165 C80 110, 80 65, 80 8"
            stroke={isBlocked ? "rgba(148,163,184,0.2)" : palette.accent}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="12 12"
            strokeDashoffset={isBlocked ? 0 : dashOffset}
          />
          {!isBlocked && (
            <>
              <circle cx="80" cy={140 - ((frame * 7) % 120)} r="7" fill="#FCA5A5" />
              <circle cx="80" cy={140 - (((frame * 7) + 60) % 120)} r="5" fill={palette.accent} />
            </>
          )}
        </svg>

        {/* Radial Shockwave on Shield Impact */}
        {isBlocked && shockProgress < 1 && (
          <div
            style={{
              position: "absolute",
              top: "43%",
              left: "50%",
              width: 140,
              height: 140,
              borderRadius: "50%",
              border: `4px solid ${withAlpha(palette.primary, 1 - shockProgress)}`,
              transform: `translate(-50%, -50%) scale(${0.5 + shockProgress * 3.2})`,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Cobalt Pagefort Shield Intercept */}
        {isBlocked && (
          <div
            style={{
              position: "absolute",
              top: "33%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${interpolate(shieldSpring, [0, 1], [2.1, 1])})`,
              opacity: interpolate(shieldSpring, [0, 0.3, 1], [0, 1, 1]),
              zIndex: 10,
            }}
          >
            <PagefortMark size={118} primary={palette.primary} secondary={palette.secondary} />
          </div>
        )}

        {/* 2.5D Aadhaar_KYC.pdf Card */}
        <div
          style={{
            width: 560,
            borderRadius: 24,
            backgroundColor: "#F9F8F4",
            border: isBlocked
              ? `2.5px solid ${palette.primary}`
              : `2px solid ${withAlpha(palette.accent, 0.5)}`,
            padding: "24px 28px",
            boxShadow: "0 24px 50px rgba(0, 0, 0, 0.45)",
            transform: `translate3d(0, ${docY}px, 0) rotate(${docTilt}deg)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 62,
                height: 74,
                borderRadius: 14,
                backgroundColor: isBlocked ? palette.primary : palette.accent,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              PDF
            </div>
            <div>
              <div style={{ fontSize: 27, fontWeight: 900, color: "#0F172A" }}>
                Aadhaar_KYC.pdf
              </div>
              <div style={{ fontSize: 19, fontWeight: 700, color: "#475569", marginTop: 4 }}>
                {isBlocked
                  ? "Locked in your browser · 0 B sent"
                  : "2.4 MB · Sending to unknown server..."}
              </div>
            </div>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              backgroundColor: isBlocked
                ? withAlpha(palette.secondary, 0.15)
                : withAlpha(palette.accent, 0.14),
              color: isBlocked ? palette.secondary : palette.accent,
              fontSize: 18,
              fontWeight: 900,
            }}
          >
            {isBlocked ? "SAFE ✓" : "EXPOSED"}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 2: "0 Bytes & Live KYC Redaction"
 * ZeroBytesCounter + recreated 4K vector MacroKycCard modeled on crop-02-kyc-loaded.png.
 */
export const DropFileKycScene: React.FC<{ palette: AdPalette }> = ({
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scramble ticker 842 KB -> 0 BYTES
  const isLocked = frame >= 22;
  const scrambleVal = Math.max(0, Math.round(842 * (1 - Math.min(1, frame / 22))));

  const toggleChecked = frame >= 34;
  const scanProgress = interpolate(frame, [46, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const scanY = interpolate(scanProgress, [0, 1], [12, 240]);
  const scanOpacity = frame >= 45 && frame <= 76 ? Math.sin(scanProgress * Math.PI) * 0.95 : 0;

  const aadhaarRedact = interpolate(frame, [52, 64], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const panRedact = interpolate(frame, [62, 74], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const stampSpring = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.78 },
  });
  const badgeSpring = spring({
    frame: Math.max(0, frame - 92),
    fps,
    config: { damping: 20, stiffness: 170, mass: 0.85 },
  });

  // Subtle macro zoom into the redaction rows
  const macroScale = interpolate(frame, [42, 92], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const macroY = interpolate(frame, [42, 92], [0, -24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        fontFamily: FONT_FAMILY,
        transform: `translate3d(0, ${macroY}px, 0) scale(${macroScale})`,
      }}
    >
      {/* ZeroBytesCounter */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            letterSpacing: -2.2,
            lineHeight: 1.0,
            color: isLocked ? palette.secondary : "#F8FAFC",
            textShadow: isLocked
              ? `0 12px 38px ${withAlpha(palette.secondary, 0.45)}`
              : "none",
          }}
        >
          {isLocked ? "0 BYTES" : `${scrambleVal} KB`}
        </div>
        <div
          style={{
            marginTop: 12,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: withAlpha(palette.secondary, 0.16),
            border: `1px solid ${withAlpha(palette.secondary, 0.45)}`,
            color: "#86EFAC",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 0.5,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: palette.secondary,
            }}
          />
          <span>UPLOADED · LOCAL BROWSER ONLY</span>
        </div>
      </div>

      {/* Macro UI Moment #1: Recreated KYC Safe-Share Card */}
      <div
        style={{
          position: "relative",
          width: 840,
          borderRadius: 30,
          backgroundColor: "#F9F8F4",
          border: `2px solid ${withAlpha(palette.primary, 0.35)}`,
          boxShadow: `0 36px 90px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255,255,255,0.6)`,
          overflow: "hidden",
          padding: "28px 34px 34px",
        }}
      >
        {/* Top Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 18,
            borderBottom: "1px solid #E2E8F0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: palette.primary,
                color: "#FFFFFF",
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 0.5,
              }}
            >
              ONLY ON PAGEFORT
            </span>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>
              KYC Safe-Share
            </span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#64748B" }}>
            Aadhaar_KYC.pdf
          </span>
        </div>

        {/* Auto-ticking Toggle Row */}
        <div
          style={{
            marginTop: 20,
            padding: "16px 20px",
            borderRadius: 16,
            backgroundColor: toggleChecked ? "#EFF6FF" : "#FFFFFF",
            border: `1.5px solid ${toggleChecked ? palette.primary : "#CBD5E1"}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              backgroundColor: toggleChecked ? palette.primary : "#FFFFFF",
              border: `2px solid ${toggleChecked ? palette.primary : "#94A3B8"}`,
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            {toggleChecked ? "✓" : ""}
          </div>
          <span style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
            Aadhaar: hide first 8 digits (keep last 4)
          </span>
        </div>

        {/* Document Preview Area with Laser Scan & Redaction Bars */}
        <div
          style={{
            position: "relative",
            marginTop: 22,
            borderRadius: 20,
            backgroundColor: "#FFFFFF",
            border: "1px solid #CBD5E1",
            padding: "28px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 22,
            overflow: "hidden",
          }}
        >
          {/* Row 1: Aadhaar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 21, fontWeight: 800, color: "#475569" }}>
              AADHAAR NO.
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 900, color: "#0F172A" }}>
              <span style={{ position: "relative", display: "inline-block", padding: "2px 8px" }}>
                4829 7710
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${aadhaarRedact}%`,
                    backgroundColor: "#0F172A",
                    borderRadius: 6,
                  }}
                />
              </span>
              <span style={{ color: palette.primary }}>9034</span>
            </div>
          </div>

          {/* Row 2: PAN */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 21, fontWeight: 800, color: "#475569" }}>
              PAN CARD
            </span>
            <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A" }}>
              <span style={{ position: "relative", display: "inline-block", padding: "2px 8px" }}>
                ABCDE1234F
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${panRedact}%`,
                    backgroundColor: "#0F172A",
                    borderRadius: 6,
                  }}
                />
              </span>
            </div>
          </div>

          {/* Cobalt Laser Scanline */}
          {scanOpacity > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: scanY,
                height: 4,
                backgroundColor: palette.primary,
                boxShadow: `0 0 24px 6px ${withAlpha(palette.primary, 0.85)}`,
                opacity: scanOpacity,
                pointerEvents: "none",
              }}
            />
          )}

          {/* REDACTED Stamp */}
          {frame >= 78 && (
            <div
              style={{
                position: "absolute",
                right: 26,
                bottom: 18,
                padding: "8px 20px",
                borderRadius: 10,
                border: `4px solid ${palette.accent}`,
                color: palette.accent,
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: 2,
                backgroundColor: "rgba(255, 255, 255, 0.92)",
                transform: `rotate(-6deg) scale(${interpolate(stampSpring, [0, 1], [2.1, 1])})`,
                opacity: interpolate(stampSpring, [0, 0.3, 1], [0, 1, 1]),
              }}
            >
              REDACTED
            </div>
          )}
        </div>

        {/* Bottom Status Pill */}
        {frame >= 92 && (
          <div
            style={{
              marginTop: 18,
              display: "flex",
              justifyContent: "center",
              transform: `translate3d(0, ${interpolate(badgeSpring, [0, 1], [16, 0])}px, 0)`,
              opacity: interpolate(badgeSpring, [0, 0.5, 1], [0, 0.9, 1]),
            }}
          >
            <div
              style={{
                padding: "10px 24px",
                borderRadius: 999,
                backgroundColor: withAlpha(palette.secondary, 0.14),
                border: `1.5px solid ${palette.secondary}`,
                color: palette.secondary,
                fontSize: 21,
                fontWeight: 900,
              }}
            >
              Aadhaar hidden · Safe to share ✓
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Scene 3: "27 Tools Orbital / Bento Kinetic Reveal"
 * HeroCounter27 (01 -> 27) + 3-row interactive Bento stack (Compress, Sign, Hindi OCR).
 */
export const ToolsBentoScene: React.FC<{ palette: AdPalette }> = ({
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const count = Math.min(
    27,
    Math.max(
      1,
      Math.round(
        interpolate(frame, [0, 22], [1, 27], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        }),
      ),
    ),
  );

  // Active card spotlight windows: 0 (f24-62), 1 (f62-100), 2 (f100-138)
  const activeIdx = frame < 62 ? 0 : frame < 100 ? 1 : 2;
  const followY = interpolate(frame, [24, 138], [22, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Card 1: Compress progress
  const compressPct = interpolate(frame, [28, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const mbVal = (14.2 - compressPct * 12.4).toFixed(1);

  // Card 2: Signature stroke draw
  const sigDraw = interpolate(frame, [66, 94], [260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Card 3: OCR sharpen
  const ocrBlur = interpolate(frame, [104, 126], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const categories = [
    "Organize",
    "Convert",
    "Edit",
    "Optimize",
    "Security",
    "Image",
  ];
  const marqueeOffset = -(frame * 2.2) % 320;

  const cards = [
    {
      title: "Compress PDF",
      subtitle: `${mbVal} MB · -87% smaller`,
      badge: "OPTIMIZE",
      visual: (
        <div style={{ width: 220 }}>
          <div
            style={{
              height: 12,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.14)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${100 - compressPct * 87}%`,
                height: "100%",
                borderRadius: 999,
                backgroundColor: palette.secondary,
              }}
            />
          </div>
          <div style={{ marginTop: 8, fontSize: 18, fontWeight: 800, color: "#86EFAC", textAlign: "right" }}>
            14.2 MB → {mbVal} MB
          </div>
        </div>
      ),
    },
    {
      title: "Sign & Stamp",
      subtitle: "Vector ink · Zero upload",
      badge: "SIGN",
      visual: (
        <svg width="210" height="58" viewBox="0 0 210 58" fill="none">
          <path
            d="M12 42 C32 10, 48 52, 72 22 C88 8, 96 44, 118 28 C134 18, 152 38, 198 22"
            stroke="#60A5FA"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="260"
            strokeDashoffset={sigDraw}
          />
        </svg>
      ),
    },
    {
      title: "English + हिन्दी OCR",
      subtitle: "Searchable text offline",
      badge: "OFFLINE OCR",
      visual: (
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 12,
            backgroundColor: "rgba(22, 163, 74, 0.16)",
            border: `1px solid ${withAlpha(palette.secondary, 0.5)}`,
            color: "#F8FAFC",
            fontSize: 22,
            fontWeight: 900,
            filter: `blur(${ocrBlur}px)`,
          }}
        >
          English + हिन्दी
        </div>
      ),
    },
  ];

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 26,
        fontFamily: FONT_FAMILY,
        transform: `translate3d(0, ${followY}px, 0)`,
      }}
    >
      {/* Background Watermark 27 */}
      <div
        style={{
          fontSize: 112,
          fontWeight: 900,
          lineHeight: 0.95,
          letterSpacing: -3,
          color: "#FFFFFF",
        }}
      >
        <span style={{ color: "#60A5FA" }}>{String(count).padStart(2, "0")}</span>{" "}
        PRO TOOLS
      </div>

      {/* 3-Row Bento Stack */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 840 }}>
        {cards.map((card, idx) => {
          const isActive = idx === activeIdx && frame >= 20;
          const cardEnter = spring({
            frame: Math.max(0, frame - (14 + idx * 6)),
            fps,
            config: { damping: 22, stiffness: 150, mass: 0.85 },
          });
          return (
            <div
              key={card.title}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "26px 32px",
                borderRadius: 26,
                background: isActive
                  ? `linear-gradient(135deg, rgba(37, 70, 240, 0.24) 0%, rgba(15, 23, 42, 0.94) 100%)`
                  : "rgba(15, 23, 42, 0.78)",
                border: `2px solid ${
                  isActive ? palette.primary : "rgba(255, 255, 255, 0.12)"
                }`,
                boxShadow: isActive
                  ? `0 22px 54px ${withAlpha(palette.primary, 0.32)}`
                  : "0 14px 30px rgba(0,0,0,0.28)",
                opacity:
                  frame < 20
                    ? interpolate(cardEnter, [0, 1], [0, 1])
                    : isActive
                      ? 1
                      : 0.5,
                transform: `translate3d(0, ${interpolate(cardEnter, [0, 1], [24, 0])}px, 0) scale(${isActive ? 1.04 : 0.98})`,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 900,
                    letterSpacing: 1.2,
                    color: "#93C5FD",
                    marginBottom: 6,
                  }}
                >
                  {card.badge}
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
                  {card.title}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#CBD5E1", marginTop: 4 }}>
                  {card.subtitle}
                </div>
              </div>
              {card.visual}
            </div>
          );
        })}
      </div>

      {/* Category Pills Marquee */}
      <div style={{ width: 840, overflow: "hidden", marginTop: 6 }}>
        <div
          style={{
            display: "flex",
            gap: 14,
            transform: `translate3d(${marqueeOffset}px, 0, 0)`,
            width: "max-content",
          }}
        >
          {[...categories, ...categories].map((cat, idx) => (
            <div
              key={`${cat}-${idx}`}
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                color: "#E2E8F0",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {cat}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 4: "Instant Payoff & Proof"
 * MacroReadyCard (Macro UI Moment #2 recreated cleanly from crop-04-ready.png)
 * + animated checkmark, Download click ripple, and TrustPillRow.
 */
export const ReadyPayoffScene: React.FC<{ palette: AdPalette }> = ({
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const checkDraw = interpolate(frame, [10, 26], [64, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const clickFrame = 74;
  const cursorMove = interpolate(frame, [38, clickFrame - 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const cursorX = interpolate(cursorMove, [0, 1], [140, 0]);
  const cursorY = interpolate(cursorMove, [0, 1], [120, 0]);
  const cursorOpacity = interpolate(frame, [34, 42, 110, 122], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const btnPress =
    frame >= clickFrame && frame <= clickFrame + 10
      ? 1 - Math.sin(((frame - clickFrame) / 10) * Math.PI) * 0.08
      : 1;
  const rippleProgress = interpolate(frame, [clickFrame, clickFrame + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Micro zoom when Download is clicked
  const sceneScale = interpolate(frame, [clickFrame - 4, clickFrame + 16], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const trustPills = ["Private", "No Sign-Up", "Free Forever"];
  const nextTools = ["Privacy Audit", "AES-256 Protect", "Watermark", "Sign & Stamp"];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        fontFamily: FONT_FAMILY,
        transform: `scale(${sceneScale})`,
      }}
    >
      {/* Macro UI Moment #2: Recreated Ready Card */}
      <div
        style={{
          position: "relative",
          width: 840,
          borderRadius: 32,
          backgroundColor: "#F9F8F4",
          border: `2px solid ${withAlpha(palette.secondary, 0.4)}`,
          boxShadow: `0 36px 90px rgba(0, 0, 0, 0.52)`,
          padding: "30px 36px 34px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
        }}
      >
        {/* Top Stepper */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 17,
            fontWeight: 900,
            color: palette.secondary,
            letterSpacing: 0.6,
          }}
        >
          <span>✓ ADD FILE</span>
          <span style={{ color: "#CBD5E1" }}>·</span>
          <span>✓ ADJUST</span>
          <span style={{ color: "#CBD5E1" }}>·</span>
          <span>✓ DOWNLOAD</span>
        </div>

        {/* Animated Emerald Checkmark */}
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: "50%",
            backgroundColor: withAlpha(palette.secondary, 0.14),
            border: `2.5px solid ${palette.secondary}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
            <path
              d="M11 24L19 32L35 15"
              stroke={palette.secondary}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="64"
              strokeDashoffset={checkDraw}
            />
          </svg>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: "#0F172A", lineHeight: 1.1 }}>
            Your file is ready
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#475569", marginTop: 8 }}>
            Processed on this device. Nothing was uploaded.
          </div>
        </div>

        {/* File Row + Download Button */}
        <div
          style={{
            width: "100%",
            borderRadius: 20,
            backgroundColor: "#FFFFFF",
            border: "1px solid #CBD5E1",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 23, fontWeight: 900, color: "#0F172A" }}>
              Aadhaar_SafeCopy.pdf
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: palette.secondary, marginTop: 4 }}>
              1.2 MB → 340 KB · 0 bytes uploaded
            </div>
          </div>

          <div style={{ position: "relative" }}>
            <div
              style={{
                padding: "14px 28px",
                borderRadius: 999,
                backgroundColor: palette.primary,
                color: "#FFFFFF",
                fontSize: 22,
                fontWeight: 900,
                transform: `scale(${btnPress})`,
                boxShadow: `0 12px 28px ${withAlpha(palette.primary, 0.42)}`,
              }}
            >
              Download ↓
            </div>

            {/* Click Ripple */}
            {frame >= clickFrame && rippleProgress < 1 && (
              <div
                style={{
                  position: "absolute",
                  inset: -8,
                  borderRadius: 999,
                  border: `3px solid ${withAlpha(palette.primary, 1 - rippleProgress)}`,
                  transform: `scale(${1 + rippleProgress * 0.45})`,
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Minimal Vector Cursor */}
            {cursorOpacity > 0.01 && (
              <svg
                width="34"
                height="34"
                viewBox="0 0 28 28"
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: -14,
                  opacity: cursorOpacity,
                  transform: `translate3d(${cursorX}px, ${cursorY}px, 0) scale(${btnPress})`,
                  filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))",
                  pointerEvents: "none",
                }}
              >
                <path
                  d="M4 3L23 13L14 16L11 25L4 3Z"
                  fill="#0F172A"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Keep Going Chips */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
          {nextTools.map((tool) => (
            <span
              key={tool}
              style={{
                padding: "7px 15px",
                borderRadius: 999,
                backgroundColor: "#E2E8F0",
                color: "#334155",
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* TrustPillRow */}
      <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
        {trustPills.map((pill, idx) => {
          const pillSpring = spring({
            frame: Math.max(0, frame - (94 + idx * 10)),
            fps,
            config: { damping: 18, stiffness: 180, mass: 0.8 },
          });
          return (
            <div
              key={pill}
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
                color: "#F8FAFC",
                fontSize: 22,
                fontWeight: 800,
                transform: `translate3d(0, ${interpolate(pillSpring, [0, 1], [18, 0])}px, 0) scale(${interpolate(pillSpring, [0, 1], [0.9, 1])})`,
                opacity: interpolate(pillSpring, [0, 0.4, 1], [0, 0.9, 1]),
              }}
            >
              ✓ {pill}
            </div>
          );
        })}
      </div>
    </div>
  );
};
