// Peças compartilhadas dos blocos 2–10: placas renderizadas no Cycles, tela virtual em perspectiva,
// frase tokenizada medida com a fonte real e rótulos. Tudo é texto editável composto sobre o render 3D.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import TOK from "../../data/tokens.json";
import { C, FONT } from "../theme";

export const FPS = 30;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.42, 0, 0.58, 1);
const easeOutQ = Easing.bezier(0.16, 1, 0.3, 1);
/** 0→1 entre a e b (suave) */
export const k = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
export const kOut = (t: number, a: number, b: number) => k(t, a, b, easeOutQ);
/** aparece em a (dur) e some em b (dur) */
export const win = (t: number, a: number, b: number, d = 0.25) => Math.min(kOut(t, a, a + d), 1 - k(t, b - d, b));
export const AMBER = "#E8B04A";
export const MONO = "JetBrains Mono";

// ---------------------------------------------------------------------------
// Homografia: canvas retangular (W×H) → quadrilátero projetado da tela (px do vídeo)
// ---------------------------------------------------------------------------
type P = [number, number];
const solve = (A: number[][], b: number[]) => {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
};
export const homographyCSS = (W: number, H: number, q: { tl: P; tr: P; br: P; bl: P }) => {
  const src: P[] = [[0, 0], [W, 0], [W, H], [0, H]], dst: P[] = [q.tl, q.tr, q.br, q.bl];
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = solve(A, b); // h0..h7, h8 = 1
  return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
};

// ---------------------------------------------------------------------------
// Placa do monitor (Cycles, 125 %) + tela virtual com o conteúdo, ambos sob a mesma "câmera digital"
// ---------------------------------------------------------------------------
import MON from "../../data/planos/mon.json";
const MONQ = (MON as any).anchors[Object.keys((MON as any).anchors)[0]];
export const MON_QUAD = { tl: MONQ["canvas.tl"], tr: MONQ["canvas.tr"], br: MONQ["canvas.br"], bl: MONQ["canvas.bl"] } as { tl: P; tr: P; br: P; bl: P };

export type Push = { s: number; x: number; y: number }; // escala e ponto fixo (px do vídeo)
export const pushCSS = (p: Push) => ({ transformOrigin: `${p.x}px ${p.y}px`, transform: `scale(${p.s})` });

/** Tela virtual: 1080×1920 px mapeados sobre o vidro do monitor. O conteúdo soma luz ao vidro (screen). */
// O conteúdo é composto 150 px abaixo do topo da tela: fica no centro óptico do quadro,
// longe do reflexo quente do canto superior e acima da área da legenda.
export const SCREEN_DY = 150;
export const ScreenCanvas: React.FC<{ quad?: { tl: P; tr: P; br: P; bl: P }; children: React.ReactNode; opacity?: number }> = ({ quad = MON_QUAD, children, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: homographyCSS(1080, 1920, quad), mixBlendMode: "screen", opacity }}>
    <div style={{ position: "absolute", left: 0, top: SCREEN_DY, width: 1080, height: 1920 }}>{children}</div>
  </div>
);

export const MonitorShot: React.FC<{ push: Push; children?: React.ReactNode; plate?: string }> = ({ push, children, plate = "planos/mon/f09000.png" }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <AbsoluteFill style={pushCSS(push)}>
      <Img src={staticFile(plate)} style={{ width: 1080, height: 1920 }} />
      <ScreenCanvas>{children}</ScreenCanvas>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Quadros de um plano renderizado (sequência absoluta: planos/<plano>/fNNNNN.png) */
export const ShotFrames: React.FC<{ plano: string; frame: number }> = ({ plano, frame }) => (
  <Img src={staticFile(`planos/${plano}/f${String(frame).padStart(5, "0")}.png`)} style={{ position: "absolute", width: 1080, height: 1920 }} />
);

// ---------------------------------------------------------------------------
// Texto de tela e rótulos
// ---------------------------------------------------------------------------
export const ScreenText: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; weight?: number; opacity?: number; align?: "left" | "center"; w?: number; mono?: boolean; style?: React.CSSProperties }> = ({ x, y, size, children, color = C.ink, weight = 500, opacity = 1, align = "left", w = 900, mono = false, style }) => (
  <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, top: y, width: w, textAlign: align, fontFamily: mono ? MONO : FONT.screen, fontWeight: weight, fontSize: size, lineHeight: 1.12, color, opacity, whiteSpace: "pre", ...style }}>
    {children}
  </div>
);

/** Rótulo discreto (cinza) com destaque opcional em ciano; usado como camada sobre o vídeo. */
export const Tag: React.FC<{ x: number; y: number; children: React.ReactNode; opacity: number; align?: "left" | "center" | "right"; size?: number; w?: number }> = ({ x, y, children, opacity, align = "center", size = 30, w = 860 }) => (
  <div style={{ position: "absolute", top: y, left: align === "center" ? x - w / 2 : align === "right" ? x - w : x, width: w, textAlign: align, fontFamily: FONT.caption, fontWeight: 500, fontSize: size, lineHeight: 1.25, color: "#A3ADB7", opacity, textShadow: "0 1px 10px rgba(0,0,0,0.85)" }}>
    {children}
  </div>
);
export const Cy: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.cyan }}>{children}</span>;
export const ILUSTRA = <span style={{ letterSpacing: "0.16em", color: C.cyan, fontWeight: 600, fontSize: "0.82em" }}>ILUSTRAÇÃO</span>;

// ---------------------------------------------------------------------------
// Frase tokenizada (mesmas linhas da abertura), medida com a fonte real no navegador
// ---------------------------------------------------------------------------
export type Run = { token: number; line: number; text: string; start: number; x: number; w: number; idx: number; hanging: boolean };
const LINES = ["paciente em", "ventilação", "mecânica"], LINE_START = [0, 12, 23], WRAP = [11, 22];
export const WORDS = [ // índice de caracteres de cada palavra (para acender no ritmo da leitura)
  { a: 0, b: 8 }, { a: 9, b: 11 }, { a: 12, b: 22 }, { a: 23, b: 31 },
];
export const useRuns = (size: number) => useMemo(() => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `500 ${size}px "${FONT.screen}"`;
  const m = (s: string) => ctx.measureText(s).width;
  const runs: Run[] = []; let pos = 0;
  (TOK.pieces as { text: string }[]).forEach((p, token) => {
    const t0 = pos, t1 = pos + p.text.length; pos = t1;
    for (let line = 0; line < 3; line++) {
      const ls = LINE_START[line], le = ls + LINES[line].length;
      const a = Math.max(t0, ls), b = Math.min(t1, le);
      if (a >= b) continue;
      const text = TOK.text.slice(a, b);
      const w = m(text);
      runs.push({ token, line, text, start: a, x: m(LINES[line].slice(0, b - ls)) - w, w, idx: 0, hanging: WRAP.includes(t0) && a === ls });
    }
  });
  for (let l = 0; l < 3; l++) runs.filter((r) => r.line === l).forEach((r, i) => (r.idx = i));
  return { runs, space: m(" ") };
}, [size]);

/**
 * Frase com fragmentos. gap: vão entre fragmentos (px); boxes: opacidade das caixas;
 * wordLevel(i): brilho de cada palavra (0..1); tokenLevel(k): destaque de cada fragmento (0..1).
 */
export const Phrase: React.FC<{ x: number; y: number; size: number; pitch?: number; gap?: number; boxes?: number; wordLevel?: (i: number) => number; tokenLevel?: (k: number) => number; ids?: number; opacity?: number }> = ({ x, y, size, pitch = 1.5, gap = 0, boxes = 0, wordLevel = () => 1, tokenLevel = () => 0, ids = 0, opacity = 1 }) => {
  const { runs, space } = useRuns(size);
  const pad = size * 0.07;
  const wordOf = (ci: number) => WORDS.findIndex((w) => ci >= w.a && ci < w.b);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      {runs.map((r) => {
        const rx = r.x + r.idx * gap, top = r.line * size * pitch;
        const hl = tokenLevel(r.token);
        const left = rx - pad - (r.hanging ? space : 0), w = r.w + 2 * pad + (r.hanging ? space : 0);
        const chars = [...r.text];
        return (
          <React.Fragment key={`${r.token}-${r.line}`}>
            {boxes > 0 ? (
              <div style={{ position: "absolute", left, top: top + size * 0.06, width: w, height: size * 1.2, borderRadius: size * 0.13, boxSizing: "border-box",
                border: `${Math.max(2, size * 0.022)}px solid rgba(${C.cyanRGB}, ${(0.55 + 0.45 * hl) * boxes})`,
                background: `rgba(${C.cyanRGB}, ${(0.05 + 0.16 * hl) * boxes})`, boxShadow: hl > 0 ? `0 0 ${size * 0.3}px rgba(${C.cyanRGB}, ${0.35 * hl * boxes})` : undefined }} />
            ) : null}
            {boxes > 0 && (r.hanging || r.text.startsWith(" ")) ? (
              <div style={{ position: "absolute", left: (r.hanging ? rx - space : rx) + space * 0.15, top: top + size * 0.98, width: space * 0.7, height: size * 0.1, boxSizing: "border-box",
                border: `2px solid rgba(${C.cyanRGB}, ${0.8 * boxes})`, borderTop: "none" }} />
            ) : null}
            <div style={{ position: "absolute", left: rx, top, fontFamily: FONT.screen, fontWeight: 500, fontSize: size, lineHeight: `${size * 1.32}px`, whiteSpace: "pre" }}>
              {chars.map((c, i) => {
                const lv = wordOf(r.start + i) >= 0 ? wordLevel(wordOf(r.start + i)) : 1;
                return <span key={i} style={{ color: hl > 0.5 ? "#FFFFFF" : C.ink, opacity: 0.38 + 0.62 * lv }}>{c}</span>;
              })}
            </div>
            {ids > 0 ? (
              <div style={{ position: "absolute", left: left, width: w, top: top + size * 1.3, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: size * 0.34, color: "#BFE9F2", opacity: ids }}>
                {(TOK.pieces as { id: number }[])[r.token].id}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Cursor de texto (pisca quando parado) */
export const Caret: React.FC<{ x: number; y: number; size: number; t: number; typing?: boolean; opacity?: number }> = ({ x, y, size, t, typing = false, opacity = 1 }) => {
  const on = typing || Math.floor(t * 1.9) % 2 === 0;
  return <div style={{ position: "absolute", left: x, top: y + size * 0.12, width: Math.max(3, size * 0.055), height: size * 1.02, background: C.ink, opacity: on ? opacity : 0, borderRadius: 2 }} />;
};

export const measure = (text: string, size: number, family = FONT.screen, weight = 500) => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `${weight} ${size}px "${family}"`;
  return ctx.measureText(text).width;
};
