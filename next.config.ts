import type { NextConfig } from "next";

const config: NextConfig = {
  // Les éditions sont des fichiers JSON lus au moment de la requête :
  // on les embarque avec toutes les routes serveur.
  outputFileTracingIncludes: {
    "/**": ["./contenu/editions/**/*.json"],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
