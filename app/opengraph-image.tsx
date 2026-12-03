import { ImageResponse } from "next/og";

export const alt = "Mon Argent Cette Semaine : l'actu éco, chiffrée pour toi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#f2f3f5", color: "#0c0d10", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 32, opacity: 0.6, letterSpacing: 4, textTransform: "uppercase" }}>Mon Argent Cette Semaine</div>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, lineHeight: 1.0, letterSpacing: -3, marginTop: 20 }}>L&apos;actu éco, recalculée pour ton compte en banque.</div>
        <div style={{ display: "flex", gap: 20, marginTop: 50 }}>
          <div style={{ background: "#00875a", color: "#fff", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>+39 €/an</div>
          <div style={{ background: "#d4253b", color: "#fff", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>−99 €/an</div>
          <div style={{ background: "#cdfb45", color: "#0c0d10", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>Et toi ?</div>
        </div>
      </div>
    ),
    size,
  );
}
