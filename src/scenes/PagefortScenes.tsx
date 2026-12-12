import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AdBrief, SceneConfig } from "../config/adConfig";
import { Layer } from "../components/parallax/Layer";
import { ParallaxScene } from "../components/parallax/ParallaxScene";
import { Caption, LowerThird } from "../components/typography/Typography";
import { WhipWipeTransition, ZoomCutTransition } from "../components/transitions/DynamicTransitions";
import { AnimatedCallout, KineticHeadline } from "../components/vfx/KineticText";
import { FloatingOrbs, SparkleBurst } from "../components/vfx/ParticleEffects";
import { FONT_FAMILY } from "../config/theme";
import { beatPulse, clamp01, crSplineClamped, smootherstep, springFollow } from "../utils/motion";

interface SceneProps {
  brief: AdBrief;
  scene: SceneConfig;
}

const PagefortMark: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 96 96">
    <rect x={4} y={4} width={88} height={88} rx={22} fill="#2546F0" />
    <path
      d="M 30 22 H 56 L 68 34 V 72 C 68 74.2 66.2 76 64 76 H 30 C 27.8 76 26 74.2 26 72 V 26 C 26 23.8 27.8 22 30 22 Z"
      fill="#FFFFFF"
    />
    <rect x={34} y={42} width={26} height={5} rx={2.5} fill="#2546F0" />
    <rect x={34} y={52} width={20} height={5} rx={2.5} fill="#2546F0" opacity={0.65} />
    <rect x={34} y={62} width={14} height={5} rx={2.5} fill="#2546F0" opacity={0.4} />
  </svg>
);

const PagefortBackdrop: React.FC<{
  brief: AdBrief;
  durationInFrames: number;
  caption: string;
  transition?: "whip" | "zoom";
  showBadge?: boolean;
  children: React.ReactNode;
}> = ({ brief, durationInFrames, caption, transition = "whip", showBadge = false, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const camX = crSplineClamped([[0, -28], [durationInFrames, 28]], frame);
  const camZoom = crSplineClamped([[0, 1], [durationInFrames, 1.05]], frame);

  const inner = (
    <>
      <AbsoluteFill style={{ transform: `scale(${camZoom})`, transformOrigin: "center center" }}>
        {/* Far grid plane */}
        <Layer plane="far" cameraX={camX}>
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="pf-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F9F8F4" />
                <stop offset="100%" stopColor="#EFECE3" />
              </linearGradient>
              <pattern id="pf-grid" width="64" height="64" patternUnits="userSpaceOnUse">
                <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#E5E7EB" strokeWidth="1.5" />
              </pattern>
            </defs>
            <rect width="1920" height="1080" fill="url(#pf-bg)" />
            <rect width="1920" height="1080" fill="url(#pf-grid)" opacity="0.7" />
          </svg>
        </Layer>

        {/* Back Midground glowing accents */}
        <Layer plane="backMid" cameraX={camX}>
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
            <circle cx={280} cy={220} r={220} fill="#DBEAFE" opacity={0.65} />
            <circle cx={1660} cy={840} r={260} fill="#DCFCE7" opacity={0.55} />
          </svg>
        </Layer>

        {/* Main Stage */}
        <Layer plane="mainMid" cameraX={camX}>
          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: isVertical ? 140 : 50,
            }}
          >
            <FloatingOrbs colorA="#93C5FD" colorB="#86EFAC" />
            {children}
          </AbsoluteFill>
        </Layer>
      </AbsoluteFill>

      <Layer plane="overlay">
        {showBadge ? (
          <LowerThird title="Pagefort" subtitle="by Entropy Studios" accentColor="#2546F0" />
        ) : null}
        <Caption text={caption} show={brief.showCaptions} inkColor="#111827" />
      </Layer>
    </>
  );

  return (
    <ParallaxScene backgroundColor="#F9F8F4">
      {transition === "zoom" ? (
        <ZoomCutTransition durationInFrames={durationInFrames}>{inner}</ZoomCutTransition>
      ) : (
        <WhipWipeTransition durationInFrames={durationInFrames}>{inner}</WhipWipeTransition>
      )}
    </ParallaxScene>
  );
};

/** Scene 1: Hook — Still uploading private PDFs? */
export const PfHookScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const floatA = Math.sin(frame * 0.08) * 10;
  const floatB = Math.cos(frame * 0.07) * 12;

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} showBadge>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, maxWidth: isVertical ? 860 : 1200, padding: "0 48px" }}>
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          <div style={{ transform: `translateY(${floatA}px) rotate(-6deg)`, background: "#FFFFFF", border: "2px solid #E5E7EB", borderRadius: 20, padding: "24px 32px", boxShadow: "0 18px 40px rgba(17,24,39,0.08)", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 26, color: "#111827" }}>
            ID_Scan.pdf
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#DC2626" }}>→ ☁️ ?</div>
          <div style={{ transform: `translateY(${floatB}px) rotate(5deg)`, background: "#FFFFFF", border: "2px solid #E5E7EB", borderRadius: 20, padding: "24px 32px", boxShadow: "0 18px 40px rgba(17,24,39,0.08)", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 26, color: "#111827" }}>
            Contract_Signed.pdf
          </div>
        </div>
        <KineticHeadline
          text="Still uploading private PDFs to random websites?"
          startFrame={8}
          fontSize={isVertical ? 54 : 62}
          color="#111827"
          accentColor="#DC2626"
        />
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 2: Meet Pagefort — Every PDF tool. None of the uploads. */
export const PfRevealScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const s = springFollow(frame, 6, 0.25, 1, 0.18, 0.7);
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} transition="zoom">
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 26, maxWidth: isVertical ? 860 : 1200, padding: "0 48px" }}>
        <SparkleBurst startFrame={12} radius={220} color="#2546F0" />
        <div style={{ transform: `scale(${s * (1 + 0.02 * pulse)})`, display: "flex", alignItems: "center", gap: 20 }}>
          <PagefortMark size={108} />
          <span style={{ fontFamily: FONT_FAMILY, fontSize: isVertical ? 68 : 78, fontWeight: 900, color: "#111827" }}>
            Pagefort
          </span>
        </div>
        <KineticHeadline
          text="Every PDF tool. None of the uploads."
          startFrame={16}
          fontSize={isVertical ? 56 : 66}
          color="#111827"
          accentColor="#2546F0"
        />
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 3: Zero Uploads & Works Offline */
export const PfOfflineScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
          {[
            { label: "0 bytes uploaded", bg: "#DCFCE7", fg: "#166534", dot: "#16A34A" },
            { label: "Works offline", bg: "#DBEAFE", fg: "#1E40AF", dot: "#2546F0" },
            { label: "Free forever", bg: "#FEF3C7", fg: "#92400E", dot: "#D97706" },
          ].map((pill, i) => {
            const enter = springFollow(frame, 8 + i * 10, 0.3, 1, 0.2, 0.7);
            return (
              <div
                key={pill.label}
                style={{
                  transform: `scale(${enter * (1 + 0.02 * pulse)})`,
                  background: pill.bg,
                  color: pill.fg,
                  padding: "16px 32px",
                  borderRadius: 999,
                  fontFamily: FONT_FAMILY,
                  fontWeight: 900,
                  fontSize: isVertical ? 32 : 34,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  boxShadow: "0 12px 28px rgba(17,24,39,0.08)",
                }}
              >
                <span style={{ width: 14, height: 14, borderRadius: 999, background: pill.dot, display: "inline-block" }} />
                {pill.label}
              </div>
            );
          })}
        </div>
        <KineticHeadline
          text="Your files stay 100% inside your browser."
          startFrame={26}
          fontSize={isVertical ? 48 : 54}
          color="#111827"
          accentColor="#16A34A"
        />
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 4: KYC Safe-Share Hero Feature */
export const PfKycScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const redactProg = smootherstep(32, 54, frame);
  const stampScale = springFollow(frame, 62, 2.2, 1, 0.22, 0.65);
  const stampOpacity = smootherstep(60, 68, frame);
  const badgeEnter = springFollow(frame, 84, 0.3, 1, 0.2, 0.7);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} transition="zoom">
      <div style={{ display: "flex", flexDirection: isVertical ? "column" : "row", alignItems: "center", gap: isVertical ? 36 : 72, padding: "0 48px" }}>
        {/* 2.5D Document Card */}
        <div
          style={{
            position: "relative",
            width: isVertical ? 540 : 520,
            background: "#FFFFFF",
            borderRadius: 28,
            border: "3px solid #E5E7EB",
            padding: "36px 40px",
            boxShadow: "0 28px 60px rgba(17,24,39,0.12)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 800, color: "#2546F0", letterSpacing: 1 }}>
            ONLY ON PAGEFORT · KYC SAFE-SHARE
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: 900, color: "#111827" }}>
            Identity Document
          </div>
          {/* Sensitive line getting blacked out */}
          <div style={{ position: "relative", background: "#F3F4F6", padding: "14px 18px", borderRadius: 12, fontFamily: "monospace", fontSize: 24, fontWeight: 700, color: "#111827" }}>
            Aadhaar: 4829 7710 9034
            <div
              style={{
                position: "absolute",
                left: 132,
                top: 10,
                bottom: 10,
                width: `${redactProg * 215}px`,
                background: "#111827",
                borderRadius: 6,
              }}
            />
          </div>
          <div style={{ position: "relative", background: "#F3F4F6", padding: "14px 18px", borderRadius: 12, fontFamily: "monospace", fontSize: 24, fontWeight: 700, color: "#111827" }}>
            PAN: ABCDE1234F
            <div
              style={{
                position: "absolute",
                left: 82,
                top: 10,
                bottom: 10,
                width: `${redactProg * 180}px`,
                background: "#111827",
                borderRadius: 6,
              }}
            />
          </div>
          {/* REDACTED stamp */}
          <div
            style={{
              alignSelf: "flex-end",
              opacity: stampOpacity,
              transform: `scale(${stampScale}) rotate(-6deg)`,
              border: "4px solid #DC2626",
              color: "#DC2626",
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize: 26,
              padding: "6px 18px",
              borderRadius: 10,
            }}
          >
            REDACTED
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 520, alignItems: isVertical ? "center" : "flex-start" }}>
          <KineticHeadline
            text="Auto-redact Aadhaar & PAN offline."
            startFrame={10}
            fontSize={isVertical ? 48 : 54}
            color="#111827"
            accentColor="#2546F0"
            align={isVertical ? "center" : "left"}
          />
          <div
            style={{
              transform: `scale(${badgeEnter})`,
              background: "#DCFCE7",
              color: "#166534",
              padding: "12px 24px",
              borderRadius: 999,
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize: 26,
            }}
          >
            Aadhaar hidden ✓ · Purpose watermark stamped
          </div>
        </div>
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 5: 27 Professional Tools Grid */
export const PfToolsGridScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const cats = [
    { name: "Organize", sub: "Merge, Split, N-up, Compare" },
    { name: "Convert", sub: "Scan, Images ↔ PDF, OCR" },
    { name: "Edit", sub: "Sign, Forms, Annotate, Watermark" },
    { name: "Optimize", sub: "Workflow Builder, Compress" },
    { name: "Security", sub: "Redact, AES-256, Privacy Audit" },
    { name: "Image", sub: "Resize, Convert, Compress" },
  ];

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, maxWidth: isVertical ? 880 : 1280, padding: "0 40px" }}>
        <KineticHeadline
          text="27 Professional Tools. One Private Studio."
          startFrame={4}
          fontSize={isVertical ? 46 : 56}
          color="#111827"
          accentColor="#2546F0"
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr 1fr" : "1fr 1fr 1fr",
            gap: 20,
            width: "100%",
          }}
        >
          {cats.map((c, i) => {
            const s = springFollow(frame, 14 + i * 7, 0.4, 1, 0.2, 0.72);
            const o = smootherstep(14 + i * 7, 24 + i * 7, frame);
            return (
              <div
                key={c.name}
                style={{
                  opacity: o,
                  transform: `scale(${s})`,
                  background: "#FFFFFF",
                  border: "2px solid #E5E7EB",
                  borderRadius: 20,
                  padding: "22px 24px",
                  boxShadow: "0 12px 28px rgba(17,24,39,0.06)",
                }}
              >
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 28, fontWeight: 900, color: "#2546F0" }}>
                  {c.name}
                </div>
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 700, color: "#4B5563", marginTop: 6 }}>
                  {c.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 6: English + Hindi OCR & Sign */
export const PfOcrSignScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const sigProgress = clamp01((frame - 20) / 45);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} transition="zoom">
      <div style={{ display: "flex", flexDirection: isVertical ? "column" : "row", alignItems: "center", gap: 64, padding: "0 48px" }}>
        <div style={{ background: "#FFFFFF", border: "3px solid #E5E7EB", borderRadius: 28, padding: "36px 44px", width: 460, boxShadow: "0 24px 50px rgba(17,24,39,0.1)" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 800, color: "#6B7280", marginBottom: 16 }}>
            SIGN & STAMP · OCR
          </div>
          <div style={{ height: 14, width: "90%", background: "#E5E7EB", borderRadius: 7, marginBottom: 12 }} />
          <div style={{ height: 14, width: "75%", background: "#E5E7EB", borderRadius: 7, marginBottom: 28 }} />
          <svg width={340} height={80} viewBox="0 0 340 80">
            <path
              d="M 12 58 Q 55 12 88 52 T 165 44 T 245 48 T 320 34"
              fill="none"
              stroke="#2546F0"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={420}
              strokeDashoffset={420 * (1 - sigProgress)}
            />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 520, alignItems: isVertical ? "center" : "flex-start" }}>
          <KineticHeadline
            text="Sign, Stamp & English + Hindi OCR."
            startFrame={8}
            fontSize={isVertical ? 48 : 54}
            color="#111827"
            accentColor="#2546F0"
            align={isVertical ? "center" : "left"}
          />
          <AnimatedCallout text="Searchable PDFs Offline" startFrame={28} primaryColor="#2546F0" inkColor="#111827" />
        </div>
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 7: Workflow Builder & Compression */
export const PfWorkflowScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const steps = ["Compress", "Watermark", "Redact", "AES-256"];

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, padding: "0 40px" }}>
        <KineticHeadline
          text="Chain Tools Once. Run Anywhere."
          startFrame={6}
          fontSize={isVertical ? 48 : 58}
          color="#111827"
          accentColor="#2546F0"
        />
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 16 }}>
          {steps.map((st, i) => {
            const s = springFollow(frame, 14 + i * 12, 0.3, 1, 0.2, 0.7);
            return (
              <React.Fragment key={st}>
                <div
                  style={{
                    transform: `scale(${s})`,
                    background: "#2546F0",
                    color: "#FFFFFF",
                    fontFamily: FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: isVertical ? 28 : 30,
                    padding: "18px 30px",
                    borderRadius: 18,
                    boxShadow: "0 14px 30px rgba(37,70,240,0.28)",
                  }}
                >
                  {st}
                </div>
                {i < steps.length - 1 ? (
                  <span style={{ fontSize: 32, fontWeight: 900, color: "#111827", opacity: s }}>→</span>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 8: Free Forever Brand Lockup */
export const PfLockupScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const pulse = beatPulse(frame, brief.fps, brief.bpm ?? 120);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} transition="zoom">
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `scale(${1 + 0.015 * pulse})` }}>
        <SparkleBurst startFrame={8} radius={230} color="#2546F0" />
        <PagefortMark size={116} />
        <div style={{ fontFamily: FONT_FAMILY, fontSize: isVertical ? 72 : 84, fontWeight: 900, color: "#111827" }}>
          Pagefort
        </div>
        <KineticHeadline
          text="Free forever. No sign-up. Built by Entropy Studios."
          startFrame={10}
          fontSize={isVertical ? 36 : 42}
          color="#374151"
          accentColor="#2546F0"
        />
      </div>
    </PagefortBackdrop>
  );
};

/** Scene 9: End Card CTA */
export const PfEndCardScene: React.FC<SceneProps> = ({ brief, scene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const pulse = 1 + 0.025 * Math.sin((frame / 30) * Math.PI * 2);

  return (
    <PagefortBackdrop brief={brief} durationInFrames={scene.durationFrames} caption={scene.caption} transition="zoom">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          background: "#FFFFFF",
          padding: isVertical ? "48px 44px" : "52px 76px",
          borderRadius: 36,
          border: "4px solid #2546F0",
          boxShadow: "0 28px 70px rgba(37,70,240,0.16)",
        }}
      >
        <PagefortMark size={88} />
        <div style={{ fontFamily: FONT_FAMILY, fontSize: isVertical ? 48 : 58, fontWeight: 900, color: "#111827", textAlign: "center" }}>
          {brief.mainMessage}
        </div>
        <div
          style={{
            transform: `scale(${pulse})`,
            background: "#2546F0",
            color: "#FFFFFF",
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: isVertical ? 34 : 38,
            padding: "20px 48px",
            borderRadius: 999,
            boxShadow: "0 16px 36px rgba(37,70,240,0.35)",
          }}
        >
          {brief.callToAction} →
        </div>
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 800, color: "#4B5563" }}>
          Entropy Studios · Prayagraj, India
        </div>
      </div>
    </PagefortBackdrop>
  );
};
