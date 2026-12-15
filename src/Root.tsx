import { Composition } from "remotion";
import { CartoonAd } from "./compositions/CartoonAd";
import { PagefortAd, pagefortBrief } from "./compositions/PagefortAd";
import { ShortsAd } from "./compositions/ShortsAd";
import { UniversalAd } from "./compositions/UniversalAd";
import pagefortShortsBrief from "../ads/pagefort/shorts-brief.json";
import { AdBrief, defaultAdBrief } from "./config/adConfig";

const TOTAL_FRAMES = defaultAdBrief.scenes.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);
const PAGEFORT_FRAMES = pagefortBrief.scenes.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);
const PAGEFORT_SHORTS_FRAMES = pagefortShortsBrief.scenes.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Pagefort-Landscape"
        component={PagefortAd}
        durationInFrames={PAGEFORT_FRAMES}
        fps={pagefortBrief.fps}
        width={1920}
        height={1080}
        defaultProps={{
          brief: pagefortBrief,
        }}
      />
      <Composition
        id="Pagefort-Vertical"
        component={PagefortAd}
        durationInFrames={PAGEFORT_FRAMES}
        fps={pagefortBrief.fps}
        width={1080}
        height={1920}
        defaultProps={{
          brief: {
            ...pagefortBrief,
            aspectRatio: "9:16",
          },
        }}
      />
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
      <Composition
        id="Pagefort-Shorts"
        component={ShortsAd}
        durationInFrames={PAGEFORT_SHORTS_FRAMES}
        fps={pagefortShortsBrief.fps}
        width={1080}
        height={1920}
        defaultProps={{
          brief: pagefortShortsBrief as AdBrief,
        }}
      />
      <Composition
        id="AdStudio-Shorts"
        component={ShortsAd}
        calculateMetadata={({ props }) => {
          const b = props.brief as AdBrief;
          const dur = b.scenes.reduce((sum, s) => sum + s.durationFrames, 0);
          return { durationInFrames: dur, fps: b.fps };
        }}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          brief: {
            ...defaultAdBrief,
            aspectRatio: "9:16",
          },
        }}
      />
      <Composition
        id="UniversalAd-Landscape"
        component={UniversalAd}
        calculateMetadata={({ props }) => {
          const b = (props.brief as AdBrief) ?? defaultAdBrief;
          return {
            durationInFrames: b.scenes.reduce((s, sc) => s + sc.durationFrames, 0),
            fps: b.fps,
          };
        }}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ brief: defaultAdBrief }}
      />
      <Composition
        id="UniversalAd-Vertical"
        component={UniversalAd}
        calculateMetadata={({ props }) => {
          const b = (props.brief as AdBrief) ?? defaultAdBrief;
          return {
            durationInFrames: b.scenes.reduce((s, sc) => s + sc.durationFrames, 0),
            fps: b.fps,
          };
        }}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ brief: { ...defaultAdBrief, aspectRatio: "9:16" } }}
      />
      <Composition
        id="UniversalAd-Square"
        component={UniversalAd}
        calculateMetadata={({ props }) => {
          const b = (props.brief as AdBrief) ?? defaultAdBrief;
          return {
            durationInFrames: b.scenes.reduce((s, sc) => s + sc.durationFrames, 0),
            fps: b.fps,
          };
        }}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ brief: { ...defaultAdBrief, aspectRatio: "1:1" } }}
      />
      <Composition
        id="UniversalAd-Feed"
        component={UniversalAd}
        calculateMetadata={({ props }) => {
          const b = (props.brief as AdBrief) ?? defaultAdBrief;
          return {
            durationInFrames: b.scenes.reduce((s, sc) => s + sc.durationFrames, 0),
            fps: b.fps,
          };
        }}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{ brief: { ...defaultAdBrief, aspectRatio: "4:5" } }}
      />
    </>
  );
};
