import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Entete from "@/components/Entete";
import PiedDePage from "@/components/PiedDePage";
import { NOM_SITE, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${NOM_SITE} : l'actu éco, chiffrée pour toi`,
    template: `%s · ${NOM_SITE}`,
  },
  description:
    "Chaque semaine, les nouvelles économiques qui touchent vraiment ton portefeuille (Livret A, loyer, crédit, énergie, impôts…), avec leur impact en euros pour ta situation. Sources officielles, zéro jargon.",
  applicationName: NOM_SITE,
  keywords: ["actualité financière", "Livret A", "taux crédit immobilier", "IRL loyer", "budget", "finances personnelles", "impôts"],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: NOM_SITE,
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f1e7" },
    { media: "(prefers-color-scheme: dark)", color: "#12110e" },
  ],
};

// Applique le thème choisi avant l'affichage (évite un flash clair/sombre).
const scriptTheme = `try{var t=localStorage.getItem('macs-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-surligneur text-[#17140f] px-3 py-2 rounded">
          Aller au contenu
        </a>
        <Entete />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <PiedDePage />
      </body>
    </html>
  );
}
