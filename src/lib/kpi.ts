// Calcoli condivisi tra pagina e test di valore.
//
// Vivono qui, e non dentro la pagina, perche' una guardia che controlla solo
// il nome di una variabile non vede il numero sbagliato: il test importa
// queste funzioni, legge il dataset e confronta il risultato esatto.

/** Pratiche definite = riconosciute (P) + respinte (N) + franchigie (F). */
export function calcolaEsitoPratiche(esito: Record<string, number> | undefined): {
  respinte: number;
  definite: number;
  tasso: number;
} {
  const respinte = esito?.["N"] ?? 0;
  const definite = (esito?.["P"] ?? 0) + respinte + (esito?.["F"] ?? 0);
  const tasso = definite > 0 ? (respinte / definite) * 100 : 0;
  return { respinte, definite, tasso };
}

/** Quota dei casi con un veicolo che sono in itinere: CON_MEZZO itinere / CON_MEZZO. */
export function calcolaQuotaVeicoloItinere(
  mezzo: Record<string, number> | undefined,
  mezzoItinere: Record<string, number> | undefined
): number | null {
  const conMezzo = mezzo?.["CON_MEZZO"] ?? 0;
  const conMezzoItinere = mezzoItinere?.["CON_MEZZO"] ?? 0;
  return conMezzo > 0 ? Number(((conMezzoItinere / conMezzo) * 100).toFixed(1)) : null;
}
