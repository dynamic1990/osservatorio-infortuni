// Regola di raggruppamento dello "standard" citato nelle schede Infor.MO.
//
// Perche' serve: le etichette sono scritte a mano dai compilatori. Lo stesso
// decreto compare come "Legge - 81/08", "Legge - DLgs 81/08", "Legge - D.lvo
// 81/2008", "Legge - DLG 81/08", "Legge - 2008 - 71 - 3" (anno troncato).
// Contare le stringhe cosi' come sono misura come vengono compilate le
// schede, non quali norme vengono citate.
//
// Questo modulo non importa niente: la regola e' verificabile con
// `node --experimental-strip-types` e la usano sia la pagina sia i test.
// Chi cambia la regola deve cambiare anche il criterio scritto qui sotto,
// perche' e' quello che il report dichiara al lettore.

export const GRUPPI = [
  "D.Lgs. 81/2008",
  "Standard autoprodotto",
  "Norma di buona tecnica",
  "Legge senza numero di articolo",
  "Altro riferimento normativo",
  "Non indicato",
] as const;

export type Gruppo = (typeof GRUPPI)[number];

/**
 * Porta le varianti di scrittura a una forma sola.
 * - minuscole, senza accenti
 * - "d.lgs", "d lgs", "dlg", "d.lvo", "d lvo", "dlvo", "d lgs." diventano "dlgs"
 * - punti, virgole, punti e virgola, apostrofi e doppi spazi spariscono
 */
export function normalizzaStandard(etichetta: string): string {
  return etichetta
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/d\s*\.?\s*l\s*\.?\s*g\s*\.?\s*s/g, "dlgs")
    .replace(/d\s*\.?\s*l\s*\.?\s*v\s*\.?\s*o/g, "dlgs")
    .replace(/d\s*\.?\s*l\s*\.?\s*g\b/g, "dlgs")
    .replace(/[.,;:'"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Vero se l'etichetta cita il D.Lgs. 81/2008, in una qualunque delle sue forme. */
export function citaTestoUnico(normalizzata: string): boolean {
  return (
    // 81/08, 81/8, 81/o8 (lettera o al posto dello zero), 81/2008, 81/200, 81/20
    /\b81\s*\/\s*[0o]?8\b/.test(normalizzata) ||
    /\b81\s*\/\s*20\d?\d?\b/.test(normalizzata) ||
    // 81-2008, 81 2008
    /\b81\s*-?\s*2008\b/.test(normalizzata) ||
    // "d.lgs 81", "dlg 81", "d.lvo 81", in qualunque forma normalizzata
    /\bdlgs\s*\/?\s*81\b/.test(normalizzata) ||
    // anno troncato: "Legge - 2008 - 71 - 3"
    /\blegge\s*-\s*2008\b/.test(normalizzata) ||
    // numero del decreto seguito dal numero di articolo: "Legge - 81 - 136"
    /\blegge\s*-\s*81\s*-\s*\d/.test(normalizzata) ||
    // numero del decreto senza articolo: "Legge - 81" (unico decreto 81 citato)
    /\blegge\s*-\s*81\s*$/.test(normalizzata)
  );
}

/**
 * Gruppo di una etichetta. L'ordine dei controlli e' parte del criterio:
 * prima le voci che non sono una norma citata, poi il Testo unico, poi le
 * leggi senza numero, e per ultimo tutto il resto.
 */
export function gruppoStandard(etichetta: string): Gruppo {
  const n = normalizzaStandard(etichetta);
  if (n === "non indicato") return "Non indicato";
  if (n.startsWith("standard autoprodotto")) return "Standard autoprodotto";
  if (n.startsWith("norma di")) return "Norma di buona tecnica";
  if (citaTestoUnico(n)) return "D.Lgs. 81/2008";
  if (n.startsWith("legge")) {
    const resto = n.replace(/^legge\s*(-\s*)?/, "").replace(/^-\s*/, "");
    if (!/\d/.test(resto)) return "Legge senza numero di articolo";
  }
  return "Altro riferimento normativo";
}

/**
 * Casi in cui la scheda cita "81" ma non in una forma riconducibile al Testo
 * unico (per esempio "Legge - 81 - 136"): restano nel gruppo residuale e il
 * report ne dichiara il numero, invece di attribuirli d'ufficio.
 */
export function menzioneAmbigua(etichetta: string): boolean {
  const n = normalizzaStandard(etichetta);
  if (citaTestoUnico(n)) return false;
  return /\b81\b/.test(n);
}
