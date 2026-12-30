import { dataGenerazioneDate, dataPiuRecenteDate } from "@/lib/dati-freschezza";
import { SCHEDE } from "@/data/schede";
import { REPORT } from "@/data/report";
import { AGGIORNATO_IL as BANDI_AGGIORNATO_IL } from "@/data/bandi-prevenzione";
import { SOURCE_STATUS } from "@/lib/source-status";

// Elenco unico delle pagine di contenuto indicizzabili.
//
// La sitemap non deve piu' essere una lista scritta a mano che invecchia da
// sola: le schede arrivano da SCHEDE, i report da REPORT, le pagine statiche
// da qui. I test di navigazione confrontano questo elenco con le pagine
// costruite e falliscono se una rotta indicizzabile resta fuori o se entra un
// URL che non e' una pagina di contenuto.

export const SITO_URL = "https://www.osservatorioinfortuni.it";

export interface PaginaIndicizzabile {
  percorso: string;
  lastmod: () => Date | undefined;
  frequenza?: "daily" | "weekly";
}

const massimo = (...file: string[]) => () => dataPiuRecenteDate(file);
const daFile = (file: string) => () => dataGenerazioneDate(file);
const daGiorno = (iso: string) => () => new Date(`${iso}T00:00:00.000Z`);
const daIso = (iso: string) => () => new Date(iso);

// Date delle schede ricavate dai metadati dei PDF serviti: sono l'ultima
// esportazione reale del documento, non una data copiata a mano dalla PR.
// Se una nuova scheda non compare qui, la sitemap non le inventa un lastmod:
// il test sulle pagine segnala il buco.
const AGGIORNAMENTO_SCHEDE: Record<string, string> = {
  "pannelli-al-soffitto-cisterne": "2026-12-21T13:11:05.000Z",
  "scarica-elettrica-linea-creduta-staccata": "2026-12-21T13:11:07.000Z",
  "pulizia-macchinario-carro-mobile": "2026-12-21T13:11:08.000Z",
  "seppellito-nello-scavo-trinicea": "2026-12-21T20:37:32.000Z",
  "scarica-fenolo-autocisterna": "2026-12-21T20:37:33.000Z",
};

const ultimaScheda = Math.max(
  ...Object.values(AGGIORNAMENTO_SCHEDE).map((iso) => Date.parse(iso)),
);

const ultimaVerificaFonti = () => {
  const date = SOURCE_STATUS.map((s) => s.checkedAt).sort();
  const ultima = date.at(-1);
  return ultima ? new Date(`${ultima}T00:00:00.000Z`) : undefined;
};

const STATICHE_CONTENUTO: PaginaIndicizzabile[] = [
  {
    percorso: "/",
    frequenza: "daily",
    // L'home mostra serie annuale, congiuntura, territorio e cronaca: vale la
    // data della fonte piu' fresca tra quelle che la alimentano.
    lastmod: massimo(
      "src/data/generated/news-infortuni.json",
      "src/data/generated/inail-serie-decennale.json",
      "src/data/generated/inail-congiunturale-pari-perimetro.json",
      "src/data/generated/inail-indice-incidenza.json",
      "src/data/generated/inail-multidimensionale.json",
      "src/data/generated/giornate-perse.json",
      "src/data/generated/inail-infortuni-serie.meta.json",
      "src/data/generated/inail-infortuni-mensile.meta.json",
    ),
  },
  {
    percorso: "/temi",
    lastmod: massimo(
      "src/data/generated/inail-multidimensionale.json",
      "src/data/generated/inail-indice-incidenza.json",
      "src/data/generated/inail-serie-decennale.json",
      "src/data/generated/inail-infortuni-temporale.json",
      "src/data/generated/eurostat-benchmark.json",
    ),
  },
  { percorso: "/temi/andamento", lastmod: massimo(
    "src/data/generated/inail-multidimensionale.json",
    "src/data/generated/inail-indice-incidenza.json",
    "src/data/generated/inail-serie-decennale.json",
    "src/data/generated/inail-congiunturale-pari-perimetro.json",
    "src/data/generated/inail-infortuni-temporale.json",
    "src/data/generated/inail-infortuni-serie.meta.json",
    "src/data/generated/giornate-perse.json",
  ) },
  { percorso: "/temi/territori", lastmod: massimo(
    "src/data/generated/inail-indice-incidenza.json",
    "src/data/generated/inail-multidimensionale.json",
  ) },
  { percorso: "/temi/comparti", lastmod: daFile("src/data/generated/inail-multidimensionale.json") },
  { percorso: "/temi/persone", lastmod: daFile("src/data/generated/inail-multidimensionale.json") },
  { percorso: "/temi/gravita", lastmod: massimo(
    "src/data/generated/inail-multidimensionale.json",
    "src/data/generated/inail-infortuni-settimana.json",
  ) },
  { percorso: "/temi/europa", lastmod: daFile("src/data/generated/eurostat-benchmark.json") },
  {
    percorso: "/cronaca-infortuni",
    lastmod: daFile("src/data/generated/news-infortuni.json"),
  },
  {
    percorso: "/analisi-delle-cause",
    lastmod: massimo(
      "src/data/generated/informo-mortali-analisi.json",
      "src/data/generated/informo-gravi-analisi.json",
      "public/data/informo-catalogo.json",
    ),
  },
  {
    percorso: "/malattie-professionali",
    lastmod: massimo(
      "src/data/generated/malattie-professionali.json",
      "src/data/generated/malattie-esiti.json",
    ),
  },
  {
    percorso: "/vigilanza",
    lastmod: massimo(
      "src/data/generated/vigilanza-inl.json",
      "src/data/generated/vigilanza-dettaglio.json",
    ),
  },
  { percorso: "/bandi-e-finanziamenti", lastmod: daGiorno(BANDI_AGGIORNATO_IL) },
  {
    percorso: "/calcolatore-costo-infortunio",
    lastmod: massimo(
      "src/data/generated/inail-multidimensionale.json",
      "src/data/generated/inail-congiunturale-pari-perimetro.json",
    ),
  },
  {
    percorso: "/raccontare-per-non-ripetere",
    lastmod: () => (Number.isFinite(ultimaScheda) ? new Date(ultimaScheda) : undefined),
  },
  { percorso: "/report", lastmod: () => {
    const ultima = [...REPORT].map((r) => r.isoDate).sort().at(-1);
    return ultima ? new Date(`${ultima}T00:00:00.000Z`) : undefined;
  } },
];

// Le pagine di trasparenza stanno in coda, dopo casi e report.
const STATICHE_TRASPARENZA: PaginaIndicizzabile[] = [
  {
    percorso: "/fonti",
    lastmod: ultimaVerificaFonti,
  },
  {
    percorso: "/progetto",
    lastmod: massimo(
      "src/data/generated/inail-infortuni-serie.meta.json",
      "src/data/generated/inail-infortuni-mensile.meta.json",
    ),
  },
  {
    percorso: "/privacy",
    // Data visibile nell'informativa: "Ultimo aggiornamento: 20 dicembre 2026".
    lastmod: daGiorno("2026-12-20"),
  },
];

const SCHEDE_PAGINE: PaginaIndicizzabile[] = SCHEDE.map((scheda) => ({
  percorso: `/raccontare-per-non-ripetere/${scheda.slug}`,
  lastmod: AGGIORNAMENTO_SCHEDE[scheda.slug]
    ? daIso(AGGIORNAMENTO_SCHEDE[scheda.slug])
    : () => undefined,
}));

const REPORT_PAGINE: PaginaIndicizzabile[] = REPORT.map((report) => ({
  percorso: report.href,
  lastmod: daGiorno(report.isoDate),
}));

export const PAGINE_INDICIZZABILI: PaginaIndicizzabile[] = [
  ...STATICHE_CONTENUTO,
  ...SCHEDE_PAGINE,
  ...REPORT_PAGINE,
  ...STATICHE_TRASPARENZA,
];
