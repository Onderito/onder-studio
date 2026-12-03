/*
 * Images de la marque, générées au build (next/og) : le logo « Önder Studio. » du loader,
 * clair sur fond bleu cobalt. Sert à l'image de partage et aux icônes.
 */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Bleu cobalt (accent) et blanc cassé (fond du site) : les couleurs du loader. */
const ACCENT = "#3155e7";
const LIGHT = "#f7f7f5";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/**
 * Logo complet, centré, sur fond bleu. Les positions reprennent celles du loader
 * (repère de 509 × 203 px pour un « Önder » de 150px), mises à l'échelle `scale`.
 */
export async function logoImage(size: { width: number; height: number }, scale: number) {
  const [geist, caveat] = await Promise.all([font("geist-700.woff"), font("caveat-700.woff")]);
  const k = (px: number) => px * scale;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: ACCENT,
          color: LIGHT,
        }}
      >
        <div style={{ position: "relative", display: "flex", width: k(509), height: k(203.4) }}>
          {/* « Önder » : Geist Bold */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: k(7.6),
              fontFamily: "Geist",
              fontWeight: 700,
              fontSize: k(150),
              lineHeight: 1.5,
              letterSpacing: k(-6),
            }}
          >
            Önder
          </div>
          {/* « Studio. » : Caveat Bold, posé au-dessus de « der » */}
          <div
            style={{
              position: "absolute",
              left: k(278),
              top: k(-1),
              fontFamily: "Caveat",
              fontWeight: 700,
              fontSize: k(72),
              lineHeight: 1,
              letterSpacing: k(-2.88),
            }}
          >
            Studio.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, weight: 700, style: "normal" },
        { name: "Caveat", data: caveat, weight: 700, style: "normal" },
      ],
    },
  );
}

/** Icône carrée : le « Ö » du logo, clair sur fond bleu (lisible même en 16px). */
export async function iconImage(px: number, radius: number) {
  const geist = await font("geist-700.woff");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: ACCENT,
          color: LIGHT,
          borderRadius: radius,
          fontFamily: "Geist",
          fontWeight: 700,
          fontSize: px * 0.62,
          // Le tréma monte au-dessus des capitales : on descend un peu la lettre pour l'équilibrer.
          paddingTop: px * 0.06,
        }}
      >
        Ö
      </div>
    ),
    {
      width: px,
      height: px,
      fonts: [{ name: "Geist", data: geist, weight: 700, style: "normal" }],
    },
  );
}
