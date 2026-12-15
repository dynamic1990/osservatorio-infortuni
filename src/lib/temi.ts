// Numeri di apertura delle pagine tematiche.
//
// Ogni tema riprende un blocco di grafici che oggi vive compresso nella home
// e lo apre in una pagina propria: un dato di apertura (anno più recente
// contro anno precedente, RULES.md Regola 2) e poi il contesto.
//
// Tutti i valori sono calcolati dai dataset già presenti nel repo: nessun
// numero è scritto a mano, così quando l'ETL aggiorna i dati cambia anche
// l'apertura del tema. Se un dataset non basta a calcolare una metrica, la
// metrica non viene mostrata invece di essere inventata.

import multidimensionale from "@/data/generated/inail-multidimensionale.json";
import indiceIncidenza from "@/data/generated/inail-indice-incidenza.json";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";
import serieTemporale from "@/data/generated/inail-infortuni-temporale.json";
import eurostat from "@/data/generated/eurostat-benchmark.json";
import { regioneName } from "@/lib/labels";
import { calcolaQuotaVeicoloItinere } from "@/lib/kpi";

interface AnnoMultidim {
  totale: number;
  mortali: number;
  occupati: number;
  indiceIncidenza: number;
  indiceMortali: number;
  generi: Record<string, number>;
  gravita: Record<string, number>;
  esito?: Record<string, number>;
  mezzo?: Record<string, number>;
  mezzoItinere?: Record<string, number>;
  atecoMacro: {
    key: string;
    nome: string;
    casi: number;
    mortali: number;
    occupati: number;
    indiceIncidenza: number;
  }[];
}

const PER_ANNO = (multidimensionale as unknown as { perAnno: Record<string, AnnoMultidim> }).perAnno;
const ANNI = Object.keys(PER_ANNO).map(Number).sort((a, b) => a - b);

export const ANNO_CORRENTE = ANNI[ANNI.length - 1];
export const ANNO_PRECEDENTE = ANNI[ANNI.length - 2];

const corrente = PER_ANNO[String(ANNO_CORRENTE)];
const precedente = PER_ANNO[String(ANNO_PRECEDENTE)];

// Quota dei casi con un veicolo che sono in itinere (72.646 / 89.777 nel
// 2025). Non e' il rapporto inverso: 68,2% e' la quota dell'itinere che
// coinvolge un veicolo. La frase in /temi/andamento parla del primo.
export const quotaVeicoloItinere = calcolaQuotaVeicoloItinere(
  corrente.mezzo,
  corrente.mezzoItinere
);

export interface Delta {
  assoluto: number;
  percentuale: number;
  direzione: "su" | "giu" | "piatto";
}

export function delta(attuale: number, prima: number): Delta {
  const assoluto = attuale - prima;
  if (!prima) return { assoluto, percentuale: 0, direzione: "piatto" };
  const percentuale = Number((((attuale - prima) / prima) * 100).toFixed(1));
  return {
    assoluto,
    percentuale,
    direzione: percentuale > 0.05 ? "su" : percentuale < -0.05 ? "giu" : "piatto",
  };
}

// ---------------------------------------------------------------- Andamento

const serieAnni = (serieDecennale as unknown as { serie: { anno: number; totale: number; mortali: number }[] }).serie;

// Formattazione delle cifre nelle card di ingresso: punto per le migliaia,
// virgola per i decimali, come nel resto del sito.
function milleStr(n: number): string {
  // Formattazione manuale: toLocaleString in ambiente server non garantisce
  // il separatore italiano, e "1089" in mezzo a cifre italiane stona.
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function segno(pct: number): string {
  if (!Number.isFinite(pct) || Math.abs(pct) < 0.05) return "stabile";
  return `${pct > 0 ? "+" : "\u2212"}${Math.abs(pct).toFixed(1).replace(".", ",")}%`;
}

// I nomi delle province autonome arrivano dal dataset come "P.A. Bolzano /
// Bozen". In una card il prefisso burocratico e la variante tedesca sono
// rumore: resta il nome della citta'.
function nomeProvincia(nome: string): string {
  return nome.replace(/^P\.A\.\s*/, "").split("/")[0].trim();
}

export const andamento = {
  casi: corrente.totale,
  casiDelta: delta(corrente.totale, precedente.totale),
  mortali: corrente.mortali,
  mortaliDelta: delta(corrente.mortali, precedente.mortali),
  // Minimo e massimo della serie storica: servono a dire "siamo al valore più
  // basso dal 2014" invece di lasciar parlare solo il delta annuale.
  mortaliMinimo: Math.min(...serieAnni.map((s) => s.mortali)),
  mortaliMassimo: Math.max(...serieAnni.map((s) => s.mortali)),
  primoAnnoSerie: serieAnni[0]?.anno,
  ultimoAnnoSerie: serieAnni[serieAnni.length - 1]?.anno,
};

// ---------------------------------------------------------------- Territorio

interface RegioneIndice {
  regione: string;
  anno: number;
  casi: number;
  mortali: number;
  indice: number;
}

const indice = indiceIncidenza as unknown as {
  nazionale: { anno: number; indice: number; casi: number; mortali: number }[];
  perRegione: RegioneIndice[];
};

const nazCorrente = indice.nazionale[indice.nazionale.length - 1];
const nazPrecedente = indice.nazionale[indice.nazionale.length - 2];

const regioniCorrenti = indice.perRegione
  .filter((r) => r.anno === nazCorrente.anno)
  .sort((a, b) => b.indice - a.indice);

// Il Trentino-Alto Adige è l'unica regione con due province autonome che il
// dataset espone separatamente. La media regionale nasconde due territori
// molto diversi (Bolzano 62,2 e Trento 36,7 nel 2025): va dichiarato accanto
// al primato, altrimenti la classifica fa sembrare omogeneo ciò che non lo è.
const provinceTA = (corrente as unknown as {
  provinceAutonome?: { nome: string; totale: number; occupati: number; indiceIncidenza: number }[];
}).provinceAutonome;

export const territorio = {
  anno: nazCorrente.anno,
  indiceNazionale: nazCorrente.indice,
  indiceDelta: delta(nazCorrente.indice, nazPrecedente.indice),
  casi: nazCorrente.casi,
  regioneMax: regioniCorrenti[0],
  regioneMin: regioniCorrenti[regioniCorrenti.length - 1],
  nomeMax: regioneName(regioniCorrenti[0]?.regione ?? ""),
  nomeMin: regioneName(regioniCorrenti[regioniCorrenti.length - 1]?.regione ?? ""),
  // Dettaglio delle due province autonome, solo quando la regione con
  // l'incidenza più alta è il Trentino-Alto Adige.
  provincePrima:
    regioniCorrenti[0]?.regione === "04" && provinceTA
      ? provinceTA
          .map((p) => ({ nome: p.nome, indice: p.indiceIncidenza, casi: p.totale }))
          .sort((a, b) => b.indice - a.indice)
      : null,
};

// ---------------------------------------------------------------- Settori

const settori = [...corrente.atecoMacro]
  .filter((s) => s.key !== "ND" && s.occupati > 0 && s.indiceIncidenza > 0)
  .sort((a, b) => b.indiceIncidenza - a.indiceIncidenza);

const settoreMax = settori[0];
const settoreMortaliMax = [...settori].sort((a, b) => b.mortali - a.mortali)[0];

export const settoriTema = {
  anno: ANNO_CORRENTE,
  indiceMax: settoreMax,
  mortaliMax: settoreMortaliMax,
  totale: corrente.totale,
  // Quota di denunce senza settore attribuito: va dichiarata accanto alla
  // classifica, altrimenti la graduatoria sembra coprire tutto il fenomeno.
  senzaSettore: corrente.atecoMacro.find((s) => s.key === "ND")?.casi ?? 0,
  quotaSenzaSettore:
    corrente.totale > 0
      ? Number((((corrente.atecoMacro.find((s) => s.key === "ND")?.casi ?? 0) / corrente.totale) * 100).toFixed(1))
      : 0,
};

// ---------------------------------------------------------------- Persone

const maschi = corrente.generi["M"] ?? 0;
const femmine = corrente.generi["F"] ?? 0;
const conGenero = maschi + femmine;

export const persone = {
  anno: ANNO_CORRENTE,
  quotaMaschi: conGenero > 0 ? Number(((maschi / conGenero) * 100).toFixed(1)) : null,
  quotaFemmine: conGenero > 0 ? Number(((femmine / conGenero) * 100).toFixed(1)) : null,
  // Casi con menomazione accertata e rendita diretta (16% e oltre): la coda
  // grave del fenomeno, quella che pesa sull'indennizzo e sulla vita delle
  // persone, non solo sui numeri delle denunce.
  rendita: corrente.gravita["rendita"] ?? 0,
  renditaDelta: delta(corrente.gravita["rendita"] ?? 0, precedente.gravita["rendita"] ?? 0),
  capitale: corrente.gravita["capitale"] ?? 0,
  // Pratiche ancora in istruttoria: decidono quanto di rendite e indennizzi
  // risulta già accertato. Nel 2025 sono più che raddoppiate rispetto al 2024,
  // quindi il calo delle rendite è in buona parte un effetto di coda
  // amministrativa, non un miglioramento reale. Va dichiarato accanto al delta.
  inIstruttoria: corrente.esito?.["I"] ?? 0,
  inIstruttoriaPrecedente: precedente.esito?.["I"] ?? 0,
};

// ---------------------------------------------------------------- Benchmark

const benchmark = eurostat as unknown as {
  ultimoAnno: string;
  rankingUltimoAnno: { codice: string; nome: string; tassoIncidenzaStandardizzato: number; isItaly: boolean; isEU: boolean }[];
};

const italia = benchmark.rankingUltimoAnno.find((p) => p.isItaly);

export const benchmarkTema = {
  anno: benchmark.ultimoAnno,
  italia: italia?.tassoIncidenzaStandardizzato ?? null,
  // Posizione dell'Italia nella classifica, dalla più alta alla più bassa:
  // 1 significa il tasso più alto tra i paesi confrontati.
  posizione: italia
    ? [...benchmark.rankingUltimoAnno].sort((a, b) => b.tassoIncidenzaStandardizzato - a.tassoIncidenzaStandardizzato).findIndex((p) => p.isItaly) + 1
    : null,
  totalePaesi: benchmark.rankingUltimoAnno.length,
  // Media UE: serve accanto all'Italia, perche' un tasso da solo non dice se
  // il paese sta sopra o sotto il contesto in cui opera.
  mediaUE: benchmark.rankingUltimoAnno.find((p) => p.isEU)?.tassoIncidenzaStandardizzato ?? null,
  // Estremi della classifica: servono al blocco risposta in apertura, che
  // deve dire dove sta l'Italia rispetto a chi sta sopra e sotto. Calcolati
  // qui e non scritti a mano, cosi' quando Eurostat aggiorna il dataset il
  // testo cambia con lui.
  massimo: [...benchmark.rankingUltimoAnno].sort((a, b) => b.tassoIncidenzaStandardizzato - a.tassoIncidenzaStandardizzato)[0] ?? null,
  minimo: [...benchmark.rankingUltimoAnno].sort((a, b) => a.tassoIncidenzaStandardizzato - b.tassoIncidenzaStandardizzato)[0] ?? null,
};

// ---------------------------------------------------------------- Porte

// Le otto card di ingresso in home non dicono piu' "come sta cambiando il
// fenomeno": ognuna porta il numero che si trova dentro. Un titolo generico
// non richiede aver guardato un dato, un numero si'.
//
// Ogni figura e' calcolata, mai scritta a mano: se l'ETL cambia, cambia anche
// la card. Dove il dato non basta la card resta senza cifra, invece di
// inventarne una.

const meseCorrente = (() => {
  // Maggio e agosto 2025 dal dataset mensile: il mese con piu' denunce e
  // quello con meno, rispetto alla media dei mesi disponibili.
  const mensile = (serieTemporale as unknown as {
    serieMensile: { anno: number; mese: number; totale: number }[];
  }).serieMensile;
  const perMese = new Map<number, number>();
  for (const r of mensile) {
    if (r.anno !== ANNO_CORRENTE) continue;
    perMese.set(r.mese, (perMese.get(r.mese) ?? 0) + r.totale);
  }
  if (perMese.size < 6) return null;
  const voci = [...perMese.entries()].sort((a, b) => b[1] - a[1]);
  const totale = voci.reduce((s, v) => s + v[1], 0);
  const media = totale / voci.length;
  const [meseMax, casiMax] = voci[0];
  const [meseMin, casiMin] = voci[voci.length - 1];
  return { meseMax, scostMax: (casiMax / media - 1) * 100, meseMin, scostMin: (casiMin / media - 1) * 100 };
})();

const MESI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

export const porte = {
  andamento: {
    dato: `${milleStr(andamento.casi)} denunce`,
    nota: `${segno(andamento.casiDelta.percentuale)} sul ${ANNO_PRECEDENTE}`,
  },
  mortali: {
    // Il minimo della serie non e' l'ultimo anno: va detto, perche' e' il
    // dato che toglie alla pagina la tentazione del "sempre peggio".
    dato: `${milleStr(andamento.mortali)} morti`,
    nota: `il minimo della serie resta ${milleStr(andamento.mortaliMinimo)} nel ${serieAnni.find((s) => s.mortali === andamento.mortaliMinimo)?.anno ?? "—"}`,
  },
  settori: {
    dato: `${settoreMax.indiceIncidenza.toFixed(1).replace(".", ",")} ogni 1.000`,
    // Il nome intero del comparto e' lungo ("Acqua, reti fognarie e rifiuti")
    // e troncarlo alla prima virgola lo falsa: "acqua" non e' il settore.
    nota: `il più alto: ${settoreMax.nome.toLowerCase()}`,
  },
  territori: {
    dato: `${(territorio.provincePrima ? territorio.provincePrima[0].indice : territorio.regioneMax.indice).toFixed(1).replace(".", ",")} ogni 1.000`,
    nota: territorio.provincePrima
      ? `${nomeProvincia(territorio.provincePrima[0].nome)}, con ${nomeProvincia(territorio.provincePrima[1].nome)} a ${territorio.provincePrima[1].indice.toFixed(1).replace(".", ",")}`
      : `la più alta: ${territorio.nomeMax}`,
  },
  persone: {
    dato: `${persone.quotaMaschi?.toFixed(1).replace(".", ",") ?? "—"}% uomini`,
    nota: `${milleStr(persone.rendita)} rendite dirette nel ${ANNO_CORRENTE}`,
  },
  quando: meseCorrente
    ? {
        dato: `${MESI[meseCorrente.meseMax - 1]}, ${segno(meseCorrente.scostMax)}`,
    nota: `sulla media; ${MESI[meseCorrente.meseMin - 1]} il più basso, ${segno(meseCorrente.scostMin)}`,
      }
    : { dato: "Dodici mesi a confronto", nota: "" },
  gravita: {
    dato: `${milleStr(persone.rendita)} rendite`,
    nota: `menomazioni; ${milleStr(persone.capitale)} indennizzi in capitale`,
  },
  europa: {
    dato: `${benchmarkTema.italia?.toFixed(2).replace(".", ",") ?? "—"} per 100.000`,
    nota: `${benchmarkTema.posizione}º su ${benchmarkTema.totalePaesi}; UE ${benchmarkTema.mediaUE?.toFixed(2).replace(".", ",") ?? "—"}`,
  },
};
