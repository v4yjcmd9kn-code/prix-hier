import { ImageResponse } from "next/og";

export const alt = "Mon Argent Cette Semaine : l'actu éco, chiffrée pour toi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#1c2540", color: "#fff", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 36, opacity: 0.7 }}>Mon Argent Cette Semaine</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.05, marginTop: 20 }}>L&apos;actu éco, recalculée pour ton compte en banque.</div>
        <div style={{ display: "flex", gap: 20, marginTop: 50 }}>
          <div style={{ background: "#4ad39a", color: "#0b1022", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>+39 €/an</div>
          <div style={{ background: "#ff8a70", color: "#0b1022", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>−99 €/an</div>
          <div style={{ background: "#ffd84d", color: "#0b1022", fontSize: 40, fontWeight: 700, padding: "10px 26px", borderRadius: 16 }}>Et toi ?</div>
        </div>
      </div>
    ),
    size,
  );
}
