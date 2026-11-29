// EP03 completo: abertura + bloco 1 (quadros 0–580, composição Cinema) e blocos 2–10.
// Uma única trilha de som para o episódio inteiro, com a narração original como relógio.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import TL from "../../data/timeline.json";
import { Cinema } from "../Cinema";
import { Captions } from "../Abertura";
import { useFontsReady } from "../fonts";
import { BLOCOS, Q2, TYPE_B8, TYPE_B9 } from "./blocos";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const B1_END = Math.round(TL.blocos.b1.fim * TL.fps); // 581

// eventos de tecla: um clique por caractere, ritmo regular com leve variação
const keyTimes = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1) + ((i * 37) % 7) * 0.006);
const KEYS = [
  ...keyTimes("Resuma a evolução do plantão.".length, ...TYPE_B8.q1),
  ...keyTimes(Q2.length, ...TYPE_B8.q2),
  ...keyTimes("insuficiência cardíaca".length + 2, ...TYPE_B9),
];
const TICKS = [99.2, 102.3]; // inserção de cada token escolhido (bloco 6)

export const MasterSound: React.FC<{ from: number }> = ({ from }) => {
  const { fps } = useVideoConfig();
  const T = (f: number) => (f + from) / fps;
  const v = (f: number, pts: [number, number][]) => interpolate(T(f), pts.map((p) => p[0]), pts.map((p) => p[1]), clamp);
  // ambiente: sala → abafado (dentro da tela, 7,1–8,1 s) … e o caminho inverso no fim (152,3–158,8 s)
  const sala: [number, number][] = [[0, 0], [0.12, 1], [7.08, 1], [8.05, 0], [152.3, 0], [155.4, 0.55], [158.8, 1], [161.96, 1]];
  const tela: [number, number][] = [[7.08, 0], [8.05, 1], [152.3, 1], [155.6, 0]];
  return (
    <>
      <Audio src={staticFile(TL.audio.file)} trimBefore={from} />
      <Audio src={staticFile("sfx/teclas.wav")} trimBefore={from} />
      <Audio src={staticFile("sfx/transicao-fragmentos.wav")} trimBefore={from} />
      <Audio src={staticFile("sfx/ambiente-sala.wav")} trimBefore={from} volume={(f) => v(f, sala)} />
      <Audio src={staticFile("sfx/ambiente-tela.wav")} trimBefore={from} volume={(f) => v(f, tela)} />
      {KEYS.map((t, i) => {
        const f = Math.round(t * fps) - from;
        return f >= 0 ? <Sequence key={`k${i}`} from={f} durationInFrames={12}><Audio src={staticFile(`sfx/tecla_${(i % 4) + 1}.wav`)} /></Sequence> : null;
      })}
      {TICKS.map((t, i) => {
        const f = Math.round(t * fps) - from;
        return f >= 0 ? <Sequence key={`t${i}`} from={f} durationInFrames={14}><Audio src={staticFile("sfx/toque.wav")} /></Sequence> : null;
      })}
    </>
  );
};

/** Visual do episódio no quadro absoluto `abs`. */
const Visual: React.FC<{ abs: number }> = ({ abs }) => {
  const cur = useCurrentFrame();
  const ready = useFontsReady();
  const t = abs / TL.fps;
  if (abs < B1_END) return <Cinema from={abs - cur} fadeEnd={false} mute />;
  // limites dos blocos arredondados para quadros (o início do B02, 19,367 s, cai no quadro 581)
  const fr = (s: number) => Math.round(s * TL.fps);
  const b = BLOCOS.find((x) => abs >= fr(x.a) && abs < fr(x.b)) || (abs < fr(BLOCOS[0].b) ? BLOCOS[0] : BLOCOS[BLOCOS.length - 1]);
  const Comp = b.C;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ready ? (<><Comp t={t} frame={abs} />
        {/* véu escuro sob a legenda: separa o texto dos objetos claros do plano */}
        <div style={{ position: "absolute", left: 0, top: 1160, width: 1080, height: 380, opacity: (["B05", "B06", "B10"].includes(b.id) ? 1 : 0.4) * Math.max(0, ...TL.captions.map((c) => Math.min(interpolate(t, [c.in - 0.2, c.in], [0, 1], clamp), interpolate(t, [c.out, c.out + 0.25], [1, 0], clamp)))),
          background: "radial-gradient(ellipse 52% 50% at 50% 55%, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)" }} />
        <Captions t={t} /></>) : null}
    </AbsoluteFill>
  );
};

/** Trecho [from, from+dur) do episódio, com som (prévias de bloco e master). */
export const Trecho: React.FC<{ from: number; seam?: number | null }> = ({ from, seam = null }) => {
  const f = useCurrentFrame();
  const abs = f + from;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Visual abs={abs} />
      <MasterSound from={from} />
      {seam !== null && abs >= seam && abs < seam + 3 ? (
        <div style={{ position: "absolute", top: 40, right: 40, fontFamily: "Figtree", fontSize: 24, color: "#E5B85C" }}>emenda · q{seam}</div>
      ) : null}
    </AbsoluteFill>
  );
};
