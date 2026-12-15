import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AdBrief, defaultAdBrief } from "../config/adConfig";
import { AudioTrack } from "../components/audio/AudioTrack";
import { Stage } from "../components/camera/CameraRig";
import { SHOT_REGISTRY, inferShotRecipe } from "../components/shots/ShotRegistry";
import { HormoziCaptions } from "../components/typography/HormoziCaptions";
import { Caption } from "../components/typography/Typography";
import { beatPulse } from "../utils/motion";

export interface UniversalAdProps {
  brief?: AdBrief;
}

export const UniversalAd: React.FC<UniversalAdProps> = ({
  brief = defaultAdBrief,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.max(
    1,
    brief.scenes.reduce((s, sc) => s + sc.durationFrames, 0)
  );
  const bpm = brief.beatGrid?.bpm ?? brief.bpm ?? 120;
  const globalBeatFrames = brief.beatGrid?.beatFrames ?? [];
  const pulse = beatPulse(frame, fps, bpm);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, #060916 0%, ${brief.palette.ink} 55%, #0B1228 100%)`,
        overflow: "hidden",
      }}
    >
      <AudioTrack
        file={brief.voiceover.file}
        enabled={brief.voiceover.enabled}
        volume={0.96}
      />
      <AudioTrack
        file={brief.music.file}
        enabled={brief.music.enabled}
        volume={brief.voiceover.enabled ? 0.28 : 0.72}
      />
      {brief.scenes.map((scene, idx) => {
        const recipeId = inferShotRecipe(scene, idx, brief.scenes.length);
        const ShotComponent = SHOT_REGISTRY[recipeId];
        const localBeats = globalBeatFrames
          .filter(
            (bf) =>
              bf >= scene.startFrame &&
              bf < scene.startFrame + scene.durationFrames
          )
          .map((bf) => bf - scene.startFrame);

        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationFrames}
            name={`${scene.title} (${recipeId})`}
          >
            <Stage
              durationInFrames={scene.durationFrames}
              move={scene.cameraMove ?? (idx % 2 === 0 ? "push-in" : "pull-back")}
              beatFrames={localBeats}
            >
              <ShotComponent
                brief={brief}
                scene={scene}
                sceneIndex={idx}
                pulse={pulse}
              />
            </Stage>
            {brief.captionStyle === "pill" ? (
              <Caption
                text={scene.caption}
                show={brief.showCaptions}
                inkColor={brief.palette.ink}
              />
            ) : (
              <HormoziCaptions
                text={scene.narration || scene.caption}
                words={scene.words}
                durationFrames={scene.durationFrames}
                highlightColor={brief.palette.secondary}
                show={brief.showCaptions}
              />
            )}
          </Sequence>
        );
      })}
      {/* Top progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 6,
          width: `${Math.min(100, (frame / totalFrames) * 100)}%`,
          background: `linear-gradient(90deg, ${brief.palette.primary}, ${brief.palette.secondary})`,
          zIndex: 60,
        }}
      />
    </AbsoluteFill>
  );
};
