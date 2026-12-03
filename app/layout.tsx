import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import BandeauRelecture from "@/components/BandeauRelecture";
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
  themeColor: "#f2f3f5",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-accent text-encre px-3 py-2 rounded">
          Aller au contenu
        </a>
        <BandeauRelecture />
        <Entete />
        <main id="contenu" className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
        <PiedDePage />
      </body>
    </html>
  );
}
