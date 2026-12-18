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
  pdf: string;
  pdfLabel: string;
  prototipo: boolean;
}

// Per aggiungere una scheda: nuovo elemento qui, pagina in /raccontare-per-non-ripetere/[slug]
// e componente della scheda. L'hub legge questo array e non ha filtri finché non servono.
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
    pdf: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne.pdf",
    pdfLabel: TESTI_STRUMENTI.schede.dettaglio.pdf,
    prototipo: true,
  },
];

export function getScheda(slug: string): Scheda | undefined {
  return SCHEDE.find((s) => s.slug === slug);
}
