// Anni in cui un indicatore pubblicato NON e' osservato ma stimato.
//
// L'incidenza settoriale 2025 e' una proiezione: gli occupati per sezione
// ATECO 2025 non esistono ancora in Eurostat, quindi l'ETL li ottiene
// applicando ai valori 2024 la crescita degli occupati totali
// (scripts/etl/genera_occupati.py). Il numero e' dichiarato nella nota
// metodologica, ma fino a oggi solo li': KPI, classifica, "In breve" e
// dati strutturati lo presentavano come osservato.
//
// Una mappa esplicita e non una regola implicita "l'ultimo anno e' sempre
// stimato": nel 2026, quando gli occupati settoriali saranno reali, la
// voce va tolta e nessun calcolo silenzioso deve continuare a dire "stima".
export const STIME_INCIDENZA_SETTORE: Record<number, string> = {
  2025: "proiezione su crescita degli occupati totali",
};

export function isStimaIncidenza(anno: number | string): boolean {
  return STIME_INCIDENZA_SETTORE[Number(anno)] !== undefined;
}

/** Etichetta breve da mettere accanto a un numero stimato. */
export function etichettaStima(anno: number | string): string | null {
  return isStimaIncidenza(anno) ? `stima ${anno}` : null;
}
