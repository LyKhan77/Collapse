import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import { LatticeBg } from "../components/LatticeBg";
import { CollapseWipe, OrientationContext, type SceneProps } from "./kit";
import { C } from "./theme";
import { CUTS, type CutName, type SceneId } from "./timeline";
import { Hook } from "./scenes/Hook";
import { Reveal } from "./scenes/Reveal";
import { Outro } from "./scenes/Outro";
import { Paste } from "./scenes/Paste";
import { Video } from "./scenes/Video";
import { Audio as AudioScene } from "./scenes/Audio";
import { Trim } from "./scenes/Trim";
import { Thumb } from "./scenes/Thumb";
import { Queue } from "./scenes/Queue";
import { Phone } from "./scenes/Phone";
import { Engine } from "./scenes/Engine";

const SCENES: Record<SceneId, React.FC<SceneProps>> = {
  hook: Hook,
  reveal: Reveal,
  paste: Paste,
  video: Video,
  audio: AudioScene,
  trim: Trim,
  thumb: Thumb,
  queue: Queue,
  phone: Phone,
  engine: Engine,
  outro: Outro,
};

const NON_FEATURE: SceneId[] = ["hook", "reveal", "outro"];

export const Promo: React.FC<{ cut: CutName }> = ({ cut }) => {
  const { fps, width, height } = useVideoConfig();
  const { scenes } = CUTS[cut];
  const loop = cut === "gif";
  let n = 0;
  let acc = 0;
  return (
    <OrientationContext.Provider value={height > width}>
      <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: "var(--sans)", overflow: "hidden" }}>
        <LatticeBg />
        {cut !== "gif" && <Audio src={staticFile(cut === "cut30" ? "lofi_cut30.wav" : "lofi_master60.wav")} volume={0.85} />}
        <Series>
          {scenes.map((s, i) => {
            // Round cumulative time, not each scene, so frames always add up to the composition length.
            const from = Math.round(acc * fps);
            acc += s.sec;
            const d = Math.round(acc * fps) - from;
            const Scene = SCENES[s.id];
            if (!NON_FEATURE.includes(s.id)) n++;
            return (
              <Series.Sequence key={i} durationInFrames={d}>
                <CollapseWipe dur={d} enter={loop || i > 0} exit={loop || i < scenes.length - 1}>
                  <Scene dur={d} num={String(n).padStart(2, "0")} />
                </CollapseWipe>
              </Series.Sequence>
            );
          })}
        </Series>
      </AbsoluteFill>
    </OrientationContext.Provider>
  );
};
