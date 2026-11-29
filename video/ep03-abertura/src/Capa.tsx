// Capa do Reels do EP03 (still 1080×1920).
// Imagem: quadro 300 da abertura (frase real em tokens o200k_base, IDs verificados).
// Todo o conteúdo fica dentro do recorte 4:5 central (y 285–1635), que é o que aparece na grade do perfil.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT } from "./theme";
import { useFontsReady } from "./fonts";

const SC = 0.82, DY = 429; // reduz e desloca a frase para o centro do recorte 4:5

export const Capa: React.FC = () => {
  const ready = useFontsReady();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("frames/f0300.png")} style={{ position: "absolute", left: (1080 - 1080 * SC) / 2, top: DY, width: 1080 * SC, height: 1920 * SC }} />
      {/* escurece o alto para o título e funde a borda superior do quadro deslocado */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#000 0%, #000 33%, rgba(0,0,0,0) 36%, rgba(0,0,0,0) 71%, #000 74%)" }} />
      {ready ? (
        <>
          <div style={{ position: "absolute", left: 90, right: 90, top: 330, fontFamily: FONT.caption, fontWeight: 700, fontSize: 34, letterSpacing: "0.18em", color: C.cyan }}>
            EP03 · IA POR DENTRO
          </div>
          <div style={{ position: "absolute", left: 90, right: 90, top: 392, fontFamily: FONT.title, fontWeight: 700, fontSize: 118, lineHeight: 1.02, letterSpacing: "-0.03em", color: C.ink }}>
            Afinal, o que é um <span style={{ color: C.cyan }}>token?</span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1405, textAlign: "center", fontFamily: FONT.caption, fontWeight: 500, fontSize: 34, color: "#A3ADB7" }}>
            Como a IA lê “paciente em ventilação mecânica”
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1475, textAlign: "center", fontFamily: FONT.caption, fontWeight: 600, fontSize: 34, color: C.ink }}>
            @ia.idrfilemom
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
