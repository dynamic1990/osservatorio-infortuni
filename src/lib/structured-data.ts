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
import serieDecennale from "@/data/generated/inail-serie-decennale.json";

// L'anno del minimo si ricava dalla serie, non si scrive: se un ETL porta il
// record più basso su un altro anno, la risposta resta vera.
const annoMinimo = (
  serieDecennale as unknown as { serie: { anno: number; mortali: number }[] }
).serie.reduce((a, b) => (b.mortali < a.mortali ? b : a)).anno;

const SITO = "https://www.osservatorioinfortuni.it";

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
    name: "Infortuni sul lavoro in Italia, serie INAIL 2014-2025",
    description:
      `Denunce di infortunio sul lavoro e casi mortali per anno, con tasso di incidenza calcolato sugli occupati ISTAT/Eurostat 15-64. Ultimo anno consolidato: ${ANNO_CORRENTE}, ${formatta(andamento.casi)} denunce e ${formatta(andamento.mortali)} casi mortali.`,
    url: `${SITO}/temi/andamento`,
    identifier: "osservatorio-infortuni/serie-annuale",
    keywords: [
      "infortuni sul lavoro",
      "INAIL",
      "casi mortali",
      "tasso di incidenza",
      "occupati",
      "serie storica",
      "Italia",
    ],
    temporalCoverage: "2014/2025",
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    creator: {
      "@type": "Person",
      name: "Damiano Salvati",
      jobTitle: "Ingegnere della sicurezza",
      url: `${SITO}/progetto`,
    },
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
    variableMeasured: [
      { "@type": "PropertyValue", name: "Denunce di infortunio", unitText: "casi" },
      { "@type": "PropertyValue", name: "Casi mortali", unitText: "casi" },
      { "@type": "PropertyValue", name: "Incidenza", unitText: "casi per 1.000 occupati" },
    ],
    distribution: [
      {
        // Il file che esiste davvero, e col nome che ha: e' il catalogo dei
        // casi Infor.MO, non la serie annuale. Un contentUrl che punta a un
        // artefatto diverso da quello dichiarato e' peggio di nessun link.
        "@type": "DataDownload",
        name: "Catalogo dei casi Infor.MO (JSON)",
        contentUrl: `${SITO}/data/informo-catalogo.json`,
        encodingFormat: "application/json",
      },
    ],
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
    temporalCoverage: String(territorio.anno),
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    creator: { "@type": "Person", name: "Damiano Salvati" },
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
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
    temporalCoverage: String(settoriTema.anno),
    spatialCoverage: { "@type": "Place", name: "Italia" },
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: "Osservatorio Infortuni", url: SITO },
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
        "Nel 2022 le denunce sono salite a 703.535 (+24,6%). Circa 120.000 erano contagi Covid denunciati come infortunio sul lavoro: al netto dei contagi la crescita scende al +13,2%. Non è un peggioramento della sicurezza.",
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
