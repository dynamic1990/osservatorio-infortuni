import type { MetadataRoute } from "next";
import { SITO_URL, PAGINE_INDICIZZABILI } from "@/lib/pagine-contenuto";

// La sitemap nasce dall'elenco unico in src/lib/pagine-contenuto.ts: schede
// e report arrivano dai rispettivi elenchi, non da un seconda lista da
// aggiornare a mano. Un URL senza lastmod affidabile resta senza data, non
// con una data inventata.
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINE_INDICIZZABILI.map((pagina) => {
    const lastModified = pagina.lastmod();
    return {
      url: `${SITO_URL}${pagina.percorso}`,
      changeFrequency: pagina.frequenza ?? "weekly",
      priority: pagina.percorso === "/" ? 1 : 0.8,
      ...(lastModified ? { lastModified } : {}),
    };
  });
}
