import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-19449.webp";

const CONTENUTO_03: ContenutoScheda = {
  numero: TESTI_STRUMENTI.schede.scheda03.numero,
  titolo: TESTI_STRUMENTI.schede.scheda03.cardTitolo,
  tipo: "Infortunio mortale",
  meseAnno: "Maggio 2024",
  settore: "Lavorazione del legno · pulizia di un macchinario automatico a fine turno in uno stabilimento",
  lavoratore: [
      "Un lavoratore",
      "Addetto alla pulizia di un macchinario automatico",
      "Dipendente a tempo determinato",
      "Oltre 3 anni di anzianità",
    ],
  storia: [
      "Maggio 2024, in un'azienda che lavora il legno. A fine turno, un addetto alla pulizia stava pulendo un macchinario automatico, composto da una rulliera e da stazioni di lavorazione posizionate su un carro mobile su binari. La macchina era protetta perimetralmente da griglie metalliche con porte dotate di interblocchi.",
      "Mentre la macchina lavorava in modalità automatica, l'operatore entrava nella zona segregata attraverso un varco ricavato nella recinzione. Mentre si apprestava a pulire le parti del macchinario con una pistola ad aria compressa, il carro mobile su binari lo ha schiacciato contro la colonna portante della macchina. L'esito è mortale.",
      "Per INAIL i fattori determinanti sono due e di pari peso: la segregazione inadeguata della macchina e l'installazione dell'impianto con la mancanza di vigilanza sull'operato dei lavoratori.",
    ],
  schema: {
    src: SCHEMA_SRC,
    alt: TESTI_STRUMENTI.schede.scheda03.schemaAlt,
    didascalia: TESTI_STRUMENTI.schede.scheda03.schemaDidascalia,
    zoom: TESTI_STRUMENTI.schede.scheda03.schemaZoom,
  },
  sequenza: [
    { testo: "A fine turno l'addetto si appresta a pulire il macchinario automatico con una pistola ad aria compressa." },
    { testo: "La macchina lavora in modalità automatica; l'operatore entra nella zona segregata attraverso un varco ricavato nella recinzione." },
    { testo: "Il carro mobile su binari lo schiaccia contro la colonna portante della macchina: l'esito è mortale.", pericolo: true },
    { testo: "INAIL indica due fattori determinanti di pari peso: segregazione inadeguata della macchina e installazione dell'impianto con mancata vigilanza sull'operato dei lavoratori." },
  ],
  fattoriIntro: "INAIL indica due fattori determinanti, senza modulatori. Vanno letti insieme: la macchina e l'organizzazione pesano allo stesso modo.",
  fattori: [
      {
        titolo: "Segregazione inadeguata: si poteva entrare nella zona di pericolo",
        tono: "determinante",
        testo: "Le griglie metalliche con porte e interblocchi c'erano, ma un varco ricavato nella recinzione permetteva di entrare nella zona di pericolo mentre la macchina lavorava in modalità automatica. INAIL classifica questo come fattore determinante legato a utensili, macchine e impianti (problema: assetto, inadeguatezza di protezioni, mobili). La recinzione c'era: era il varco a vanificarla.",
        badge: "Determinante",
      },
      {
        titolo: "Installazione dell'impianto e vigilanza: un unico fattore determinante",
        tono: "determinante",
        testo: "INAIL lo attribuisce ad attività di terzi e mette insieme l'installazione non idonea dell'impianto e la mancanza di vigilanza sull'operato dei lavoratori. Il record non nomina nessuno. La classificazione «uso errato di attrezzatura, pratica abituale» indica una condotta corrente e tollerata, non un errore isolato. Questo fattore ha lo stesso peso del precedente: parla di impianto e organizzazione, non di colpa personale.",
      },
    ],
  tecniche: [
      {
        titolo: "Segregazione fisica idonea",
        testo: "La zona di pericolo resta chiusa da protezioni adatte in tutte le parti della macchina; nessun varco aperto nella recinzione permette di entrarci.",
      },
      {
        titolo: "Porte, interblocchi e parti mobili",
        testo: "Le porte delle griglie metalliche restano chiuse e gli interblocchi impediscono l'avvio o il mantenimento del movimento pericoloso quando si apre un accesso. Il carro mobile su binari e le stazioni di lavorazione sono protetti dalla zona accessibile.",
      },
      {
        titolo: "Pulizia a macchina ferma",
        testo: "La pulizia con la pistola ad aria compressa si fa con la macchina in sicurezza, non in modalità automatica.",
      },
      {
        titolo: "Verifica delle protezioni",
        testo: "Prima del lavoro si controlla che griglie, porte, interblocchi e chiusura dei varchi siano integri e funzionanti.",
      },
    ],
  organizzazione: [
      {
        titolo: "Installazione dell'impianto verificata",
        testo: "L'impianto automatico si installa e si controlla nella configurazione completa: protezioni perimetrali, porte, interblocchi, carro mobile e tenuta dei varchi.",
      },
      {
        titolo: "Vigilanza sull'operato",
        testo: "Chi organizza il lavoro controlla che la pulizia avvenga a macchina ferma e senza accessi aperti nella zona segregata.",
      },
      {
        titolo: "Istruzione di pulizia chiara",
        testo: "La pulizia di fine turno ha un'indicazione semplice: macchina in sicurezza, protezioni integre, pistola usata solo dalla zona consentita.",
      },
      {
        titolo: "Formazione e supervisione",
        testo: "La formazione mostra il rischio del carro mobile e il senso del varco; la supervisione verifica che la pratica abituale non diventi una scorciatoia tollerata.",
      },
    ],
  controlliTitolo: "Cinque controlli prima di lavorare",
  controlliNota: "Da fare sul posto, non a memoria",
  controlli: [
      "La macchina è ferma e in sicurezza prima di iniziare la pulizia?",
      "La recinzione è integra e senza varchi aperti verso la zona di pericolo?",
      "Le porte delle griglie sono chiuse e gli interblocchi funzionano?",
      "Il carro mobile e le stazioni di lavorazione sono protetti e non possono muoversi nella zona accessibile?",
      "Chi supervisiona ha verificato installazione, protezioni e modalità di pulizia prima di dare il via?",
    ],
  domanda: "Se la macchina era protetta da griglie e interblocchi, perché entrare dal varco mentre lavorava sembrava normale?",
  notaMetodo: "Fonte: INAIL, Infor.MO, scheda 19449, maggio 2024. Dinamica sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo l'evento e non dice quanto questi fatti siano frequenti. Fattori e qualificazione sono riportati come dati da INAIL: due fattori determinanti, nessun modulatore. Il catalogo classifica la mansione come «Altre mansioni»; in scheda il lavoratore è indicato come addetto alla pulizia di un macchinario automatico, come si ricava dalla dinamica.",
};

export function Scheda19449() {
  return <SchedaArticolo contenuto={CONTENUTO_03} />;
}
