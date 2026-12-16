// Numeri della classificazione Infor.MO (casi mortali e gravi, 2010-2024).
//
// Infor.MO descrive ogni incidente con una scheda dove il fattore viene
// codificato tre volte: che ruolo ha avuto (determinante o modulatore), se ha
// peggiorato o migliorato la situazione, e se al momento dell'incidente quel
// fattore era stato valutato. Lo "standard" e' invece la norma che la scheda
// cita: le stringhe sono scritte a mano dai compilatori, quindi vanno
// raggruppate prima di contarle, altrimenti si misura come sono scritte le
// schede e non quali norme vengono citate.

import mortali from "@/data/generated/informo-mortali-analisi.json";
import gravi from "@/data/generated/informo-gravi-analisi.json";
import { GRUPPI, gruppoStandard, menzioneAmbigua, type Gruppo } from "@/lib/informo-standard";

interface Voce {
  nome: string;
  count: number;
}
interface Annata {
  anno: number;
  voci: Voce[];
}
interface Analisi {
  meta: { periodo: string; fonte: string; tipo: string; generatedAt: string };
  fattori: Record<string, Annata[]>;
  totFattori: number;
  casiConFattori: number;
}

const MORTALI = mortali as unknown as Analisi;
const GRAVI = gravi as unknown as Analisi;

export const PERIODO = MORTALI.meta.periodo; // 2010-2024
export const FATTORI_MORTALI = MORTALI.totFattori;
export const FATTORI_GRAVI = GRAVI.totFattori;
export const CASI_CON_FATTORI_MORTALI = MORTALI.casiConFattori;
export const CASI_CON_FATTORI_GRAVI = GRAVI.casiConFattori;

function somma(analisi: Analisi, dimensione: string): Map<string, number> {
  const mappa = new Map<string, number>();
  for (const annata of analisi.fattori[dimensione] ?? []) {
    for (const voce of annata.voci) {
      const nome = voce.nome.trim();
      mappa.set(nome, (mappa.get(nome) ?? 0) + voce.count);
    }
  }
  return mappa;
}

/** Etichette di una dimensione, con i due conteggi accanto. */
export function vociDimensione(dimensione: string): Array<{ nome: string; mortali: number; gravi: number }> {
  const m = somma(MORTALI, dimensione);
  const g = somma(GRAVI, dimensione);
  const nomi = new Set([...m.keys(), ...g.keys()]);
  return [...nomi]
    .map((nome) => ({ nome, mortali: m.get(nome) ?? 0, gravi: g.get(nome) ?? 0 }))
    .sort((a, b) => b.mortali + b.gravi - (a.mortali + a.gravi));
}

export { gruppoStandard } from "@/lib/informo-standard";

export interface GruppoStandard {
  gruppo: Gruppo;
  mortali: number;
  gravi: number;
  etichette: number;
  esempi: string[];
}

const ORDINE_GRUPPI: Gruppo[] = [...GRUPPI];

/** Tabella etichetta grezza -> gruppo, aggregata sui due archivi. */
export function gruppiStandard(): GruppoStandard[] {
  const conteggi = new Map<string, { mortali: number; gravi: number }>();

  const accumula = (origine: Map<string, number>, chiave: "mortali" | "gravi") => {
    for (const [etichetta, quanti] of origine) {
      const voce = conteggi.get(etichetta) ?? { mortali: 0, gravi: 0 };
      voce[chiave] += quanti;
      conteggi.set(etichetta, voce);
    }
  };
  accumula(somma(MORTALI, "perStandard"), "mortali");
  accumula(somma(GRAVI, "perStandard"), "gravi");

  const gruppi = new Map<string, GruppoStandard>();
  for (const [etichetta, quanti] of conteggi) {
    const nome = gruppoStandard(etichetta);
    const gruppo =
      gruppi.get(nome) ?? { gruppo: nome, mortali: 0, gravi: 0, etichette: 0, esempi: [] as string[] };
    gruppo.mortali += quanti.mortali;
    gruppo.gravi += quanti.gravi;
    gruppo.etichette += 1;
    if (gruppo.esempi.length < 3 && etichetta.length < 46) gruppo.esempi.push(etichetta);
    gruppi.set(nome, gruppo);
  }

  const lista = [...gruppi.values()];
  return ORDINE_GRUPPI.map((nome) => lista.find((x) => x.gruppo === nome)).filter(
    (x): x is GruppoStandard => Boolean(x),
  );
}

/** Quante etichette grezze distinte ci sono, per archivio. */
export function etichetteDistinte(): { mortali: number; gravi: number } {
  return { mortali: somma(MORTALI, "perStandard").size, gravi: somma(GRAVI, "perStandard").size };
}

/** Media di fattori codificati per scheda. */
export function fattoriPerCaso(): { mortali: number; gravi: number } {
  const r = (n: number, d: number) => Math.round((n / d) * 100) / 100;
  return {
    mortali: r(FATTORI_MORTALI, CASI_CON_FATTORI_MORTALI),
    gravi: r(FATTORI_GRAVI, CASI_CON_FATTORI_GRAVI),
  };
}

/** Quante etichette citano "81" senza una forma riconducibile al Testo unico. */
export function menzioniAmbigue(): { etichetteMortali: number; casiMortali: number; etichetteGravi: number; casiGravi: number } {
  const conta = (origine: Map<string, number>) => {
    let etichette = 0;
    let casi = 0;
    for (const [etichetta, quanti] of origine) {
      if (menzioneAmbigua(etichetta)) {
        etichette += 1;
        casi += quanti;
      }
    }
    return { etichette, casi };
  };
  const m = conta(somma(MORTALI, "perStandard"));
  const g = conta(somma(GRAVI, "perStandard"));
  return {
    etichetteMortali: m.etichette,
    casiMortali: m.casi,
    etichetteGravi: g.etichette,
    casiGravi: g.casi,
  };
}
