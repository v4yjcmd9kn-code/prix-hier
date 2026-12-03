import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { toutesLesEditions } from "@/lib/editions";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/marches", "/actus", "/editions", "/tarifs", "/methode", "/profil"].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
  const editions = toutesLesEditions()
    .filter((e) => !e.exemple)
    .map((e) => ({ url: `${SITE_URL}/editions/${e.slug}`, lastModified: e.publieLe, changeFrequency: "monthly" as const, priority: 0.8 }));
  return [...pages, ...editions];
}
