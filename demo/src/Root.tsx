import React from "react";
import { Composition } from "remotion";
import { ReadmeTutorial } from "./compositions/ReadmeTutorial";
import { SocialDemo } from "./compositions/SocialDemo";
import { Promo } from "./promo/Promo";
import { ReadmeTutorialV2, TUTORIAL_FPS, TUTORIAL_FRAMES } from "./tutorial/ReadmeTutorialV2";
import "./styles.css";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Social16x9"
        component={SocialDemo}
        durationInFrames={1320}
        fps={60}
        width={1920}
        height={1080}
        defaultProps={{ orientation: "landscape" as const }}
      />
      <Composition
        id="Social9x16"
        component={SocialDemo}
        durationInFrames={1320}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ orientation: "vertical" as const }}
      />
      <Composition
        id="ReadmeTutorial"
        component={ReadmeTutorial}
        durationInFrames={360}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition id="Promo16x9" component={Promo} durationInFrames={3600} fps={60} width={1920} height={1080} defaultProps={{ cut: "master" as const }} />
      <Composition id="Promo9x16" component={Promo} durationInFrames={1800} fps={60} width={1080} height={1920} defaultProps={{ cut: "cut30" as const }} />
      <Composition id="PromoGif" component={Promo} durationInFrames={720} fps={60} width={1920} height={1080} defaultProps={{ cut: "gif" as const }} />
      <Composition id="ReadmeTutorialV2" component={ReadmeTutorialV2} durationInFrames={TUTORIAL_FRAMES} fps={TUTORIAL_FPS} width={1920} height={1080} />
    </>
  );
};
