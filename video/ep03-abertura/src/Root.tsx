import React from "react";
import { Composition } from "remotion";
import { Abertura } from "./Abertura";
import { Cinema } from "./Cinema";
import { Capa } from "./Capa";
import { Trecho } from "./ep03/Master";
import { BLOCOS } from "./ep03/blocos";
import timeline from "../data/timeline.json";

export const Root: React.FC = () => (
  <>
  {/* EP03 completo e, por bloco, a prévia (2 s do bloco anterior na cabeça) e o trecho limpo */}
  <Composition id="Capa" component={Capa} width={1080} height={1920} fps={timeline.fps} durationInFrames={1} />
  <Composition id="EP03" component={Trecho} width={1080} height={1920} fps={timeline.fps}
    durationInFrames={Math.round(timeline.totalSec * timeline.fps)} defaultProps={{ from: 0, seam: null }} />
  {BLOCOS.map((b) => {
    const a = Math.round(b.a * timeline.fps), z = Math.round(b.b * timeline.fps);
    return (
      <React.Fragment key={b.id}>
        <Composition id={`${b.id}-previa`} component={Trecho} width={1080} height={1920} fps={timeline.fps} durationInFrames={z - a + 60} defaultProps={{ from: a - 60, seam: a }} />
        <Composition id={b.id} component={Trecho} width={1080} height={1920} fps={timeline.fps} durationInFrames={z - a} defaultProps={{ from: a, seam: null }} />
      </React.Fragment>
    );
  })}
  {/* Bloco 1 · prévia com os 2 s finais da abertura na cabeça (avaliar a emenda) e trecho limpo */}
  <Composition id="B01-previa" component={Cinema} width={1080} height={1920} fps={timeline.fps}
    durationInFrames={Math.round(timeline.blocos.b1.fim * timeline.fps) - 276}
    defaultProps={{ from: 276, fadeEnd: false, seam: 336 }} />
  <Composition id="B01" component={Cinema} width={1080} height={1920} fps={timeline.fps}
    durationInFrames={Math.round(timeline.blocos.b1.fim * timeline.fps) - 336}
    defaultProps={{ from: 336, fadeEnd: false, seam: null }} />
  <Composition id="Master" component={Cinema} width={1080} height={1920} fps={timeline.fps}
    durationInFrames={Math.round(timeline.blocos.b1.fim * timeline.fps)}
    defaultProps={{ from: 0, fadeEnd: true, seam: null }} />
  <Composition
    id="Cinema"
    component={Cinema}
    width={1080}
    height={1920}
    fps={timeline.fps}
    durationInFrames={Math.round(timeline.durationSec * timeline.fps)}
  />
  <Composition
    id="Abertura"
    component={Abertura}
    width={1080}
    height={1920}
    fps={timeline.fps}
    durationInFrames={Math.round(timeline.durationSec * timeline.fps)}
  />
  </>
);
