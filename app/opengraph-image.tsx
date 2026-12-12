import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";

export const alt = "Kandyan Arts — pendants, medals, necklaces and wall art, cash on delivery in Sri Lanka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo = await readFile(join(process.cwd(), "public/logo/kandyan-arts-badge.png"), "base64");
const logoSrc = `data:image/png;base64,${logo}`;

const INK = "#0F3B2C";
const ACCENT = "#B8893A";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 96px",
          background: "#FAF8F5",
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={120} height={120} alt="" />
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: -2 }}>Kandyan<span style={{ color: ACCENT, marginLeft: 16 }}>Arts</span></div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05 }}>
            Pendants, medals, necklaces and wall art.
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#56645D" }}>
            Crafted in Sri Lanka · Cash on delivery islandwide
          </div>
        </div>
      </div>
    ),
    size
  );
}
