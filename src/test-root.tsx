import React from "react";
import { Composition, AbsoluteFill } from "remotion";
export const TestRoot: React.FC = () => (
  <Composition
    id="Test"
    component={() => <AbsoluteFill style={{ background: "linear-gradient(#06131f,#f6a94a)" }} />}
    durationInFrames={2}
    fps={30}
    width={1080}
    height={1920}
  />
);
