import { Composition } from "remotion";
import { CartoonAd } from "./compositions/CartoonAd";
import { defaultAdBrief } from "./config/adConfig";

const TOTAL_FRAMES = defaultAdBrief.scenes.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CartoonAd-Landscape"
        component={CartoonAd}
        durationInFrames={TOTAL_FRAMES}
        fps={defaultAdBrief.fps}
        width={1920}
        height={1080}
        defaultProps={{
          brief: defaultAdBrief,
        }}
      />
      <Composition
        id="CartoonAd-Vertical"
        component={CartoonAd}
        durationInFrames={TOTAL_FRAMES}
        fps={defaultAdBrief.fps}
        width={1080}
        height={1920}
        defaultProps={{
          brief: {
            ...defaultAdBrief,
            aspectRatio: "9:16",
          },
        }}
      />
    </>
  );
};
