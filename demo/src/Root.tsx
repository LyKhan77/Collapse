import React from "react";
import { Composition } from "remotion";
import { ReadmeTutorial } from "./compositions/ReadmeTutorial";
import { SocialDemo } from "./compositions/SocialDemo";
import "./styles.css";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Social16x9"
        component={SocialDemo}
        durationInFrames={1680}
        fps={60}
        width={1920}
        height={1080}
        defaultProps={{ orientation: "landscape" as const }}
      />
      <Composition
        id="Social9x16"
        component={SocialDemo}
        durationInFrames={1680}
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
    </>
  );
};
