import type { MetadataRoute } from "next";
import { dataGenerazioneDate as lastmodDaFile, dataPiuRecenteDate } from "@/lib/dati-freschezza";

const baseUrl = "https://www.osservatorioinfortuni.it";

// La lettura della data sta in src/lib/dati-freschezza.ts, insieme a quella
// usata dai dati strutturati: sitemap e JSON-LD non possono piu' divergere.

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    // Temi: ogni pagina tematica è una porta d'ingresso indicizzabile ai
    // grafici che prima esistevano solo come sezioni della home.
    "/temi",
    "/temi/andamento",
    "/temi/territori",
    "/temi/comparti",
    "/temi/persone",
    "/temi/gravita",
    "/temi/europa",
    "/cronaca-infortuni",
    "/analisi-delle-cause",
    "/malattie-professionali",
    "/vigilanza",
    "/bandi-e-finanziamenti",
    "/calcolatore-costo-infortunio",
    "/raccontare-per-non-ripetere",
    "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
    "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
    "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
    "/report",
    "/report/lavori-piu-pericolosi-in-italia",
    "/report/malattie-professionali-piu-denunciate",
    "/report/vigilanza-sul-lavoro",
    "/report/infortunio-in-itinere",
    "/report/il-riconoscimento",
    "/report/informo-come-classifica-i-fattori",
    "/report/relazione-annuale-inail-2025",
    "/report/infortuni-1-semestre-2026",
    "/fonti",
    "/progetto",
    "/privacy",
  ];
  const lastmod: Record<string, () => Date | undefined> = {
    // L'home mostra serie annuale, dati congiunturali e cronaca: la sua data
    // e' quella della fonte piu' fresca tra queste, non solo delle notizie.
    "/": () =>
      dataPiuRecenteDate([
        "src/data/generated/news-infortuni.json",
        "src/data/generated/inail-serie-decennale.json",
        "src/data/generated/inail-congiunturale-pari-perimetro.json",
      ]),
    "/temi": () => lastmodDaFile("src/data/generated/inail-multidimensionale.json"),
    "/temi/andamento": () => lastmodDaFile("src/data/generated/inail-multidimensionale.json"),
    "/temi/territori": () => lastmodDaFile("src/data/generated/inail-indice-incidenza.json"),
    "/temi/comparti": () => lastmodDaFile("src/data/generated/inail-multidimensionale.json"),
    "/temi/persone": () => lastmodDaFile("src/data/generated/inail-multidimensionale.json"),
    "/temi/gravita": () => lastmodDaFile("src/data/generated/inail-multidimensionale.json"),
    "/temi/europa": () => lastmodDaFile("src/data/generated/eurostat-benchmark.json"),
    "/cronaca-infortuni": () => lastmodDaFile("src/data/generated/news-infortuni.json"),
    "/analisi-delle-cause": () => lastmodDaFile("public/data/informo-catalogo.json"),
    "/malattie-professionali": () => lastmodDaFile("src/data/generated/malattie-professionali.json"),
    "/vigilanza": () => lastmodDaFile("src/data/generated/vigilanza-inl.json"),
    "/report/lavori-piu-pericolosi-in-italia": () => lastmodDaFile("src/data/generated/informo-mortali-analisi.json"),
    "/report/malattie-professionali-piu-denunciate": () => lastmodDaFile("src/data/generated/malattie-professionali.json"),
    "/report/infortunio-in-itinere": () => lastmodDaFile("src/data/generated/inail-congiunturale-pari-perimetro.json"),
    "/report/relazione-annuale-inail-2025": () => lastmodDaFile("src/data/generated/inail-serie-decennale.json"),
    "/report/vigilanza-sul-lavoro": () => lastmodDaFile("src/data/generated/vigilanza-inl.json"),
    "/report/infortuni-1-semestre-2026": () => lastmodDaFile("src/data/generated/inail-congiunturale-pari-perimetro.json"),
    // Raccontare per non ripetere: date degli ultimi merge che hanno
    // aggiornato contenuto o meta delle pagine (PR #39 hub; PR #37 schede).
    "/raccontare-per-non-ripetere": () => new Date("2026-12-20T12:00:00.000Z"),
    "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne": () =>
      new Date("2026-12-18T21:42:42.000Z"),
    "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata": () =>
      new Date("2026-12-18T21:42:42.000Z"),
    "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile": () =>
      new Date("2026-12-20T12:00:00.000Z"),
  };
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
    ...(lastmod[route]?.() ? { lastModified: lastmod[route]!() } : {}),
  }));
}
