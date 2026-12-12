import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import rawBrief from "../../ads/pagefort/ad-brief.json";
import { AdBrief } from "../config/adConfig";
import { AudioTrack } from "../components/audio/AudioTrack";
import {
  PfEndCardScene,
  PfHookScene,
  PfKycScene,
  PfLockupScene,
  PfOcrSignScene,
  PfOfflineScene,
  PfRevealScene,
  PfToolsGridScene,
  PfWorkflowScene,
} from "../scenes/PagefortScenes";

export const pagefortBrief: AdBrief = rawBrief as AdBrief;

export const PagefortAd: React.FC<{ brief?: AdBrief }> = ({
  brief = pagefortBrief,
}) => {
  const sceneMap: Record<
    string,
    React.FC<{ brief: AdBrief; scene: AdBrief["scenes"][number] }>
  > = {
    hook: PfHookScene,
    "product-reveal": PfRevealScene,
    "offline-privacy": PfOfflineScene,
    "kyc-safeshare": PfKycScene,
    "tools-grid": PfToolsGridScene,
    "ocr-sign": PfOcrSignScene,
    workflow: PfWorkflowScene,
    "brand-lockup": PfLockupScene,
    "end-card": PfEndCardScene,
  };

  return (
    <AbsoluteFill>
      <AudioTrack
        file={brief.voiceover.file}
        enabled={brief.voiceover.enabled}
        volume={0.95}
      />
      <AudioTrack
        file={brief.music.file}
        enabled={brief.music.enabled}
        volume={0.35}
      />
      {brief.scenes.map((scene) => {
        const SceneComponent = sceneMap[scene.id] || PfHookScene;
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationFrames}
            name={scene.title}
          >
            <SceneComponent brief={brief} scene={scene} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
