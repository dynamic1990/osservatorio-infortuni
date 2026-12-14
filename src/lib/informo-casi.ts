// Dati e tipi per la pagina "Casi mortali" (Infor.MO INAIL).
// La mappa colore -> canale è dichiarata UNA volta per pagina (RULES.md Regola 4).
import informoMortaliAnalisi from "@/data/generated/informo-mortali-analisi.json";
import informoGraviAnalisi from "@/data/generated/informo-gravi-analisi.json";
import { ACCENT, INK, LINK, RISK_SCALE } from "@/lib/palette";

export interface VoceCounter {
  nome: string;
  count: number;
}

export interface AnnoVoci {
  anno: number;
  voci: VoceCounter[];
}

export interface SerieInformo {
  anno: number;
  casiAnalizzati: number;
  totaleFiltri?: number;
  copertura?: number;
  mortaliNazionali?: number;
  deltaCasi?: number;
  deltaPerc?: number;
}

export interface InformoAnalisi {
  serie: SerieInformo[];
  incidenti: AnnoVoci[];
  settori: AnnoVoci[];
  territori: AnnoVoci[];
  popolazioni: AnnoVoci[];
  mansioni: AnnoVoci[];
  profili: Record<string, AnnoVoci[]>;
  fattori: {
    perTipo: AnnoVoci[];
    perRuolo: AnnoVoci[];
    perModulazione: AnnoVoci[];
    perProblemaSicurezza: AnnoVoci[];
    perStandard: AnnoVoci[];
    perValutazione: AnnoVoci[];
  };
  totFattori: number;
  casiConFattori: number;
  totaleMortaliNazionali?: number;
  casiPeriodo?: number;
  quotaPeriodo?: number;
}

// Colori di pagina: la serie dell'anno corrente usa l'accento rosso semantico,
// la serie dell'anno precedente (overlay/confronto) usa l'inchiostro; i canali
// secondari della pagina (categorie condivise tra piu' widget) usano la palette.
export const INFORM_COLORS = {
  corrente: ACCENT, // serie / primo canale
  confronto: INK, // anno precedente o canale di confronto
  secondario: LINK,
  scalaRischio: RISK_SCALE,
};

export const ANNI_INFORMO = [
  2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024,
] as const;
export const ANNO_DEFAULT = 2024;

// Selettore del perimetro della pagina: due toggle indipendenti, mortali e
// gravi, selezionabili singolarmente o insieme. Quando entrambi sono attivi
// le viste di conteggio sommano i due archivi; mai uno stato senza selezione
// (al toggle che rimane acceso tra i due viene imposto l'altro).
export type PerimetroInformo = "mortali" | "gravi" | "entrambi";

export interface PerimetroQuery {
  mortali: boolean;
  gravi: boolean;
}

export const PERIMETRI_INFORMO: { id: PerimetroInformo; label: string; descrizione: string }[] = [
  {
    id: "mortali",
    label: "Solo infortuni mortali",
    descrizione: "Casi mortali analizzati dall'archivio Infor.MO",
  },
  {
    id: "gravi",
    label: "Solo infortuni gravi",
    descrizione: "Casi gravi analizzati dall'archivio Infor.MO",
  },
  {
    id: "entrambi",
    label: "Mortali e gravi",
    descrizione: "Somma dei casi analizzati nei due archivi",
  },
];

// Da coppia di toggle allo stato aggregato per le viste di conteggio.
export function perimetroDaQuery(q: PerimetroQuery): PerimetroInformo {
  if (q.mortali && q.gravi) return "entrambi";
  return q.mortali ? "mortali" : "gravi";
}

// Colore dei gravi: canale secondario (slate) distinto dal rosso accent dei
// mortali. Definita una sola volta qui (RULES.md Regola 4).
export const INFORM_GRAVI_COLOR = "#3d5a80";

export function getInformoAnalisi(): InformoAnalisi {
  return informoMortaliAnalisi as unknown as InformoAnalisi;
}

export function getInformoGraviAnalisi(): InformoAnalisi {
  return informoGraviAnalisi as unknown as InformoAnalisi;
}

export function serieAnno(data: InformoAnalisi, anno: number): SerieInformo | undefined {
  return data.serie.find((s) => s.anno === anno);
}

export function annoPrecedente(anno: number): number | undefined {
  const i = ANNI_INFORMO.indexOf(anno as (typeof ANNI_INFORMO)[number]);
  return i > 0 ? ANNI_INFORMO[i - 1] : undefined;
}

// Sezione per anno per una vista "anno -> voci" (es. data.incidenti).
export function vociAnno(data: AnnoVoci[] | undefined, anno: number): VoceCounter[] {
  if (!data) return [];
  const found = data.find((s) => s.anno === anno);
  return found ? found.voci : [];
}

// Totale di periodo: somma per nome delle voci sugli anni selezionati.
// Usata per la vista aggregata multi-anno (Regola 1: totale di periodo solo
// con selezione esplicita dell'utente ed etichetta del perimetro).
export function sommaVociPerNome(
  data: AnnoVoci[] | undefined,
  anni: readonly number[]
): { nome: string; count: number; anniPresenti: number }[] {
  if (!data) return [];
  const perNome = new Map<string, { count: number; anniPresenti: Set<number> }>();
  for (const anno of anni) {
    const voci = data.find((s) => s.anno === anno);
    if (!voci) continue;
    for (const v of voci.voci) {
      const cur = perNome.get(v.nome) ?? { count: 0, anniPresenti: new Set<number>() };
      cur.count += v.count;
      cur.anniPresenti.add(anno);
      perNome.set(v.nome, cur);
    }
  }
  return [...perNome.entries()].map(([nome, { count, anniPresenti }]) => ({
    nome,
    count,
    anniPresenti: anniPresenti.size,
  }));
}

// Denominatore del periodo: somma di tutte le voci sugli anni selezionati,
// per le quote percentuali della vista aggregata.
export function totalePeriodo(data: AnnoVoci[] | undefined, anni: readonly number[]): number {
  if (!data) return 0;
  let tot = 0;
  for (const anno of anni) {
    const voci = data.find((s) => s.anno === anno);
    if (voci) for (const v of voci.voci) tot += v.count;
  }
  return tot;
}

// Delta tra due conteggi: {delta, pct} con segno.
export function deltaVoce(prevCount?: number, currCount?: number) {
  if (prevCount === undefined || currCount === undefined || prevCount === 0) {
    return null;
  }
  const delta = currCount - prevCount;
  return { delta, pct: (delta / prevCount) * 100 };
}

export function formattaDelta(d: number | undefined, pct: number | undefined) {
  if (d === undefined || pct === undefined) return "n.d.";
  const segno = d > 0 ? "+" : "";
  return `${segno}${d.toLocaleString("it-IT", { useGrouping: "always" })} (${segno}${pct.toFixed(1).replace(".", ",")}%)`;
}