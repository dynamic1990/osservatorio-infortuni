import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-20614.jpg";

const CONTENUTO_05: ContenutoScheda = {
  numero: TESTI_STRUMENTI.schede.scheda05.numero,
  titolo: TESTI_STRUMENTI.schede.scheda05.cardTitolo,
  tipo: "Infortunio mortale",
  meseAnno: "Aprile 2024",
  settore: "Trasporto merci pericolose · consegna e scarico di fenolo liquido",
  lavoratore: [
    "Un lavoratore",
    "Conducente di autocisterna",
    "Dipendente a tempo indeterminato",
    "Da 1 a 3 anni di anzianità",
  ],
  storia: [
    "Aprile 2024. Un'autocisterna arriva in un sito industriale con circa 25 tonnellate di fenolo liquido da scaricare. Il conducente indossa tuta antiacido, maschera e guanti, sale sulla cisterna e fa il campionamento per l'analisi.",
    "Dopo l'analisi, autista e dipendente dell'azienda ricevente avviano lo scarico. Il tubo tocca il telaio: il conducente aggiunge una prolunga disponibile sul mezzo, in parte in ottone, e apre le valvole. Mentre la pompa scarica, il dipendente vede un gocciolamento dal raccordo, avvisa il conducente in cabina e va a spegnere la pompa.",
    "Il conducente scende, senza più maschera né tuta, e prova a sistemare il raccordo colpendolo con un martello. Il tubo si stacca e il fenolo lo investe. Le estese ustioni chimiche sono fatali.",
  ],
  schema: {
    src: SCHEMA_SRC,
    alt: TESTI_STRUMENTI.schede.scheda05.schemaAlt,
    didascalia: TESTI_STRUMENTI.schede.scheda05.schemaDidascalia,
    zoom: TESTI_STRUMENTI.schede.scheda05.schemaZoom,
  },
  sequenza: [
    {
      testo:
        "L'autocisterna arriva con circa 25 t di fenolo. Il conducente fa il campionamento con tuta antiacido, maschera e guanti.",
    },
    {
      testo:
        "Durante lo scarico il tubo tocca il telaio. Il conducente avvita una prolunga disponibile sul mezzo, in parte in ottone.",
    },
    {
      testo:
        "La pompa parte, il fenolo gocciola dal raccordo. Il dipendente avvisa e va a spegnere la pompa.",
    },
    {
      testo:
        "Il conducente, senza maschera né tuta, colpisce il raccordo con un martello. Il tubo si stacca: ustioni chimiche estese, esito mortale.",
      pericolo: true,
    },
  ],
  fattoriIntro:
    "INAIL indica quattro fattori determinanti e un modulatore peggiorativo. Il modulatore non è la causa: descrive ciò che ha reso più gravi le conseguenze.",
  fattori: [
    {
      titolo: "Tubazione di scarico troppo corta",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Il tubo per lo scarico non raggiungeva correttamente il raccordo e toccava il telaio. INAIL lo indica come fattore determinante di utensili, macchine e impianti (assetto: tubazione troppo corta).",
    },
    {
      titolo: "Prolunga aggiunta con quanto c'era sul mezzo",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Il conducente avvita al raccordo una prolunga disponibile sul mezzo, in parte in ottone. INAIL lo indica come fattore determinante dell'attività dell'infortunato (altro errore di procedura, azione estemporanea).",
    },
    {
      titolo: "Raccordo sistemato con un martello",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Il conducente colpisce il raccordo con un martello per sistemare il collegamento. INAIL lo indica come fattore determinante dell'attività dell'infortunato (uso errato di attrezzatura, azione estemporanea).",
    },
    {
      titolo: "Il fenolo gocciola dal raccordo",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Il fenolo liquido gocciola dalla riduzione del raccordo. INAIL lo indica come fattore determinante legato ai materiali, per le caratteristiche del prodotto.",
    },
    {
      titolo: "DPI rimossi prima di intervenire",
      badge: "Modulatore peggiorativo",
      tono: "modulatore",
      testo:
        "Il conducente non indossa più maschera né tuta antiacido, che erano disponibili. INAIL lo classifica come modulatore peggiorativo (DPI disponibili, mancato uso, azione estemporanea). Non è la causa: ha aggravato le ustioni.",
    },
  ],
  tecniche: [
    {
      titolo: "Tubazioni della lunghezza giusta",
      testo:
        "Prima dello scarico si verifica che il tubo raggiunga il raccordo senza forzature e senza toccare il telaio. Se serve una prolunga, si usa quella idonea al prodotto e prevista per lo scarico.",
    },
    {
      titolo: "Nessun intervento con la pompa in funzione",
      testo:
        "Se lo scarico perde, si ferma la pompa e si toglie pressione prima di toccare il raccordo. Non si colpiscono giunti o raccordi con un martello.",
    },
    {
      titolo: "DPI mantenuti fino alla fine",
      testo:
        "Tuta antiacido, maschera e guanti si tengono fino a quando lo scarico è chiuso e l'area è in sicurezza. Se il prodotto è ancora nella tubazione, non si tolgono.",
    },
    {
      titolo: "Raccordi e valvole controllati prima",
      testo:
        "Prima di aprire le valvole si controlla che raccordo, guarnizioni e valvole siano integri e compatibili con il fenolo. Un accoppiamento che non tiene ferma lo scarico.",
    },
  ],
  organizzazione: [
    {
      titolo: "Procedura di scarico condivisa",
      testo:
        "Autista e azienda ricevente stabiliscono prima chi controlla raccordi, valvole e pompa, e chi può fermare lo scarico.",
    },
    {
      titolo: "Fermarsi prima di improvvisare",
      testo:
        "Un tubo troppo corto o un gocciolamento fermano lo scarico. Non si aggiustano con pezzi di fortuna né con colpi di martello: si cambia raccordo o si chiama chi gestisce l'impianto.",
    },
    {
      titolo: "DPI verificati per tutto lo scarico",
      testo:
        "La tuta antiacido, la maschera e i guanti si usano per tutto lo scarico. Il preposto verifica che nessuno li tolga mentre il prodotto è ancora nella tubazione.",
    },
    {
      titolo: "Formazione sul rischio chimico",
      testo:
        "Chi scarica fenolo conosce la pericolosità corrosiva, i segnali di perdita e la regola di fermare la pompa prima di aprire o toccare il raccordo.",
    },
  ],
  controlliTitolo: "Cinque controlli prima di scaricare",
  controlliNota: "Da fare sul posto, non a memoria",
  controlli: [
    "Il tubo raggiunge il raccordo senza forzature e senza toccare il telaio?",
    "La prolunga è idonea al prodotto e prevista per quello scarico?",
    "Tuta antiacido, maschera e guanti sono indossati e restano fino alla fine?",
    "In caso di gocciolamento, la pompa viene fermata prima di toccare il raccordo?",
    "Chi autorizza lo scarico ha verificato raccordi, valvole e DPI?",
  ],
  domanda: "Perché un gocciolamento si è provato a risolverlo con un martello, senza maschera né tuta?",
  notaMetodo:
    "Fonte: INAIL, Infor.MO, scheda 20614, aprile 2024. Dinamica sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo l'evento e non dice quanto questi fatti siano frequenti. Fattori e qualificazione sono riportati come dati da INAIL: quattro fattori determinanti e un modulatore peggiorativo. Il catalogo non valorizza la mansione; in scheda il lavoratore è indicato come conducente dell'autocisterna, come si ricava dalla dinamica.",
};

export function Scheda20614() {
  return <SchedaArticolo contenuto={CONTENUTO_05} />;
}
