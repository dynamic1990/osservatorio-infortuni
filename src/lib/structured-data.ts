// Dati strutturati (JSON-LD) per le pagine di dati.
//
// Perche' non basta il <title>: un motore di ricerca classico legge la
// pagina, un motore di risposta (ChatGPT, Perplexity, Copilot, le panoramiche
// di Google) legge entita' e relazioni. Un Dataset dichiarato con la sua
// licenza, il suo emettitore e la sua granularita' temporale e' citabile;
// un grafico dentro un <div> non lo e'.
//
// Le cifre non sono scritte qui: arrivano dagli stessi moduli che alimentano
// le pagine. Se l'ETL cambia, cambia anche il dato strutturato. Un JSON-LD
// che dice 1.198 quando la pagina dice 1.240 e' peggio di nessun JSON-LD.

import { andamento, territorio, settoriTema, persone, benchmarkTema, ANNO_CORRENTE } from "@/lib/temi";
import { isStimaIncidenza } from "@/lib/stime";
import { dataGenerazione } from "@/lib/dati-freschezza";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";

// L'anno del minimo si ricava dalla serie, non si scrive: se un ETL porta il
// record più basso su un altro anno, la risposta resta vera.
const annoMinimo = (
  serieDecennale as unknown as { serie: { anno: number; mortali: number }[] }
).serie.reduce((a, b) => (b.mortali < a.mortali ? b : a)).anno;

const SITO = "https://www.osservatorioinfortuni.it";

// Licenza dei dati: i metadati INAIL e il registro fonti dichiarano
// "Italian Open Data License v2.0"; il link e' quello pubblicato da INAIL.
const LICENZA_DATI = "https://www.dati.gov.it/content/italian-open-data-license-v20";

/**
 * Entita' autore, una sola per tutto il sito.
 *
 * Prima ogni Dataset ridichiarava una Person con campi diversi (qui il nome,
 * li' nome e jobTitle, altrove senza url): per un motore di ricerca sono tre
 * persone diverse con lo stesso nome. Con un @id unico e i riferimenti
 * `{"@id": ...}` i dati strutturati parlano di una persona sola.
 */
const AUTORE = {
  "@type": "Person",
  "@id": `${SITO}/progetto#autore`,
  name: "Damiano Salvati",
  jobTitle: "Ingegnere della sicurezza",
  url: `${SITO}/progetto`,
  sameAs: ["https://www.linkedin.com/in/damiano-salvati"],
} as const;

const AUTORE_REF = { "@id": `${SITO}/progetto#autore` };

/**
 * File scaricabili dichiarati nei Dataset.
 *
 * Sono gli stessi tre per i tre dataset perche' ognuno contiene la serie
 * completa (nazionale, regioni, comparti): chi arriva da una pagina trova
 * anche le altre due. I nomi e i percorsi devono corrispondere ai file
 * davvero presenti in public/data, altrimenti un contentUrl rotto e' peggio
 * di nessun link.
 */
const DOWNLOAD_CSV = [
  {
    "@type": "DataDownload",
    name: "Serie nazionale, un valore per anno (CSV)",
    contentUrl: `${SITO}/data/serie-nazionale.csv`,
    encodingFormat: "text/csv",
    inLanguage: "it-IT",
  },
  {
    "@type": "DataDownload",
    name: "Serie per regione, un valore per anno (CSV)",
    contentUrl: `${SITO}/data/serie-regioni.csv`,
    encodingFormat: "text/csv",
    inLanguage: "it-IT",
  },
  {
    "@type": "DataDownload",
    name: "Serie per comparto ATECO, un valore per anno (CSV)",
    contentUrl: `${SITO}/data/serie-comparti.csv`,
    encodingFormat: "text/csv",
    inLanguage: "it-IT",
  },
];

// Estremi reali della serie: si ricavano dai dati, non si scrivono nel nome
// del Dataset. "2014-2025" resta vero finche' l'ETL non aggiunge un anno.
const serieAnni = (serieDecennale as unknown as { serie: { anno: number }[] }).serie;
const PRIMO_ANNO = serieAnni[0]?.anno ?? 2014;
const ULTIMO_ANNO = serieAnni[serieAnni.length - 1]?.anno ?? ANNO_CORRENTE;


// Anno bisestile: la media giornaliera su un anno di 366 giorni non e' la
// stessa di un anno di 365. La formula e' quella gregoriana, non "diviso 4".
function giorniAnno(anno: number): number {
  return (anno % 4 === 0 && anno % 100 !== 0) || anno % 400 === 0 ? 366 : 365;
}

function formatta(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function dec(n: number, cifre = 1): string {
  return n.toFixed(cifre).replace(".", ",");
}

/** Dataset principale: denunce, mortali, incidenza per anno. */
export function datasetInfortuni() {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `Infortuni sul lavoro in Italia, serie INAIL ${PRIMO_ANNO}-${ULTIMO_ANNO}`,
    description:
      `Denunce di infortunio sul lavoro e casi mortali per anno, con tasso di incidenza calcolato sugli occupati ISTAT/Eurostat 15-64. Ultimo anno consolidato: ${ANNO_CORRENTE}, ${formatta(andamento.casi)} denunce e ${formatta(andamento.mortali)} casi mortali.`,
    url: `${SITO}/temi/andamento`,
    identifier: "osservatorio-infortuni/serie-annuale",
    // dateModified e datePublished: la stessa data che la sitemap usa come
    // lastmod, presa dal file che alimenta la pagina. Prima il Dataset non
    // dichiarava quando era stato aggiornato, pur essendo un dato annuale.
    ...(dataGenerazione("src/data/generated/inail-serie-decennale.json")
      ? {
          datePublished: dataGenerazione("src/data/generated/inail-serie-decennale.json"),
          dateModified: dataGenerazione("src/data/generated/inail-serie-decennale.json"),
        }
      : {}),
    keywords: [
      "infortuni sul lavoro",
      "INAIL",
      "casi mortali",
      "tasso di incidenza",
      "occupati",
      "serie storica",
      "Italia",
    ],
    temporalCoverage: `${PRIMO_ANNO}/${ULTIMO_ANNO}`,
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    license: LICENZA_DATI,
    creator: AUTORE,
    author: AUTORE_REF,
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
    variableMeasured: [
      { "@type": "PropertyValue", name: "Denunce di infortunio", unitText: "casi" },
      { "@type": "PropertyValue", name: "Casi mortali", unitText: "casi" },
      { "@type": "PropertyValue", name: "Incidenza", unitText: "casi per 1.000 occupati" },
    ],
    // I tre CSV sono generati da scripts/etl/esporta_serie_csv.py dagli stessi
    // artefatti che alimentano le pagine. Una riga per anno, unita' dichiarata,
    // fonte per riga (Regola 1). Prima qui c'era il catalogo Infor.MO, che e'
    // un artefatto diverso da questa serie: prometteva i dati sbagliati.
    distribution: DOWNLOAD_CSV,
  };
}

/** Dataset della mappa territoriale. */
export function datasetTerritori() {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `Infortuni sul lavoro per regione, ${territorio.anno}`,
    description: `Denunce, casi mortali e indice di incidenza per 1.000 occupati nelle 20 regioni italiane. Anno ${territorio.anno}. Incidenza nazionale ${dec(territorio.indiceNazionale, 2)} per 1.000 occupati; valore più alto in ${territorio.nomeMax}, più basso in ${territorio.nomeMin}.`,
    url: `${SITO}/temi/territori`,
    ...(dataGenerazione("src/data/generated/inail-indice-incidenza.json")
      ? { dateModified: dataGenerazione("src/data/generated/inail-indice-incidenza.json") }
      : {}),
    temporalCoverage: String(territorio.anno),
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    license: LICENZA_DATI,
    creator: AUTORE,
    author: AUTORE_REF,
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
    distribution: DOWNLOAD_CSV,
  };
}

/** Dataset dei comparti ATECO. */
export function datasetComparti() {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `Infortuni sul lavoro per sezione ATECO, ${settoriTema.anno}`,
    description: `Denunce, casi mortali e incidenza per sezione di attività economica ATECO. Anno ${settoriTema.anno}${
      isStimaIncidenza(settoriTema.anno)
        ? ": incidenza stimata, con occupati di settore proiettati dai totali"
        : ""
    }. Incidenza più alta: ${settoriTema.indiceMax.nome}, ${dec(settoriTema.indiceMax.indiceIncidenza)} ogni 1.000 occupati del settore.`,
    url: `${SITO}/temi/comparti`,
    // inail-multidimensionale.json non dichiara generatedAt: meglio nessuna
    // data di una data presa da un altro file. Da colmare nell'ETL.
    ...(dataGenerazione("src/data/generated/inail-multidimensionale.json")
      ? { dateModified: dataGenerazione("src/data/generated/inail-multidimensionale.json") }
      : {}),
    temporalCoverage: String(settoriTema.anno),
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    license: LICENZA_DATI,
    creator: AUTORE,
    author: AUTORE_REF,
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
    distribution: DOWNLOAD_CSV,
  };
}

/**
 * FAQPage per una pagina tema.
 *
 * Le risposte sono brevi e autosufficienti: chi legge solo quella riga deve
 * capire il numero, il periodo e il perimetro. E' la stessa regola delle
 * answer-box dei report, applicata ai dati.
 */
export function faqTema(domande: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: domande.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** FAQ della pagina andamento. */
export function faqAndamento() {
  const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");
  return faqTema([
    {
      question: "Quanti infortuni sul lavoro ci sono stati in Italia nel 2025?",
      answer: `${formatta(andamento.casi)} denunce INAIL nel 2025, ${segno(andamento.casiDelta.percentuale)}${dec(Math.abs(andamento.casiDelta.percentuale))}% rispetto al 2024.`,
    },
    {
      question: "Quanti morti sul lavoro in Italia nel 2025?",
      answer: `${formatta(andamento.mortali)} denunce con esito mortale nel ${andamento.ultimoAnnoSerie}, ${segno(andamento.mortaliDelta.percentuale)}${dec(Math.abs(andamento.mortaliDelta.percentuale))}% sull'anno precedente. Sono ${dec(andamento.mortali / giorniAnno(andamento.ultimoAnnoSerie ?? 2025))} al giorno come media aritmetica, non come frequenza osservata.`,
    },
    {
      question: "Che cos'è il tasso di incidenza e perché serve?",
      answer: `È il numero di infortuni ogni 1.000 occupati. Nel ${territorio.anno} vale ${dec(territorio.indiceNazionale, 2)}. Serve perché i numeri assoluti crescono anche quando cresce l'occupazione: senza denominatore non si distingue più lavoro da più rischio.`,
    },
    {
      question: "Perché il 2022 ha un picco di denunce?",
      answer:
        "Nel 2022 le denunce sono salite a 703.386 (+24,6%). Circa 120.000 erano contagi Covid denunciati come infortunio sul lavoro: al netto dei contagi la crescita scende al +13,2%. Non è un peggioramento della sicurezza.",
    },
    {
      question: "Qual è il minimo storico dei morti sul lavoro nella serie?",
      answer: `${formatta(andamento.mortaliMinimo)} casi nel ${annoMinimo}, all'interno della serie 2014-${andamento.ultimoAnnoSerie}.`,
    },
  ]);
}

/** FAQ della pagina territori. */
export function faqTerritori() {
  return faqTema([
    {
      question: "Qual è la regione italiana con più infortuni sul lavoro?",
      answer: `In valore assoluto le regioni più grandi, Lombardia in testa. In rapporto agli occupati il valore più alto nel ${territorio.anno} è in ${territorio.nomeMax}, ${dec(territorio.regioneMax?.indice ?? 0, 2)} ogni 1.000 occupati; il più basso in ${territorio.nomeMin}.`,
    },
    {
      question: "Perché una classifica regionale va letta con cautela?",
      answer:
        "Tre motivi: la quota di denunce senza settore ATECO attribuito cambia molto da regione a regione; incidenza e letalità ordinano le regioni in modo diverso; le sedi INAIL che protocollano le denunce non coincidono con il luogo di lavoro.",
    },
    {
      question: "Come si calcola l'incidenza per regione?",
      answer: `Denunce dell'anno divise per gli occupati 15-64 della regione (fonte ISTAT/Eurostat, lfst_r_lfe2emp), moltiplicate per 1.000. Il denominatore è dichiarato accanto a ogni valore.`,
    },
  ]);
}

/** FAQ della pagina comparti. */
export function faqComparti() {
  return faqTema([
    {
      question: "Qual è il settore con più infortuni in rapporto agli occupati?",
      answer: `${settoriTema.indiceMax.nome}, con ${dec(settoriTema.indiceMax.indiceIncidenza)} infortuni ogni 1.000 occupati nel ${settoriTema.anno}. Il denominatore è quello del settore, non quello nazionale.${
        isStimaIncidenza(settoriTema.anno)
          ? ` Per il ${settoriTema.anno} è una stima: gli occupati di settore sono proiettati applicando ai valori dell'anno precedente la crescita degli occupati totali.`
          : ""
      }`,
    },
    {
      question: "Quale settore ha più casi mortali?",
      answer: `${settoriTema.mortaliMax.nome}, con ${formatta(settoriTema.mortaliMax.mortali)} casi mortali nel ${settoriTema.anno}.`,
    },
    {
      question: "Quante denunce non hanno un settore attribuito?",
      answer: `${formatta(settoriTema.senzaSettore)} denunce su ${formatta(settoriTema.totale)} nel ${settoriTema.anno}, pari al ${dec(settoriTema.quotaSenzaSettore)}%. La classifica per settore copre il resto, non il totale.`,
    },
  ]);
}

/** FAQ della pagina persone. */
export function faqPersone() {
  return faqTema([
    {
      question: "Chi si infortuna di più sul lavoro in Italia?",
      answer: `Nel ${persone.anno} gli uomini sono il ${dec(persone.quotaMaschi ?? 0)}% delle denunce con genere dichiarato, le donne il ${dec(persone.quotaFemmine ?? 0)}%. La fascia più colpita è quella tra i 45 e i 54 anni.`,
    },
    {
      question: "Quanti infortuni lasciano postumi permanenti?",
      answer: `Nel ${persone.anno} le rendite dirette (menomazione dal 16% in su) sono ${formatta(persone.rendita)} e gli indennizzi in capitale ${formatta(persone.capitale)}. La maggior parte delle denunce si chiude senza postumi.`,
    },
  ]);
}

/** FAQ della pagina Europa. */
export function faqEuropa() {
  return faqTema([
    {
      question: "Qual è il tasso di mortalità per infortuni sul lavoro in Italia rispetto all'Europa?",
      answer: `Secondo il tasso standardizzato Eurostat (ESAW), nel ${benchmarkTema.anno} l'Italia è a ${dec(benchmarkTema.italia ?? 0, 2)} mortali ogni 100.000 occupati, contro una media UE di ${dec(benchmarkTema.mediaUE ?? 0, 2)}. È la ${benchmarkTema.posizione}ª posizione su ${benchmarkTema.totalePaesi} paesi confrontati.`,
    },
    {
      question: "Perché serve il tasso standardizzato e non il numero assoluto?",
      answer:
        "Il tasso standardizzato corregge per la struttura occupazionale dei paesi. Senza, il confronto internazionale misura soprattutto differenze nelle regole di denuncia e nella composizione dell'occupazione, non il rischio reale.",
    },
  ]);
}

// ---------------------------------------------------------------- Navigazione

/**
 * Nomi leggibili dei segmenti di percorso, per BreadcrumbList.
 * Una mappa e non una euristica: "temi" da sola non dice "Temi", e un
 * breadcrumb con "temi" minuscolo e' peggio di nessun breadcrumb.
 */
const NOMI_SEGMENTI: Record<string, string> = {
  temi: "Temi",
  andamento: "Andamento",
  territori: "Territori",
  comparti: "Comparti",
  persone: "Persone",
  gravita: "Gravità",
  europa: "Europa",
  report: "Report",
  analisi: "Analisi delle cause",
  fonti: "Fonti e metodo",
  progetto: "Il progetto",
};

/**
 * BreadcrumbList della pagina.
 *
 * Non ne esisteva nessuna: Google ricostruisce la gerarchia da sola ma la
 * mostra peggio, e un motore di risposta non ha modo di sapere che
 * /temi/territori sta sotto /temi. L'ultima voce e' la pagina stessa, con il
 * suo titolo: e' quella che il breadcrumb mostra in grassetto.
 */
export function briciole(percorso: string, titoloPagina: string) {
  const segmenti = percorso.split("/").filter(Boolean);
  const voci = [{ nome: "Quadro generale", percorso: "/" }];
  let accumulato = "";
  for (const s of segmenti) {
    accumulato += `/${s}`;
    const nome = NOMI_SEGMENTI[s] ?? s;
    voci.push({ nome, percorso: accumulato });
  }
  // L'ultima voce porta il titolo della pagina, non il nome del segmento.
  voci[voci.length - 1] = { nome: titoloPagina, percorso: percorso };
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: voci.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: v.nome,
      item: `${SITO}${v.percorso}`,
    })),
  };
}

/**
 * Article per una pagina report.
 *
 * Le sei pagine /report/* dichiaravano solo FAQPage: per un motore di ricerca
 * erano una raccolta di domande senza un autore, una data e un titolo
 * editoriale. `author` e' un riferimento all'entita' unica, non una seconda
 * Person con lo stesso nome.
 */
export function articoloReport({
  percorso,
  titolo,
  descrizione,
  dataPubblicazione,
  dataModifica,
}: {
  percorso: string;
  titolo: string;
  descrizione: string;
  dataPubblicazione?: string;
  dataModifica?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: titolo,
    description: descrizione,
    url: `${SITO}${percorso}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITO}${percorso}` },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    author: AUTORE_REF,
    creator: AUTORE_REF,
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
    ...(dataPubblicazione ? { datePublished: dataPubblicazione } : {}),
    ...(dataModifica ? { dateModified: dataModifica } : {}),
    image: [`${SITO}/og-image.png`],
  };
}

/** Concatena piu' blocchi JSON-LD in un grafo: un solo <script>, piu' entita'. */
export function grappolo(...blocchi: object[]): object[] {
  return blocchi;
}
