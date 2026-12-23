// Numeri del report "Il riconoscimento": esiti amministrativi delle denunce
// INAIL (P = positivo, N = negativo, F = franchigia, I = in istruttoria).
//
// Una sola definizione in tutto il file e in tutto il sito: il rigetto e' N
// sui casi DEFINITI (P+N+F), perche' il totale comprende le pratiche ancora
// aperte, che nell'anno in corso sono il 2,8% e nel 2024 l'1,6%. Lasciarle al
// denominatore abbassa il tasso senza che sia cambiato niente nel merito.
//
// Decodifica verificata dall'Audit sulle righe del CSV INAIL Open Data
// (DatiConCadenzaSemestraleInfortuni, colonna DefinizioneAmministrativa):
// F e' la franchigia legale (assenza fino a 3 giorni, art. 54 D.Lgs. 81/2008),
// una pratica chiusa e riconosciuta senza indennizzo per costruzione. I e' la
// pratica ancora aperta. F sta dentro il totale: P+N+F+I uguaglia, all'unita',
// il totale denunce pubblicato dalla serie storica in ogni anno.

import approfondimenti from "@/data/generated/inail-infortuni-approfondimenti.json";
import multidimensionale from "@/data/generated/inail-multidimensionale.json";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";

export interface EsitiAnno {
  anno: number;
  positivi: number;
  negativi: number;
  franchigia: number;
  istruttoria: number;
  totale: number;
  definiti: number;
  /** N / (P+N+F), in percentuale. La definizione usata in tutto il sito. */
  rigetto: number;
  /** F / (P+N+F), in percentuale. */
  quotaFranchigia: number;
  /** I / totale, in percentuale: quanto pesa il tempo sul denominatore. */
  quotaAperte: number;
}

export interface EsitiModalita {
  lavoro: EsitiAnno;
  itinere: EsitiAnno;
}

const percentuale = (parte: number, intero: number) =>
  intero > 0 ? Math.round((parte / intero) * 1000) / 10 : 0;

function costruisci(
  anno: number,
  e: { P?: number; N?: number; F?: number; I?: number },
): EsitiAnno {
  const positivi = e.P ?? 0;
  const negativi = e.N ?? 0;
  const franchigia = e.F ?? 0;
  const istruttoria = e.I ?? 0;
  const totale = positivi + negativi + franchigia + istruttoria;
  const definiti = positivi + negativi + franchigia;
  return {
    anno,
    positivi,
    negativi,
    franchigia,
    istruttoria,
    totale,
    definiti,
    rigetto: percentuale(negativi, definiti),
    quotaFranchigia: percentuale(franchigia, definiti),
    quotaAperte: percentuale(istruttoria, totale),
  };
}

/** Serie nazionale: e' il dataset degli approfondimenti, che copre il 2021-2025. */
export function serieNazionale(): EsitiAnno[] {
  const d = approfondimenti.dimensioni.esito as Array<{
    anno: number;
    P: number;
    N: number;
    F: number;
    I: number;
  }>;
  return d.map((r) => costruisci(r.anno, r));
}

/** Ultimo anno consolidato disponibile nella serie. */
export function ultimoAnno(): EsitiAnno {
  const s = serieNazionale();
  return s[s.length - 1];
}

/** Occasione di lavoro e itinere, dallo stesso dataset dei widget. */
export function esitiPerModalita(anno: number): EsitiModalita | null {
  const r = (multidimensionale.perAnno as Record<string, Record<string, unknown>>)[String(anno)];
  if (!r) return null;
  return {
    lavoro: costruisci(anno, (r.esitoLavoro ?? {}) as Record<string, number>),
    itinere: costruisci(anno, (r.esitoItinere ?? {}) as Record<string, number>),
  };
}

export interface EsitiRegione extends EsitiAnno {
  codice: string;
  nome: string;
}

const NOMI_REGIONI: Record<string, string> = {
  "01": "Piemonte",
  "02": "Valle d'Aosta",
  "03": "Lombardia",
  "04": "Trentino-Alto Adige",
  "05": "Veneto",
  "06": "Friuli-Venezia Giulia",
  "07": "Liguria",
  "08": "Emilia-Romagna",
  "09": "Toscana",
  "10": "Umbria",
  "11": "Marche",
  "12": "Lazio",
  "13": "Abruzzo",
  "14": "Molise",
  "15": "Campania",
  "16": "Puglia",
  "17": "Basilicata",
  "18": "Calabria",
  "19": "Sicilia",
  "20": "Sardegna",
};

/** Tabella regionale dell'anno, ordinata dal rigetto piu' alto. */
export function esitiPerRegione(anno: number): EsitiRegione[] {
  const r = (multidimensionale.perAnno as Record<string, { regioni?: unknown[] }>)[String(anno)];
  const regioni = (r?.regioni ?? []) as Array<{ regione: string; esito?: Record<string, number> }>;
  return regioni
    .map((x) => ({
      codice: x.regione,
      nome: NOMI_REGIONI[x.regione] ?? x.regione,
      ...costruisci(anno, x.esito ?? {}),
    }))
    .sort((a, b) => b.rigetto - a.rigetto);
}

/** Il totale ufficiale dell'anno, dalla serie storica: serve al controllo. */
export function totaleUfficiale(anno: number): number | null {
  const s = (serieDecennale as unknown as { serie: Array<{ anno: number; totale: number }> }).serie;
  return s.find((x) => x.anno === anno)?.totale ?? null;
}
