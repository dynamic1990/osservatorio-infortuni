import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-19121.webp";

const CONTENUTO_01: ContenutoScheda = {
  numero: TESTI_STRUMENTI.schede.scheda01.numero,
  titolo: TESTI_STRUMENTI.schede.scheda01.cardTitolo,
  tipo: "Infortunio mortale",
  meseAnno: "Dicembre 2024",
  settore: "Costruzioni · posa di pannelli coibenti in un locale deposito",
  lavoratore: [
    "Un lavoratore",
    "Muratore",
    "Dipendente a tempo indeterminato",
    "Oltre 3 anni di anzianità",
  ],
  storia: [
    "In un locale adibito a deposito si stava isolando il soffitto con pannelli in polistirolo. Per raggiungere il punto di lavoro, a circa cinque metri di altezza, il lavoratore usava come appoggio cisterne cubiche in plastica da circa 1,30 per 1,30 metri, contenenti sapone liquido, inserite in griglie d'acciaio e impilate una sull'altra, al posto di un ponteggio o di un trabattello. È scivolato ed è caduto a terra. Il trauma alla testa è stato fatale.",
  ],
  schema: {
    src: SCHEMA_SRC,
    alt: TESTI_STRUMENTI.schede.scheda01.schemaAlt,
    didascalia: TESTI_STRUMENTI.schede.scheda01.schemaDidascalia,
    zoom: TESTI_STRUMENTI.schede.scheda01.schemaZoom,
  },
  sequenza: [
    { testo: "I pannelli si posano sul soffitto, a circa cinque metri." },
    { testo: "Manca il ponteggio: si impilano cisterne e griglie." },
    { testo: "Il lavoratore sale arrampicandosi sulle griglie." },
    { testo: "Scivola e cade a terra. Il trauma alla testa è fatale.", pericolo: true },
  ],
  fattori: [
    {
      titolo: "Mancava un piano di lavoro per i cinque metri",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Nessun ponteggio o trabattello idoneo per la posa dei pannelli al soffitto. INAIL classifica questo come fattore determinante.",
    },
    {
      titolo: "Cisterne usate come appoggio",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Si accedeva alla quota arrampicandosi sulle griglie d'acciaio delle cisterne, accantonate nell'angolo del deposito e non idonee come base di appoggio.",
    },
  ],
  tecniche: [
    {
      titolo: "Piano di lavoro stabile",
      testo:
        "Prima di ogni lavoro a quella quota si monta un ponteggio o un trabattello stabile, con protezioni verso il vuoto.",
    },
    {
      titolo: "Nessun appoggio di fortuna",
      testo:
        "Cisterne, bidoni, casse e griglie non sono appoggi per il lavoro in quota. Il loro uso come piano di calpestio va vietato e spiegato.",
    },
    {
      titolo: "Superficie continua",
      testo:
        "Il soffitto si raggiunge da un piano di lavoro continuo, montato da chi sa farlo e controllato prima dell'uso.",
    },
  ],
  organizzazione: [
    {
      titolo: "Rischio valutato prima",
      testo:
        "La valutazione del rischio per quel locale deve dire come si arriva a cinque metri, prima di iniziare il lavoro.",
    },
    {
      titolo: "Formazione e addestramento",
      testo:
        "Chi lavora in quota va formato e addestrato all'uso dell'attrezzatura giusta.",
    },
    {
      titolo: "Controllo del preposto",
      testo:
        "Il preposto controlla il punto di lavoro prima del turno. Se il ponteggio manca, il lavoro non parte.",
    },
  ],
  controlliTitolo: "Cinque controlli prima di salire",
  controlliNota: "Da fare sul posto, non a memoria",
  controlli: [
    "Il piano su cui salgo è un ponteggio o un trabattello, o qualcosa di improvvisato?",
    "È stabile, fissato e ha una portata adatta?",
    "Le protezioni verso il vuoto ci sono e sono integre?",
    "Chi lo ha montato e quando è stato controllato l'ultima volta?",
    "Se manca qualcosa, posso fermarmi senza ritorsioni?",
  ],
  domanda: "Perché è sembrato normale arrampicarsi su una cisterna?",
  notaMetodo:
    "Fonte: INAIL, Infor.MO, scheda 19121, dicembre 2024. Dinamica sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo l'evento e non dice quanto questi fatti siano frequenti.",
};

export function Scheda19121() {
  return <SchedaArticolo contenuto={CONTENUTO_01} />;
}
