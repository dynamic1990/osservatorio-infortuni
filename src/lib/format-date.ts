/**
 * Formattazione delle date per le pagine pubbliche.
 *
 * Perché sta qui e non dentro il componente: la stessa data veniva formattata
 * con `toLocaleDateString` senza fuso orario. Il server (UTC) e il browser
 * (Europa/Roma) cadevano su giorni diversi per tutti gli istanti fra le 00:00
 * e le 01:00 italiane, e la differenza diventava un errore di idratazione
 * React. Il fuso è quindi fissato qui, una volta, e verificato da un test.
 *
 * `etichettaGiorno` separa l'etichetta relativa ("oggi", "ieri") dalla data
 * assoluta perché l'HTML delle pagine è statico (ISR, 24 ore): un "oggi"
 * calcolato al momento della build resta nell'HTML fino alla rigenerazione
 * successiva e diventa falso. Chi non esegue JavaScript e i crawler devono
 * leggere una data assoluta, che non invecchia.
 */

const FUSO = "Europe/Rome";

export function formatData(dataStr: string): string {
  const data = new Date(dataStr);
  // toLocaleDateString non lancia su una data non valida: restituisce la
  // stringa "Invalid Date", che finirebbe in pagina.
  if (Number.isNaN(data.getTime())) return dataStr;
  try {
    return data.toLocaleDateString("it-IT", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: FUSO,
    });
  } catch {
    return dataStr;
  }
}

export function formatDataCompleta(dataStr: string): string {
  const data = new Date(dataStr);
  if (Number.isNaN(data.getTime())) return dataStr;
  try {
    return data.toLocaleDateString("it-IT", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: FUSO,
    });
  } catch {
    return dataStr;
  }
}

/** "15 dic 2026" -> "dic 2026": l'etichetta del mese, senza il giorno. */
export function meseAnno(dataStr: string): string {
  return formatData(dataStr).replace(/\d+ /, "");
}

/** Giorni interi trascorsi fra due istanti, misurati in giorni di calendario. */
export function giorniDiCalendario(dataStr: string, oggiStr: string): number {
  const a = new Date(dataStr);
  const b = new Date(oggiStr);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  const giorno = (d: Date): number => {
    const parti = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: FUSO,
    }).formatToParts(d);
    const valore = (tipo: string) => Number(parti.find((p) => p.type === tipo)?.value ?? 0);
    return Date.UTC(valore("year"), valore("month") - 1, valore("day"));
  };
  return Math.max(0, Math.round((giorno(b) - giorno(a)) / 86_400_000));
}

/**
 * Etichetta della colonna data.
 *
 * `montato` è falso durante il render sul server e al primo render del client:
 * in quello stato si mostra la data assoluta, identica sui due lati, quindi
 * nessun disallineamento. Dopo il mount il client può dire "oggi" e "ieri",
 * che dipendono dall'orologio e non possono stare nell'HTML statico.
 */
export function etichettaGiorno(dataStr: string, oggiStr: string, montato: boolean): string {
  if (!montato) return meseAnno(dataStr);
  const giorni = giorniDiCalendario(dataStr, oggiStr);
  if (giorni === 0) return "oggi";
  if (giorni === 1) return "ieri";
  return meseAnno(dataStr);
}
