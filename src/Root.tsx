import React from "react";
import { Composition } from "remotion";
// @ts-ignore - file scenes/*.mjs memakai JS murni (React.createElement)
import { KesianganKhaibar, TOTAL_FRAMES, FPS } from "../scenes/kesianganKhaibar.mjs";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KesianganKhaibar"
      component={KesianganKhaibar}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
