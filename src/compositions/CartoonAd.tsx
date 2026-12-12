import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AdBrief, defaultAdBrief } from "../config/adConfig";
import { AudioTrack } from "../components/audio/AudioTrack";
import {
  BrandLockupScene,
  BrandMomentScene,
  CharacterIntroScene,
  CuriosityPanScene,
  EndCardScene,
  FeatureMomentScene,
  HookScene,
  InteractionScene,
  ProductCloseupScene,
  ProductRevealScene,
} from "../scenes/SunnySipScenes";

export interface CartoonAdProps {
  brief?: AdBrief;
}

export const CartoonAd: React.FC<CartoonAdProps> = ({ brief = defaultAdBrief }) => {
  const sceneMap: Record<string, React.FC<{ brief: AdBrief; scene: AdBrief["scenes"][number] }>> = {
    hook: HookScene,
    "character-intro": CharacterIntroScene,
    "curiosity-pan": CuriosityPanScene,
    "product-reveal": ProductRevealScene,
    "product-closeup": ProductCloseupScene,
    "character-interaction": InteractionScene,
    "visual-feature": FeatureMomentScene,
    "brand-moment": BrandMomentScene,
    "brand-lockup": BrandLockupScene,
    "end-card": EndCardScene,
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
        volume={0.3}
      />
      {brief.scenes.map((scene) => {
        const SceneComponent = sceneMap[scene.id] || HookScene;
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
