// Le tre domande che arrivano più spesso, con la risposta già scritta.
//
// Erano in home, in fondo: le ha chieste il CCO spostate in cima a /report,
// dove il lettore che vuole approfondire arriva. Non sono testi fissi: i
// numeri vengono dagli stessi dataset che alimentano il resto del sito, così
// quando l'ETL aggiorna i dati la risposta cambia con loro e non resta a
// raccontare un anno fa. Se un dataset manca, la frase che lo usa sparisce
// invece di dire zero.

import serieDecennale from "@/data/generated/inail-serie-decennale.json";
import malattieEsiti from "@/data/generated/malattie-esiti.json";

export interface DomandaFrequente {
  href: string;
  domanda: string;
  risposta: string;
}

const serie = (serieDecennale as unknown as {
  serie: { anno: number; totale: number; itinere?: number; mortali: number }[];
}).serie;

const ultimo = serie[serie.length - 1];
const precedente = serie.find((s) => s.anno === ultimo.anno - 1);

function milleStr(n: number): string {
  // Separatore esplicito: dipendere dal locale del runtime vorrebbe dire
  // "1089" su un server configurato in inglese.
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function variazioneMortali(): string {
  if (!precedente || precedente.mortali <= 0) return "";
  const variazione = Math.round(((ultimo.mortali - precedente.mortali) / precedente.mortali) * 1000) / 10;
  if (variazione === 0) return `, stabile sul ${precedente.anno}`;
  const numero = String(Math.abs(variazione)).replace(".", ",");
  return variazione > 0 ? `, in aumento del ${numero}% sul ${precedente.anno}` : `, in calo del ${numero}% sul ${precedente.anno}`;
}

export function domandeFrequenti(): DomandaFrequente[] {
  const denunceInItinere = ultimo.itinere;
  const quota =
    denunceInItinere && ultimo.totale ? Math.round((denunceInItinere / ultimo.totale) * 1000) / 10 : null;
  const denunceMalattie = (malattieEsiti as unknown as { "2025"?: { denunce?: number } })["2025"]?.denunce;

  return [
    {
      href: "/report/lavori-piu-pericolosi-in-italia",
      domanda: "Quanti sono e dove accadono i morti sul lavoro?",
      risposta: `${milleStr(ultimo.mortali)} casi nel ${ultimo.anno}${variazioneMortali()}. Nei casi analizzati da Infor.MO costruzioni e agricoltura sono i comparti con più vittime e la caduta dall'alto la prima causa.`,
    },
    {
      href: "/report/infortunio-in-itinere",
      domanda: "L'infortunio in itinere è riconosciuto?",
      risposta: `Sì, se avviene nel tragitto tra casa e lavoro con i requisiti dell'art. 12 del D.Lgs. 38/2000.${
        denunceInItinere
          ? ` Sono ${milleStr(denunceInItinere)} denunce nel ${ultimo.anno}${
              quota !== null ? `, il ${String(quota).replace(".", ",")}% del totale` : ""
            }.`
          : ""
      }`,
    },
    {
      href: "/report/malattie-professionali-piu-denunciate",
      domanda: "Le malattie professionali stanno crescendo?",
      risposta: `${
        denunceMalattie ? `${milleStr(denunceMalattie)} denunce nel 2025, il valore più alto da 26 anni. ` : ""
      }Crescono le patologie del rachide e della spalla, calano le ipoacusie.`,
    },
  ];
}
