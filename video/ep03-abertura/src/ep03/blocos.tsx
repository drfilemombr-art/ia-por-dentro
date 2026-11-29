// Blocos 2–10 do EP03. Tempos = segundos absolutos da narração original (medidos; ver docs/EP03_mapa_narracao.md).
// Cada bloco recebe t (s) e frame (absoluto). Placas e planos 3D vêm do Blender (blender/planos.py).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT } from "../theme";
import B5A from "../../data/planos/b5.json";
import B6A from "../../data/planos/b6.json";
import B10A from "../../data/planos/b10.json";
import { AMBER, Caret, clamp, Cy, homographyCSS, ILUSTRA, k, kOut, measure, MONO, MonitorShot, Phrase, Push, ScreenCanvas, ScreenText, ShotFrames, Tag, win } from "./base";

type BP = { t: number; frame: number };
const anchor = (A: any, frame: number, name: string): [number, number] => {
  const a = A.anchors[String(frame)] || A.anchors[Object.keys(A.anchors).sort((x, y) => +x - +y).reduce((p, c) => (+c <= frame ? c : p))];
  return a[name];
};
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const pushBetween = (t: number, keys: [number, Push][]): Push => {
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, pa] = keys[i - 1], [tb, pb] = keys[i];
    if (t >= tb) p = pb;
    else if (t > ta) { const x = k(t, ta, tb); p = { s: mix(pa.s, pb.s, x), x: mix(pa.x, pb.x, x), y: mix(pa.y, pb.y, x) }; break; }
  }
  return p;
};
const P0: Push = { s: 1, x: 540, y: 800 };

// Frase-base (mesma geometria nos blocos 2 e 3)
const PH = { x: 236, y: 400, size: 110 };

// ===========================================================================
// Bloco 2 · O olhar do médico (19,37–39,20)
// ===========================================================================
const ECG: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  // traçado regular, levemente acelerado (~2 batimentos/s), visto como reflexo distante no vidro
  const beat = 0.5, pxs = 380, W = 1300;
  const shape = (u: number) => { // u em [0,1) dentro do batimento
    if (u < 0.08) return -6 * Math.sin((u / 0.08) * Math.PI);             // P
    if (u > 0.16 && u < 0.19) return 8 * ((u - 0.16) / 0.03);               // Q
    if (u >= 0.19 && u < 0.22) return 8 - 78 * ((u - 0.19) / 0.03);         // R
    if (u >= 0.22 && u < 0.26) return -70 + 82 * ((u - 0.22) / 0.04);       // S
    if (u > 0.36 && u < 0.52) return -14 * Math.sin(((u - 0.36) / 0.16) * Math.PI); // T
    return 0;
  };
  let d = "";
  for (let x = 0; x <= W; x += 3) {
    const tt = t - (W - x) / pxs; const u = ((tt / beat) % 1 + 1) % 1;
    d += `${x === 0 ? "M" : "L"}${x - 110},${shape(u).toFixed(1)} `;
  }
  return (
    <svg style={{ position: "absolute", left: 0, top: 760, width: 1080, height: 200, overflow: "visible", opacity, filter: "blur(2.2px)" }}>
      <path d={d} transform="translate(0,100)" fill="none" stroke="#E9D7B8" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

export const B2: React.FC<BP> = ({ t }) => {
  const size = 150, word = "taquicardia", a = "taqui", b = "cardia";
  const wa = measure(a, size), wb = measure(b, size);
  const gap = 40 * k(t, 26.37, 27.1);
  const x0 = 540 - (wa + wb + gap) / 2, y = 330;
  const lt = k(t, 23.2, 23.45) * (1 - k(t, 24.55, 24.8));
  const lc = k(t, 24.55, 24.8);
  const wordO = 1 - k(t, 29.4, 30.3);
  const ann = 1 - k(t, 29.4, 30.0);
  const phraseO = kOut(t, 31.3, 32.1);
  const boxes = k(t, 34.3, 35.0);
  const pulse = k(t, 37.08, 37.5) * (1 - 0.5 * k(t, 37.9, 38.6));
  const push = pushBetween(t, [[19.37, P0], [26.3, P0], [29.3, { s: 1.05, x: 540, y: 570 }], [30.4, P0]]);
  const glow = (v: number) => (v > 0 ? `0 0 ${30 * v}px rgba(${C.cyanRGB},${0.55 * v})` : "none");
  return (
    <MonitorShot push={push}>
      <ECG t={t} opacity={0.11 * win(t, 21.0, 30.3, 0.8)} />
      <ScreenText x={540} y={250} size={30} align="center" color="#8E99A4" opacity={win(t, 22.9, 30.2, 0.3)}>analogia médica</ScreenText>
      <div style={{ position: "absolute", left: x0, top: y, fontFamily: FONT.screen, fontWeight: 500, fontSize: size, whiteSpace: "pre", opacity: wordO }}>
        <span style={{ color: lt > 0.5 ? C.cyan : C.ink, textShadow: glow(lt) }}>{a}</span>
        <span style={{ display: "inline-block", width: gap }} />
        <span style={{ color: lc > 0.5 ? C.cyan : C.ink, textShadow: glow(lc) }}>{b}</span>
      </div>
      <ScreenText x={x0 + wa / 2} y={y + 200} size={58} align="center" color="#BCEFF6" opacity={kOut(t, 23.3, 23.7) * ann}>rápido</ScreenText>
      <ScreenText x={x0 + wa + gap + wb / 2} y={y + 200} size={58} align="center" color="#BCEFF6" opacity={kOut(t, 24.65, 25.05) * ann}>coração</ScreenText>
      <div style={{ position: "absolute", left: x0, top: y + 178, width: wa, height: 3, background: C.cyan, opacity: lt * 0.8 * wordO }} />
      <div style={{ position: "absolute", left: x0 + wa + gap, top: y + 178, width: wb, height: 3, background: C.cyan, opacity: lc * 0.8 * wordO }} />
      {/* a frase do paciente, no mesmo campo */}
      <ScreenText x={540} y={300} size={30} align="center" color="#8E99A4" opacity={k(t, 33.15, 33.6)}>
        {ILUSTRA}  ·  tokenizador o200k_base (OpenAI)
      </ScreenText>
      <Phrase x={PH.x} y={PH.y} size={PH.size} gap={18 * boxes} boxes={boxes} tokenLevel={() => pulse} opacity={phraseO} />
      <ScreenText x={540} y={PH.y + PH.size * 1.5 * 3 + 20} size={36} align="center" color="#BFE9F2" opacity={k(t, 37.2, 37.7)}>7 tokens</ScreenText>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 3 · Uma frase em português (39,20–56,68)
// ===========================================================================
const WORD_T = [40.52, 41.24, 41.48, 42.12];
export const B3: React.FC<BP> = ({ t }) => {
  const dim = k(t, 39.4, 39.8);
  const wordLevel = (i: number) => Math.max(1 - dim, k(t, WORD_T[i] - 0.05, WORD_T[i] + 0.12));
  const emH = k(t, 43.1, 43.5) * (1 - k(t, 45.6, 45.85));
  const venH = k(t, 45.95, 46.3) * (1 - k(t, 49.4, 49.8));
  const tokenLevel = (tk: number) => (tk === 2 ? emH : tk === 3 || tk === 4 ? venH : 0);
  const phraseO = 1 - k(t, 51.0, 51.7);
  // posições aproximadas (px do vídeo) de " em" e "ventilação" para a aproximação digital
  const push = pushBetween(t, [[39.2, P0], [43.05, P0], [44.0, { s: 1.38, x: 720, y: 620 }], [45.85, { s: 1.38, x: 720, y: 620 }], [46.8, { s: 1.32, x: 420, y: 790 }], [49.45, { s: 1.32, x: 420, y: 790 }], [50.6, P0]]);
  const rulerO = kOut(t, 52.9, 53.5);
  const cells = [55.56, 55.7, 55.84, 55.98].map((ti) => kOut(t, ti, ti + 0.18));
  const RX = 240, RW = 600, RY = 760;
  return (
    <MonitorShot push={push}>
      <Phrase x={PH.x} y={PH.y} size={PH.size} gap={18} boxes={0.55} wordLevel={wordLevel} tokenLevel={tokenLevel} opacity={phraseO} />
      <ScreenText x={540} y={PH.y + PH.size * 1.5 * 3 + 30} size={38} align="center" color="#DDF6FA" opacity={emH}>1 palavra · 1 token</ScreenText>
      <ScreenText x={540} y={PH.y + PH.size * 1.5 * 3 + 30} size={38} align="center" color="#DDF6FA" opacity={venH}>1 palavra · 2 tokens</ScreenText>
      {/* régua na superfície do monitor */}
      <div style={{ opacity: rulerO }}>
        <ScreenText x={540} y={520} size={40} align="center" color="#8E99A4">Inglês · média aproximada</ScreenText>
        <ScreenText x={540} y={600} size={64} align="center" weight={600}>1 token <Cy>≈</Cy> 4 caracteres</ScreenText>
        <div style={{ position: "absolute", left: RX - 60, top: RY, width: RW + 120, height: 3, background: "rgba(236,239,242,0.55)" }} />
        {Array.from({ length: 13 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: RX - 60 + i * ((RW + 120) / 12), top: RY - (i % 3 === 0 ? 22 : 12), width: 2, height: i % 3 === 0 ? 22 : 12, background: "rgba(236,239,242,0.5)" }} />
        ))}
        {cells.map((c, i) => (
          <div key={i} style={{ position: "absolute", left: RX + i * (RW / 4) + 14, top: RY + 26, width: RW / 4 - 28, height: 96, borderRadius: 10, border: `3px solid rgba(${C.cyanRGB},${0.25 + 0.75 * c})`, background: `rgba(${C.cyanRGB},${0.18 * c})` }} />
        ))}
        <div style={{ position: "absolute", left: RX, top: RY + 140, width: RW, height: 18, borderLeft: `3px solid ${C.cyan}`, borderRight: `3px solid ${C.cyan}`, borderBottom: `3px solid ${C.cyan}`, opacity: k(t, 55.98, 56.2) }} />
        <ScreenText x={540} y={RY + 176} size={30} align="center" color="#8E99A4" opacity={k(t, 53.4, 53.9)}>regra prática · OpenAI e Google (documentação)</ScreenText>
      </div>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 4 · O idioma muda a conta (56,68–75,90)
// ===========================================================================
export const B4: React.FC<BP> = ({ t }) => {
  const RX = 200, RY = 760, UNIT = 400;
  const barsO = 1 - k(t, 68.45, 69.1);
  const en = kOut(t, 62.0, 62.8), it = kOut(t, 63.72, 64.6);
  const enEm = k(t, 67.75, 68.0), itEm = k(t, 66.65, 66.9) * (1 - enEm);
  const copies = k(t, 69.9, 70.6);
  const names = [73.42, 74.2, 75.32].map((ti) => kOut(t, ti, ti + 0.3));
  const ask = kOut(t, 72.3, 72.8);
  const lastO = 1 - k(t, 75.55, 75.85);
  const push = pushBetween(t, [[56.68, P0], [75.5, P0], [75.9, { s: 1.22, x: 150, y: 670 }]]);
  const bar = (y: number, w: number, label: string, em: number, l2: string) => (
    <>
      <div style={{ position: "absolute", left: RX, top: y, width: w, height: 70, borderRadius: 12, background: `rgba(220,235,245,${0.10 + 0.08 * em})`, border: `2px solid rgba(220,235,245,${0.38 + 0.4 * em})`, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)" }} />
      <ScreenText x={RX} y={y - 58} size={42} color={em > 0.5 ? "#FFFFFF" : "#C9D2DA"}>{label} <span style={{ color: C.cyan }}>{l2}</span></ScreenText>
    </>
  );
  const PH1 = "paciente em ventilação mecânica";
  return (
    <MonitorShot push={push}>
      {/* eixo: a régua do bloco anterior vira a linha de base */}
      <div style={{ opacity: barsO }}>
        <div style={{ position: "absolute", left: RX - 60, top: RY, width: 720, height: 3, background: "rgba(236,239,242,0.55)" }} />
        {en > 0 ? bar(RY - 270, UNIT * en, "Inglês", enEm, "1×") : null}
        {it > 0 ? bar(RY - 130, UNIT * 1.5 * it, "Italiano", itEm, "≈ 1,5×") : null}
        <ScreenText x={540} y={RY + 40} size={30} align="center" color="#8E99A4" opacity={kOut(t, 59.25, 59.7)}>Petrov et al., 2023 · Universidade de Oxford</ScreenText>
        <ScreenText x={540} y={RY + 84} size={30} align="center" color="#8E99A4" opacity={kOut(t, 61.0, 61.5)}>tokens para o mesmo conteúdo · tokenizador avaliado no estudo</ScreenText>
      </div>
      {/* a mesma frase, três vezes */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ opacity: copies * (i === 0 ? 1 : lastO) }}>
          <ScreenText x={150} y={430 + i * 190} size={30} color={C.cyan} opacity={names[i]}>{["Claude", "ChatGPT", "Gemini"][i]}</ScreenText>
          <ScreenText x={150} y={470 + i * 190} size={60}>{PH1}</ScreenText>
        </div>
      ))}
      <ScreenText x={540} y={1010} size={40} align="center" color="#DDE3E8" opacity={ask * lastO}>Quantos tokens? <span style={{ color: C.cyan }}>Depende do modelo.</span></ScreenText>
      <Caret x={140} y={470} size={60} t={t} opacity={k(t, 75.5, 75.7)} />
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 5 · Do token ao vetor (75,90–88,68) — plano 3D "b5"
// ===========================================================================
export const B5: React.FC<BP> = ({ t, frame }) => {
  const A = (n: string) => anchor(B5A, frame, `b5.${n}`);
  const [px, py] = A("pac"), [ix, iy] = A("id");
  const sheet = win(t, 76.9, 80.6, 0.35);
  const sel = kOut(t, 78.0, 78.35);
  const rows = [
    { id: 77913, tx: "· · ·", blur: true }, { id: 77914, tx: "␣consac" }, { id: 77915, tx: "pac", sel: true }, { id: 77916, tx: "␣katoa" }, { id: 77917, tx: "· · ·", blur: true },
  ];
  const SX = 600, SY = py - 140;
  const [lx, ly] = A("linha"), [mx, my] = A("linha_meio");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotFrames plano="b5" frame={frame} />
      {/* no plano aberto da tabela, a borda do token " em" entra pelo alto do quadro: máscara */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 560, opacity: k(t, 85.3, 85.8), background: "linear-gradient(#000 0%, #000 72%, rgba(0,0,0,0) 100%)" }} />
      {/* folha de consulta: um índice tipográfico; só uma linha nítida */}
      <div style={{ position: "absolute", left: SX, top: SY, width: 400, opacity: sheet }}>
        <div style={{ fontFamily: FONT.caption, fontSize: 26, color: "#8E99A4", marginBottom: 14, letterSpacing: "0.02em" }}>vocabulário · o200k_base</div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", gap: 26, alignItems: "baseline", fontFamily: MONO, fontSize: 36, lineHeight: "62px", color: r.sel ? (sel > 0.5 ? C.cyan : C.ink) : "#AEB6BF",
            filter: r.sel ? "none" : `blur(${r.blur ? 3 : 1.6}px)`, opacity: r.sel ? 1 : 0.55, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ width: 130 }}>{r.id}</span><span style={{ fontFamily: FONT.screen }}>{r.tx}</span>
          </div>
        ))}
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: sheet * sel }}>
        <path d={`M ${SX - 10} ${SY + 14 + 62 * 2 + 44} C ${SX - 120} ${SY + 200}, ${ix + 90} ${iy - 20}, ${ix + 62} ${iy - 6}`} stroke={C.cyan} strokeWidth={2.5} fill="none" />
      </svg>
      <Tag x={540} y={SY + 400} opacity={sheet * kOut(t, 78.9, 79.4)}>o número é a <Cy>posição do token no vocabulário</Cy> (ID)</Tag>
      <Tag x={540} y={230} size={26} opacity={win(t, 80.6, 88.6, 0.4)}>{ILUSTRA}  ·  valores e padrões simulados</Tag>
      <Tag x={lx} y={ly - 92} align="left" size={28} w={700} opacity={win(t, 81.7, 85.2, 0.3)}>linha 77915 da tabela de vetores</Tag>
      <Tag x={mx} y={my - 150} align="left" size={64} w={500} opacity={win(t, 82.4, 85.2, 0.3)}><span style={{ color: C.cyan, fontWeight: 600 }}>vetor</span></Tag>
      <Tag x={mx} y={my - 74} align="left" size={28} w={700} opacity={win(t, 82.6, 85.2, 0.3)}>milhares de valores · aqui, ilustrativos …</Tag>
      <Tag x={540} y={660} size={32} opacity={kOut(t, 85.9, 86.5)}>vetores com <Cy>padrões parecidos</Cy></Tag>
    </AbsoluteFill>
  );
};

// ===========================================================================
// Bloco 6 · Como a frase avança (88,68–103,14) — plano 3D "b6" + monitor
// ===========================================================================
const TOKS = ["pac", "iente", "␣em", "␣ventil", "ação", "␣mec", "ânica"];
const Sp: React.FC<{ s: string }> = ({ s }) => (s.startsWith("␣") ? (
  <><span style={{ display: "inline-block", width: "0.32em", height: "0.12em", borderLeft: "2px solid currentColor", borderRight: "2px solid currentColor", borderBottom: "2px solid currentColor", marginRight: "0.08em", opacity: 0.8 }} />{s.slice(1)}</>
) : <>{s}</>);

export const B6: React.FC<BP> = ({ t, frame }) => {
  if (t < 96.4) {
    const A = (n: string) => anchor(B6A, frame, `b6.${n}`);
    const lab = kOut(t, 90.6, 91.2);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <ShotFrames plano="b6" frame={frame} />
        {/* rótulos ficam dentro do quadro e fora da faixa da legenda */}
        {TOKS.map((s, i) => { const [x, y] = A(`tok${i}`); const cx = Math.min(1000, Math.max(80, x)); const vis = x > 30 && x < 1110 && y + 40 < 1180 ? 1 : 0; return (
          <div key={i} style={{ position: "absolute", left: cx - 80, top: y + 6, width: 160, textAlign: "center", fontFamily: FONT.screen, fontWeight: 500, fontSize: 28, color: i === 6 ? C.cyan : "#D5DCE2", opacity: vis * 0.9 * kOut(t, 89.2, 89.8), textShadow: "0 1px 8px #000" }}><Sp s={s} /></div>
        ); })}
        {(() => { const [, y] = A("atual"); return <Tag x={1040} y={y - 74} align="right" size={28} w={320} opacity={lab}>posição atual ↓</Tag>; })()}
        {[0, 1, 2].map((kk) => { const [, y] = A(`camada${kk}`); return <Tag key={kk} x={48} y={y - 30} align="left" size={26} w={240} opacity={kOut(t, 93.2 + kk * 0.35, 93.6 + kk * 0.35) * (y < 1180 ? 1 : 0)}>camada {kk + 1}</Tag>; })}
        <Tag x={540} y={230} size={26} opacity={kOut(t, 89.5, 90.2)}>{ILUSTRA}  ·  camadas simplificadas</Tag>
      </AbsoluteFill>
    );
  }
  // probabilidades na superfície do monitor
  const X = 120, Y = 420;
  const base = "O paciente está";
  // tamanho escolhido para que a frase completa ("… em ventil" + cursor) caiba na tela virtual
  const size = Math.min(92, Math.floor((92 * 820) / measure(base + " em ventil", 92)));
  const w0 = measure(base, size);
  const step1 = kOut(t, 98.7, 99.2), step2 = kOut(t, 101.9, 102.3);
  const recalc = k(t, 101.08, 101.5);
  const cand1 = [{ s: " em", p: 0.62 }, { s: " grave", p: 0.23 }, { s: " consciente", p: 0.15 }];
  const cand2 = [{ s: " ventil", p: 0.48 }, { s: " uso", p: 0.3 }, { s: " coma", p: 0.12 }];
  const cands = recalc < 0.5 ? cand1 : cand2;
  const listO = kOut(t, 96.6, 97.2) * (recalc < 0.5 ? 1 - k(t, 100.9, 101.1) : k(t, 101.1, 101.5));
  const wEm = measure(" em", size), wV = measure(" ventil", size);
  const BY = 700;
  const chosen = recalc < 0.5 ? 0 : 0;
  const selHL = recalc < 0.5 ? k(t, 98.5, 98.7) : k(t, 101.7, 101.9);
  return (
    <MonitorShot push={P0}>
      <ScreenText x={X} y={Y} size={size}>{base}</ScreenText>
      {/* fragmentos acrescentados, um por vez, com a caixa do token */}
      {[{ s: " em", w: wEm, x: X + w0, a: step1 }, { s: " ventil", w: wV, x: X + w0 + wEm, a: step2 }].map((p, i) => (
        <div key={i} style={{ opacity: p.a, transform: `translateY(${(1 - p.a) * 220}px)` }}>
          <div style={{ position: "absolute", left: p.x, top: Y + 8, width: p.w + 8, height: size * 1.16, borderRadius: 12, border: `2px solid rgba(${C.cyanRGB},0.7)`, background: `rgba(${C.cyanRGB},0.08)` }} />
          <ScreenText x={p.x} y={Y} size={size} color="#FFFFFF">{p.s}</ScreenText>
        </div>
      ))}
      <Caret x={X + w0 + wEm * step1 + wV * step2 + 6} y={Y} size={size} t={t} />
      <div style={{ opacity: listO }}>
        <ScreenText x={X} y={BY - 70} size={30} color="#8E99A4">próximo token · probabilidades ({ILUSTRA})</ScreenText>
        {cands.map((c, i) => (
          <div key={i}>
            <ScreenText x={X} y={BY + i * 110} size={46} color={i === chosen && selHL > 0.5 ? C.cyan : "#DDE3E8"} mono><Sp s={c.s.replace(" ", "␣")} /></ScreenText>
            <div style={{ position: "absolute", left: X + 330, top: BY + i * 110 + 14, width: 520 * c.p * kOut(t, (recalc < 0.5 ? 96.7 : 101.2) + i * 0.1, (recalc < 0.5 ? 97.3 : 101.7) + i * 0.1), height: 34, borderRadius: 8,
              background: i === chosen ? `rgba(${C.cyanRGB},${0.35 + 0.45 * selHL})` : "rgba(220,235,245,0.22)" }} />
          </div>
        ))}
      </div>
      <ScreenText x={540} y={1040} size={32} align="center" color="#8E99A4" opacity={k(t, 102.2, 102.6)}>cada passo acrescenta um token</ScreenText>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 7 · Quanto cabe de uma vez (103,14–123,40) — monitor + livros
// ===========================================================================
const NOTE = ["Evolução · plantão noturno", "Paciente em ventilação mecânica,", "estável, sem intercorrências.", "Manter sedação; reavaliar às 6h."];
const MORE = ["03h · gasometria sem alterações.", "04h · família informada.", "05h · sem intercorrências.", "Plano: reavaliar parâmetros às 6h."];
const Index: React.FC<{ t: number; active: number; o: number }> = ({ t, active, o }) => (
  <div style={{ position: "absolute", left: 140, top: 250, display: "flex", gap: 34, opacity: o, fontFamily: FONT.caption, fontSize: 30 }}>
    {["contexto", "custo", "letras"].map((s, i) => (
      <span key={i} style={{ color: i + 1 === active ? C.ink : "#6E7883" }}><span style={{ fontFamily: MONO, color: i + 1 === active ? C.cyan : "#6E7883" }}>{i + 1}</span> {s}</span>
    ))}
  </div>
);
export const B7: React.FC<BP> = ({ t }) => {
  if (t >= 119.6 && t < 121.05) {
    const s = mix(1, 1.06, k(t, 119.6, 121.05));
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <AbsoluteFill style={{ transformOrigin: "540px 900px", transform: `scale(${s})` }}>
          {/* placa renderizada a 125 % (1350×2400), exibida em 1080×1920: a aproximação digital não perde nitidez */}
          <Img src={staticFile("planos/livros/f09100.png")} style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
        <Tag x={540} y={1130} size={32} opacity={win(t, 119.75, 121.05, 0.3)}>≈ 8 romances de tamanho médio, em inglês · <Cy>conta do Google</Cy></Tag>
      </AbsoluteFill>
    );
  }
  const WX = 120, WY = 500, WW = 840, WH = 344, LP = 80;
  const noteO = kOut(t, 105.1, 105.7);
  const win_ = kOut(t, 107.75, 108.3);
  const scroll = k(t, 109.3, 111.6);   // novas linhas entram; as antigas sobem para fora da janela
  const push = pushBetween(t, [[103.14, { s: 1.22, x: 540, y: 810 }], [109.25, { s: 1.22, x: 540, y: 810 }], [111.6, P0]]);
  const outside = k(t, 121.2, 121.7);
  return (
    <MonitorShot push={push}>
      <Index t={t} active={t > 105.05 ? 1 : 0} o={kOut(t, 103.4, 103.9) * (1 - k(t, 109.0, 109.3))} />
      {/* novas linhas entram por baixo; as primeiras sobem e saem da janela */}
      <div style={{ position: "absolute", left: WX + 30, top: WY + 30 - scroll * 3 * LP }}>
        {[...NOTE, ...MORE].map((l, i) => {
          const y = i * LP, isNew = i >= NOTE.length;
          const sy = WY + 30 - scroll * 3 * LP + y;
          const above = sy < WY, below = sy > WY + WH - 40;
          const o = below ? 0 : (isNew ? k(t, 109.4 + (i - NOTE.length) * 0.5, 109.8 + (i - NOTE.length) * 0.5) : noteO) * (above ? 1 - 0.72 * Math.max(scroll, outside) : 1);
          return <div key={i} style={{ position: "absolute", top: y, left: 0, width: 800, fontFamily: FONT.screen, fontSize: i === 0 ? 30 : 44, color: i === 0 ? "#8E99A4" : C.ink, opacity: o, whiteSpace: "pre" }}>{l}</div>;
        })}
      </div>
      {/* a janela de contexto: borda iluminada */}
      <div style={{ position: "absolute", left: WX, top: WY, width: WW, height: WH, borderRadius: 22, border: `3px solid rgba(${C.cyanRGB},${0.85 * win_})`, background: `rgba(${C.cyanRGB},${0.05 * win_})`, boxShadow: `0 0 40px rgba(${C.cyanRGB},${0.25 * win_})` }} />
      <ScreenText x={WX + 24} y={WY + WH + 14} size={32} color={C.cyan} opacity={win_}>janela de contexto</ScreenText>
      <Caret x={WX + WW - 16} y={WY + WH - 100} size={60} t={t} opacity={win_ * (1 - k(t, 109.3, 109.6))} />
      <ScreenText x={540} y={WY + WH + 80} size={40} align="center" opacity={win(t, 116.6, 119.6, 0.3)}><Cy>≈ 1 milhão de tokens</Cy> · exemplo de capacidade</ScreenText>
      <ScreenText x={540} y={WY + WH + 136} size={28} align="center" color="#8E99A4" opacity={win(t, 116.9, 119.6, 0.3)}>varia por modelo e versão</ScreenText>
      <ScreenText x={540} y={WY - 300} size={30} align="center" color="#8E99A4" opacity={outside}>fora da janela desta resposta ↓</ScreenText>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 8 · Custo e contar letras (123,40–141,10)
// ===========================================================================
const Q1 = "Resuma a evolução do plantão.", Q1_TOK = 8;         // o200k_base (verificado)
const R1 = "Paciente estável, em ventilação mecânica, sem intercorrências.", R1_TOK = 15;
export const Q2 = "Quantas letras a há em arara?";
export const TYPE_B8 = { q1: [125.35, 126.95] as [number, number], q2: [132.95, 134.7] as [number, number] };
const typed = (s: string, t: number, a: number, b: number) => s.slice(0, Math.round(s.length * k(t, a, b, (x) => x)));
export const B8: React.FC<BP> = ({ t }) => {
  const part1 = t < 132.75;
  if (part1) {
    const q = typed(Q1, t, ...TYPE_B8.q1);
    const inN = Math.round(Q1_TOK * k(t, ...TYPE_B8.q1, (x) => x));
    const outA = k(t, 127.9, 129.4, (x) => x);
    const outN = Math.round(R1_TOK * outA);
    const think = kOut(t, 128.7, 129.6);        // tokens internos (ilustração): parte da saída que não aparece
    const SCALE = 26, X = 140;
    return (
      <MonitorShot push={P0}>
        <Index t={t} active={2} o={kOut(t, 123.6, 124.1)} />
        <ScreenText x={X} y={360} size={44}>{q}</ScreenText>
        <Caret x={X + measure(q, 44) + 4} y={360} size={44} t={t} typing={t < TYPE_B8.q1[1]} opacity={1 - k(t, 127.6, 127.8)} />
        <ScreenText x={X} y={450} size={38} w={820} color="#C9D2DA" opacity={k(t, 127.9, 128.1)} style={{ whiteSpace: "normal" }}>{R1.slice(0, Math.round(R1.length * outA))}</ScreenText>
        {/* faixas */}
        <ScreenText x={X} y={640} size={32} color="#8E99A4">entrada</ScreenText>
        <div style={{ position: "absolute", left: X + 170, top: 644, width: inN * SCALE, height: 36, borderRadius: 8, background: "rgba(220,235,245,0.30)" }} />
        <ScreenText x={X + 180 + Q1_TOK * SCALE + 10} y={640} size={32} mono color="#DDE3E8" opacity={k(t, 126.95, 127.15)}>{Q1_TOK}</ScreenText>
        <ScreenText x={X} y={740} size={32} color="#8E99A4">saída</ScreenText>
        <div style={{ position: "absolute", left: X + 170, top: 744, width: outN * SCALE, height: 36, borderRadius: 8, background: `rgba(${C.cyanRGB},0.55)` }} />
        <div style={{ position: "absolute", left: X + 170 + outN * SCALE + 4, top: 744, width: 260 * think, height: 36, borderRadius: 8, border: `2px dashed rgba(${C.cyanRGB},0.8)`,
          background: `repeating-linear-gradient(135deg, rgba(${C.cyanRGB},0.18) 0 8px, transparent 8px 16px)` }} />
        <ScreenText x={X + 170} y={800} size={28} color="#BFE9F2" opacity={k(t, 129.4, 129.7)}>visível · {R1_TOK} tokens</ScreenText>
        <ScreenText x={X + 170 + R1_TOK * SCALE + 10} y={836} size={28} color="#BFE9F2" opacity={think}>raciocínio interno</ScreenText>
        <ScreenText x={X + 170 + R1_TOK * SCALE + 10} y={870} size={24} color="#8E99A4" opacity={think}>não exibido</ScreenText>
        <ScreenText x={540} y={950} size={28} align="center" color="#8E99A4" opacity={k(t, 125.5, 126.0)}>contagens: o200k_base · {ILUSTRA} da parte interna</ScreenText>
      </MonitorShot>
    );
  }
  const q = typed(Q2, t, ...TYPE_B8.q2);
  const big = kOut(t, 135.05, 135.6);
  const boxes = win(t, 135.4, 138.1, 0.3);
  const sep = k(t, 138.05, 138.5);
  const marks = [138.35, 138.95, 139.55].map((ti) => kOut(t, ti, ti + 0.25));
  const letters = "arara".split("");
  const size = 210, lw = measure("a", size);
  const LX = 540 - (measure("arara", size) + sep * 4 * 40) / 2, LY = 620;
  const pos: number[] = []; let acc = 0;
  letters.forEach((c, i) => { pos.push(acc); acc += measure(c, size) + sep * 40; });
  const aIdx = [0, 2, 4];
  return (
    <MonitorShot push={P0}>
      <Index t={t} active={3} o={1} />
      <ScreenText x={140} y={380} size={44}>{q}</ScreenText>
      <Caret x={140 + measure(q, 44) + 4} y={380} size={44} t={t} typing={t < TYPE_B8.q2[1]} opacity={1 - big} />
      <div style={{ opacity: big }}>
        {/* tokens de "arara": ar | ara (o200k_base: 277 · 1956) */}
        {[{ a: 0, b: 2, id: 277 }, { a: 2, b: 5, id: 1956 }].map((p, i) => (
          <div key={i} style={{ position: "absolute", left: LX + pos[p.a] - 10 + i * 14 * (1 - sep), top: LY + 6, width: pos[p.b - 1] + measure(letters[p.b - 1], size) - pos[p.a] + 20, height: size * 1.2, borderRadius: 18, border: `3px solid rgba(${C.cyanRGB},${0.85 * boxes})`, background: `rgba(${C.cyanRGB},${0.07 * boxes})` }}>
            <div style={{ position: "absolute", bottom: -58, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 36, color: "#BFE9F2", opacity: boxes }}>{p.id}</div>
          </div>
        ))}
        {letters.map((c, i) => {
          const m = aIdx.indexOf(i), hl = m >= 0 ? marks[m] : 0;
          return <ScreenText key={i} x={LX + pos[i]} y={LY} size={size} color={hl > 0.5 ? C.cyan : C.ink} style={{ textShadow: hl > 0 ? `0 0 ${40 * hl}px rgba(${C.cyanRGB},0.6)` : undefined }}>{c}</ScreenText>;
        })}
        {aIdx.map((li, m) => (
          <ScreenText key={li} x={LX + pos[li] + lw / 2} y={LY + size * 1.25} size={48} align="center" w={120} mono color={C.cyan} opacity={marks[m]}>{m + 1}</ScreenText>
        ))}
        <ScreenText x={540} y={LY - 110} size={30} align="center" color="#8E99A4" opacity={boxes}>o modelo recebe pedaços: <Cy>ar</Cy> + <Cy>ara</Cy></ScreenText>
        <ScreenText x={540} y={LY + size * 1.25 + 90} size={40} align="center" opacity={kOut(t, 140.1, 140.5)}>3 letras “a”</ScreenText>
      </div>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 9 · A sigla no plantão (141,10–155,40)
// ===========================================================================
export const TYPE_B9: [number, number] = [153.35, 154.85];
export const B9: React.FC<BP> = ({ t }) => {
  const size = 66, X = 120, L1 = 560, L2 = 660;
  const ic0 = kOut(t, 143.72, 144.1);
  const s1 = kOut(t, 145.48, 145.95) * (1 - k(t, 147.4, 147.6)) + k(t, 152.85, 153.2);
  const s2 = k(t, 147.48, 147.9) * (1 - k(t, 152.7, 152.9));
  const settle = k(t, 145.45, 145.95);                          // IC grande e central → posição na frase
  const exp = k(t, ...TYPE_B9, (x) => x);
  const full = "insuficiência cardíaca";
  const expanded = full.slice(0, Math.round(full.length * exp));
  const icW = measure("IC", size);
  // IC: do centro (grande) até o início da 2ª linha; fica fixo nas duas frases
  const icSize = mix(150, size, settle);
  const icX = mix(540 - measure("IC", 150) / 2, X, settle), icY = mix(560, L2, settle);
  const tokO = win(t, 149.0, 152.7, 0.3);
  const ctx = (s: string, amber: boolean, o: number) => <span style={{ color: amber ? AMBER : C.ink, opacity: o }}>{s}</span>;
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin((t - 150.3) * 3)) * k(t, 150.3, 150.6) * (1 - k(t, 152.4, 152.7));
  const showIC = t < TYPE_B9[0] || exp === 0;
  return (
    <MonitorShot push={P0}>
      {/* frase 1 */}
      <div style={{ opacity: s1 }}>
        <ScreenText x={X} y={L1} size={size}>{ctx("Internação", true, pulse)} por</ScreenText>
        <ScreenText x={X + (showIC ? icW + measure(" ", size) : 0)} y={showIC ? L2 : L2 + 100} size={size}>{ctx("descompensada", true, pulse)}</ScreenText>
        {!showIC ? <ScreenText x={X} y={L2} size={size} color="#FFFFFF">{expanded}</ScreenText> : null}
        {!showIC && exp < 1 ? <Caret x={X + measure(expanded, size) + 2} y={L2} size={size} t={t} typing /> : null}
      </div>
      {/* frase 2 */}
      <div style={{ opacity: s2 }}>
        <ScreenText x={X} y={L1} size={size}>{ctx("Estimativa", true, pulse)} apresentada com</ScreenText>
        <ScreenText x={X + icW + measure(" ", size)} y={L2} size={size}>de {ctx("95%", true, pulse)}</ScreenText>
      </div>
      {/* a sigla: mesma posição nas duas frases */}
      {showIC ? <ScreenText x={icX} y={icY} size={icSize} weight={600} opacity={ic0}>IC</ScreenText> : null}
      <ScreenText x={540} y={L2 + 150} size={40} align="center" opacity={win(t, 145.6, 147.4, 0.25)}><span style={{ color: AMBER }}>→</span> insuficiência cardíaca</ScreenText>
      <ScreenText x={540} y={L2 + 150} size={40} align="center" opacity={win(t, 147.6, 148.95, 0.25)}><span style={{ color: AMBER }}>→</span> intervalo de confiança</ScreenText>
      {/* o mesmo token nas duas frases (verificado no o200k_base) */}
      <div style={{ opacity: tokO }}>
        <div style={{ position: "absolute", left: X - measure(" ", size) - 8, top: L2 + 6, width: icW + measure(" ", size) + 16, height: size * 1.2, borderRadius: 12, border: `3px solid rgba(${C.cyanRGB},0.85)`, background: `rgba(${C.cyanRGB},0.08)` }} />
        <ScreenText x={X + icW / 2} y={L2 + size * 1.3} size={30} align="center" w={200} mono color="#BFE9F2">30492</ScreenText>
        <ScreenText x={540} y={L2 + 220} size={30} align="center" color="#8E99A4">mesmo token nas duas frases: ␣IC · o200k_base</ScreenText>
      </div>
    </MonitorShot>
  );
};

// ===========================================================================
// Bloco 10 · O posto de enfermagem (155,40–161,96) — plano 3D "b10"
// ===========================================================================
export const B10: React.FC<BP> = ({ t, frame }) => {
  const q = (n: string) => anchor(B10A, frame, `canvas.${n}`);
  const quad = { tl: q("tl"), tr: q("tr"), br: q("br"), bl: q("bl") };
  const prev = 1 - k(t, 155.5, 155.9);
  const ep = kOut(t, 155.7, 156.3);
  const sig = kOut(t, 160.5, 161.1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotFrames plano="b10" frame={frame} />
      <ScreenCanvas quad={quad}>
        <div style={{ opacity: prev }}>
          <ScreenText x={120} y={560} size={66}>Internação por</ScreenText>
          <ScreenText x={120} y={660} size={66}>insuficiência cardíaca</ScreenText>
          <ScreenText x={120} y={760} size={66}>descompensada</ScreenText>
        </div>
        <div style={{ opacity: ep }}>
          <ScreenText x={540} y={560} size={64} align="center" mono color={C.cyan}>EP04</ScreenText>
          <ScreenText x={540} y={670} size={84} align="center" weight={600} w={1000} style={{ whiteSpace: "normal" }}>Como a IA escolhe o próximo token?</ScreenText>
        </div>
      </ScreenCanvas>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1125, textAlign: "center", opacity: sig }}>
        <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 64, color: C.ink, letterSpacing: "-0.02em", textShadow: "0 2px 20px #000" }}>IA por Dentro</div>
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 40, color: C.cyan, marginTop: 6, textShadow: "0 2px 16px #000" }}>@ia.idrfilemom</div>
      </div>
    </AbsoluteFill>
  );
};

export const BLOCOS: { id: string; a: number; b: number; C: React.FC<BP> }[] = [
  { id: "B02", a: 19.367, b: 39.2, C: B2 }, { id: "B03", a: 39.2, b: 56.68, C: B3 }, { id: "B04", a: 56.68, b: 75.9, C: B4 },
  { id: "B05", a: 75.9, b: 88.68, C: B5 }, { id: "B06", a: 88.68, b: 103.14, C: B6 }, { id: "B07", a: 103.14, b: 123.4, C: B7 },
  { id: "B08", a: 123.4, b: 141.1, C: B8 }, { id: "B09", a: 141.1, b: 155.4, C: B9 }, { id: "B10", a: 155.4, b: 161.96, C: B10 },
];
