import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mon Argent Cette Semaine",
    short_name: "Mon Argent",
    description: "L'actu éco, chiffrée pour toi.",
    start_url: "/ma-semaine",
    display: "standalone",
    background_color: "#f2f3f5",
    theme_color: "#f2f3f5",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
