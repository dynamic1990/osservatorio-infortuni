import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

export type RischioScheda =
  | "caduta-dall-alto"
  | "rischio-elettrico"
  | "schiacciamento"
  | "seppellimento"
  | "rischio-chimico"
  | "spazi-confinati"
  | "altro";

export interface Scheda {
  slug: string;
  numero: string;
  titolo: string;
  riga: string;
  apertura: string;
  tipo: string;
  meseAnno: string;
  attivita: string;
  rischio: RischioScheda;
  copertina: string;
  copertinaAlt: string;
  pdf: string;
  nomeFilePdf: string;
  pdfLabel: string;
  prototipo: boolean;
}

export interface GruppoRischio {
  rischio: RischioScheda;
  etichetta: string;
  schede: Scheda[];
}

// Per aggiungere una scheda: nuovo elemento qui, pagina in /raccontare-per-non-ripetere/[slug]
// e componente della scheda. L'hub legge questo array e raggruppa per rischio.
// Le copertine sono 3:2 (1200x800, WebP).
// Le immagini dinamiche sono 1200x800 JPEG qualità 82: così i PDF le
// incorporano in JPEG invece di ricodificarle lossless.
export const SCHEDE: Scheda[] = [
  {
    slug: "pannelli-al-soffitto-cisterne",
    numero: TESTI_STRUMENTI.schede.scheda01.numero,
    titolo: TESTI_STRUMENTI.schede.scheda01.cardTitolo,
    riga: TESTI_STRUMENTI.schede.scheda01.cardRiga,
    apertura: TESTI_STRUMENTI.schede.scheda01.apertura,
    tipo: "Infortunio mortale",
    meseAnno: "Dicembre 2024",
    attivita: "Costruzioni",
    rischio: "caduta-dall-alto",
    copertina: "/raccontare-per-non-ripetere/covers/19121-caduta-dall-alto.webp",
    copertinaAlt: TESTI_STRUMENTI.schede.scheda01.copertinaAlt,
    pdf: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne.pdf",
    nomeFilePdf: "01 Osservatorio Infortuni - Caduta in quota utilizzando cisterne.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: false,
  },
  {
    slug: "scarica-elettrica-linea-creduta-staccata",
    numero: TESTI_STRUMENTI.schede.scheda02.numero,
    titolo: TESTI_STRUMENTI.schede.scheda02.cardTitolo,
    riga: TESTI_STRUMENTI.schede.scheda02.cardRiga,
    apertura: TESTI_STRUMENTI.schede.scheda02.apertura,
    tipo: "Infortunio mortale",
    meseAnno: "Luglio 2024",
    attivita: "Impianti elettrici",
    rischio: "rischio-elettrico",
    copertina: "/raccontare-per-non-ripetere/covers/18583-elettrico.webp",
    copertinaAlt: TESTI_STRUMENTI.schede.scheda02.copertinaAlt,
    pdf: "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata.pdf",
    nomeFilePdf: "02 Osservatorio Infortuni - Elettrocuzione su linea creduta staccata in giardino.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: false,
  },
  {
    slug: "pulizia-macchinario-carro-mobile",
    numero: TESTI_STRUMENTI.schede.scheda03.numero,
    titolo: TESTI_STRUMENTI.schede.scheda03.cardTitolo,
    riga: TESTI_STRUMENTI.schede.scheda03.cardRiga,
    apertura: TESTI_STRUMENTI.schede.scheda03.apertura,
    tipo: "Infortunio mortale",
    meseAnno: "Maggio 2024",
    attivita: "Lavorazione del legno",
    rischio: "schiacciamento",
    copertina: "/raccontare-per-non-ripetere/covers/19449-schiacciamento.webp",
    copertinaAlt: TESTI_STRUMENTI.schede.scheda03.copertinaAlt,
    pdf: "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile.pdf",
    nomeFilePdf: "03 Osservatorio Infortuni - Schiacciamento da carro mobile pulendo il macchinario.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: false,
  },
  {
    slug: "seppellito-nello-scavo-trinicea",
    numero: TESTI_STRUMENTI.schede.scheda04.numero,
    titolo: TESTI_STRUMENTI.schede.scheda04.cardTitolo,
    riga: TESTI_STRUMENTI.schede.scheda04.cardRiga,
    apertura: TESTI_STRUMENTI.schede.scheda04.apertura,
    tipo: "Infortunio mortale",
    meseAnno: "Febbraio 2024",
    attivita: "Cantiere in area agricola",
    rischio: "seppellimento",
    copertina: "/raccontare-per-non-ripetere/covers/20350-seppellimento.webp",
    copertinaAlt: TESTI_STRUMENTI.schede.scheda04.copertinaAlt,
    pdf: "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea.pdf",
    nomeFilePdf: "04 Osservatorio Infortuni - Seppellimento in trincea non armata.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: false,
  },
  {
    slug: "scarica-fenolo-autocisterna",
    numero: TESTI_STRUMENTI.schede.scheda05.numero,
    titolo: TESTI_STRUMENTI.schede.scheda05.cardTitolo,
    riga: TESTI_STRUMENTI.schede.scheda05.cardRiga,
    apertura: TESTI_STRUMENTI.schede.scheda05.apertura,
    tipo: "Infortunio mortale",
    meseAnno: "Aprile 2024",
    attivita: "Trasporto merci pericolose",
    rischio: "rischio-chimico",
    copertina: "/raccontare-per-non-ripetere/covers/20614-rischio-chimico.webp",
    copertinaAlt: TESTI_STRUMENTI.schede.scheda05.copertinaAlt,
    pdf: "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna.pdf",
    nomeFilePdf: "05 Osservatorio Infortuni - Ustioni chimiche scaricando fenolo.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: false,
  },
];

export function getScheda(slug: string): Scheda | undefined {
  return SCHEDE.find((s) => s.slug === slug);
}

export function gruppiSchede(): GruppoRischio[] {
  return (Object.keys(TESTI_STRUMENTI.schede.rischi) as RischioScheda[])
    .map((rischio) => ({
      rischio,
      etichetta: TESTI_STRUMENTI.schede.rischi[rischio],
      schede: SCHEDE.filter((s) => s.rischio === rischio),
    }))
    .filter((gruppo) => gruppo.schede.length > 0);
}
