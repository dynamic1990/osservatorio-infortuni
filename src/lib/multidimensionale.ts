// Client loader e interfacce per i dati multidimensionali INAIL consolidati

export interface RegioneAnnualData {
  regione: string;
  totale: number;
  lavoro: number;
  itinere: number;
  mortali: number;
  menomati: number;
  giorni: number;
  casiConGiorni?: number;
  durataMedia?: number;
  indiceGravita?: number;
  occupati: number;
  indiceIncidenza: number;
  indiceMortali: number;
  /** Esito amministrativo delle denunce. Decodifica ufficiale INAIL:
   *  P = Positivo · F = Franchigia (assenza <=3 gg, art. 54 D.Lgs. 81/2008)
   *  I = In istruttoria · N = Negativo · ND = Non applicabile */
  esito?: Record<string, number>;
  /** Quota di denunce con esito NEGATIVO (N) sul totale, in percentuale.
   *  NON include la franchigia: F e' un caso riconosciuto, non un rigetto. */
  tassoRigetto?: number;
  /** Quota di denunce definite in franchigia (esito F), in percentuale.
   *  Franchigia LEGALE: infortunio con assenza dal lavoro non superiore a 3 giorni
   *  (sotto la soglia dell'art. 54 D.Lgs. 81/2008). Non e' la franchigia sulla
   *  menomazione, che non ha codice proprio e resta dentro P senza indennizzo. */
  tassoFranchigia?: number;
  /** Perimetro franchigia legale della regione: casi con assenza <=3 giorni,
   *  comunicati a fini statistici ma fuori dalla denuncia obbligatoria.
   *  Servono a mostrare "denunce" e "comunicazioni" come perimetri distinti. */
  franchigia?: { totale: number; mortali: number; lavoro: number; itinere: number };
  /** Casi senza settore ATECO attribuito nel territorio */
  settoreND?: number;
  /** Quota percentuale di casi senza settore ATECO attribuito */
  quotaSettoreND?: number;
}

export interface ProvinciaAutonomaData {
  codice: string;
  nome: string;
  totale: number;
  lavoro: number;
  itinere: number;
  mortali: number;
  menomati: number;
  giorni: number;
  casiConGiorni?: number;
  durataMedia?: number;
  indiceGravita?: number;
  occupati: number;
  indiceIncidenza: number;
  indiceMortali: number;
}

export interface AtecoMacroData {
  key: string;
  nome: string;
  casi: number;
  mortali: number;
  lavoro: number;
  itinere: number;
  menomati: number;
  giorni: number;
  durataMedia?: number;
  indiceGravita?: number;
  occupati: number;
  indiceIncidenza: number;
  indiceMortali: number;
  mortaliLavoro?: number;
  mortaliItinere?: number;
  giorniLavoro?: number;
  giorniItinere?: number;
  casiConGiorni?: number;
  casiConGiorniLavoro?: number;
  casiConGiorniItinere?: number;
  durataMediaLavoro?: number;
  durataMediaItinere?: number;
  indiceGravitaLavoro?: number;
  indiceGravitaItinere?: number;
}

export interface AnnualMultidimData {
  anno: string;
  totale: number;
  mortali: number;
  lavoro: number;
  itinere: number;
  giorni: number;
  casiConGiorni?: number;
  durataMedia?: number;
  indiceGravita?: number;
  menomati: number;
  occupati: number;
  indiceIncidenza: number;
  indiceMortali: number;
  generi: Record<string, number>;
  generiLavoro: Record<string, number>;
  generiItinere: Record<string, number>;
  generiMortali: Record<string, number>;
  fasceEta: Record<string, number>;
  fasceEtaLavoro: Record<string, number>;
  fasceEtaItinere: Record<string, number>;
  fasceEtaMortali: Record<string, number>;
  modalita: Record<string, number>;
  gestione: Record<string, number>;
  gestioneLavoro: Record<string, number>;
  gestioneItinere: Record<string, number>;
  esito: Record<string, number>;
  esitoLavoro: Record<string, number>;
  esitoItinere: Record<string, number>;
  /** Quota di denunce con esito NEGATIVO (N), franchigia esclusa. */
  tassoRigetto?: number;
  /** Quota di denunce in franchigia legale (F, assenza <=3 giorni). */
  tassoFranchigia?: number;
  /** Perimetro franchigia legale nazionale: la UI lo usa per il filtro
   *  "solo denunce obbligatorie" (esclude i casi sotto i 3 giorni). */
  franchigia?: { totale: number; mortali: number; lavoro: number; itinere: number };
  indennizzo: Record<string, number>;
  indennizzoLavoro: Record<string, number>;
  indennizzoItinere: Record<string, number>;
  gravita: Record<string, number>;
  gravitaLavoro: Record<string, number>;
  gravitaItinere: Record<string, number>;
  durata: Record<string, number>;
  durataLavoro: Record<string, number>;
  durataItinere: Record<string, number>;
  nascita: Record<string, number>;
  nascitaLavoro: Record<string, number>;
  nascitaItinere: Record<string, number>;
  mezzo: Record<string, number>;
  mezzoLavoro: Record<string, number>;
  mezzoItinere: Record<string, number>;
  mensile: Record<string, number>;
  mensileLavoro: Record<string, number>;
  mensileItinere: Record<string, number>;
  atecoMacro: AtecoMacroData[];
  atecoDivisioni: { key: string; nome?: string; sezione?: string; sezioneNome?: string; casi: number; lavoro?: number; itinere?: number; mortali?: number }[];
  atecoDivisioniTop?: { key: string; nome?: string; sezione?: string; sezioneNome?: string; casi: number; lavoro?: number; itinere?: number; mortali?: number }[];
  regioni: RegioneAnnualData[];
  provinceAutonome?: ProvinciaAutonomaData[];
}

export interface MultidimensionaleDataset {
  schemaVersion: number;
  anniDisponibili: string[];
  perAnno: Record<string, AnnualMultidimData>;
  consolidatoTotale: AnnualMultidimData;
  atecoDivisioneSerie?: Record<string, Record<string, number>>;
  atecoDivisioneSerieLavoro?: Record<string, Record<string, number>>;
  atecoDivisioneSerieItinere?: Record<string, Record<string, number>>;
  atecoDivisioneSerieMortali?: Record<string, Record<string, number>>;
}

export interface CongiunturaleDataset {
  periodo: string;
  mesi: number[];
  nazionale: {
    totale: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    lavoro: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    itinere: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    mortali: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    mortaliLavoro: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    mortaliItinere: { anno2025: number; anno2026: number; delta: number; deltaPerc: number };
    occupati2024: number;
    /** Incidenza nel periodo osservato (gennaio-ottobre) per 1.000 occupati. */
    incidenzaPeriodo2025: number;
    /** Incidenza nel periodo osservato (gennaio-ottobre) per 1.000 occupati. */
    incidenzaPeriodo2026: number;
  };
  perMese: Array<{
    mese: number;
    tot2025: number;
    tot2026: number;
    lav2025: number;
    lav2026: number;
    iti2025: number;
    iti2026: number;
    mor2025: number;
    mor2026: number;
  }>;
  perRegione: Record<string, {
    tot2025: number;
    tot2026: number;
    lav2025: number;
    lav2026: number;
    iti2025: number;
    iti2026: number;
    mor2025: number;
    mor2026: number;
    occupati2024: number;
    incidenza2025: number;
    incidenza2026: number;
    deltaTotalePerc: number;
  }>;
}

import multidimRaw from "@/data/generated/inail-multidimensionale.json";
import congiunturaleRaw from "@/data/generated/inail-congiunturale-pari-perimetro.json";

export const ANNO_PRECOMPILAZIONE = multidimRaw.anniDisponibili.reduce(
  (piuRecente, anno) => (anno > piuRecente ? anno : piuRecente),
  multidimRaw.anniDisponibili[0],
);

export function getMultidimensionaleData(): MultidimensionaleDataset {
  return multidimRaw as unknown as MultidimensionaleDataset;
}

export function getCongiunturaleData(): CongiunturaleDataset {
  return congiunturaleRaw as unknown as CongiunturaleDataset;
}
