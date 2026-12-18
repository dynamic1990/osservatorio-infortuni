import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

export type RischioScheda =
  | "caduta-dall-alto"
  | "rischio-elettrico"
  | "schiacciamento"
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
// La copertina e' un segnaposto neutro 3:2 (1200x800) in attesa dell'immagine
// definitiva; quando arriva si sostituisce il file allo stesso percorso.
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
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: true,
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
