import { ImageResponse } from "next/og";
import { editionParSlug, toutesLesEditions } from "@/lib/editions";

export const alt = "Mon Argent Cette Semaine";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return toutesLesEditions().map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = editionParSlug(slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f6f1e7", color: "#17140f", padding: 70 }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>Mon Argent Cette Semaine</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>{e?.titre ?? "L'actu éco, chiffrée pour toi"}</div>
          <div style={{ fontSize: 32, marginTop: 24, color: "#5a5247" }}>{e ? `${e.actus.length} actus · l'impact en euros pour ta situation` : ""}</div>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          <div style={{ background: "#dcf3e6", color: "#0b7a4b", fontSize: 36, fontWeight: 700, padding: "10px 24px", borderRadius: 16 }}>+39 €/an</div>
          <div style={{ background: "#fbe3dc", color: "#c13a24", fontSize: 36, fontWeight: 700, padding: "10px 24px", borderRadius: 16 }}>−12 €/an</div>
          <div style={{ background: "#ffd84d", fontSize: 36, fontWeight: 700, padding: "10px 24px", borderRadius: 16 }}>Et toi ?</div>
        </div>
      </div>
    ),
    size,
  );
}
