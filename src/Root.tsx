import React from "react";
import { Composition } from "remotion";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/newsreader/600.css";
import "@fontsource/newsreader/700.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import RuteRahasiaHijrah, { PosterCard, TIMELINE } from "../scenes/ruteRahasiaHijrah.mjs";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RuteRahasiaHijrah"
        component={RuteRahasiaHijrah}
        durationInFrames={TIMELINE.totalFrames}
        fps={TIMELINE.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="Thumbnail"
        component={PosterCard}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
