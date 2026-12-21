import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-20350.jpg";

const CONTENUTO_04: ContenutoScheda = {
  numero: TESTI_STRUMENTI.schede.scheda04.numero,
  titolo: TESTI_STRUMENTI.schede.scheda04.cardTitolo,
  tipo: "Infortunio mortale",
  meseAnno: "Febbraio 2024",
  settore: "Cantiere in area agricola · scavo a trincea e posa di tubazioni",
  lavoratore: [
    "Un lavoratore",
    "Operaio agricolo specializzato",
    "Dipendente a tempo determinato",
    "Da 6 a 12 mesi di anzianità",
  ],
  storia: [
    "Febbraio 2024, in un cantiere in area agricola. Un operaio agricolo specializzato lavora sul fondo di uno scavo a trincea profondo 3,30 metri e imbraca un tubo.",
    "Nei pressi del ciglio è stato depositato il materiale derivante dallo scavo. La conduttura dell'acqua presente nell'area esplode, probabilmente perché lesionata durante le operazioni di scavo: il terreno circostante cede e l'operaio rimane seppellito. L'esito è mortale.",
    "Per INAIL i fattori determinanti sono tre: lo scavo a trincea non armato, il materiale accumulato vicino al ciglio e l'esplosione della conduttura dell'acqua.",
  ],
  schema: {
    src: SCHEMA_SRC,
    alt: TESTI_STRUMENTI.schede.scheda04.schemaAlt,
    didascalia: TESTI_STRUMENTI.schede.scheda04.schemaDidascalia,
    zoom: TESTI_STRUMENTI.schede.scheda04.schemaZoom,
  },
  sequenza: [
    {
      testo:
        "Sul fondo di uno scavo a trincea profondo 3,30 metri, l'operaio imbraca un tubo.",
    },
    {
      testo:
        "Vicino al ciglio è accatastato il materiale di scavo. La conduttura dell'acqua, probabilmente lesionata durante i lavori, esplode.",
    },
    {
      testo:
        "Il terreno circostante cede: le pareti non armate crollano e l'operaio resta seppellito.",
      pericolo: true,
    },
    {
      testo:
        "INAIL indica tre fattori determinanti: trincea non armata, materiale vicino al ciglio, esplosione della conduttura dell'acqua.",
    },
  ],
  fattoriIntro:
    "INAIL indica tre fattori determinanti, senza modulatori. Sono tutti fattori ambientali e vanno letti insieme: trincea, ciglio e conduttura concorrono allo stesso evento.",
  fattori: [
    {
      titolo: "Trincea a sezione aperta senza armature",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Lo scavo a trincea non era stato armato per prevenire il crollo delle pareti. INAIL lo classifica come fattore determinante ambientale (problema: assenza di barriere, protezioni, parapetti, armature). A 3,30 metri di profondità le pareti erano libere di cedere.",
    },
    {
      titolo: "Materiale di scavo accatastato vicino al ciglio",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Nei pressi del ciglio era stato depositato il materiale derivante dallo scavo. INAIL lo indica come fattore determinante ambientale, tra gli elementi ingombranti e pericolosi. Il ciglio dello scavo deve restare libero e stabile.",
    },
    {
      titolo: "La conduttura dell'acqua esplode durante i lavori",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "La conduttura dell'acqua presente nell'area dello scavo esplode, probabilmente perché lesionata durante le operazioni di scavo. INAIL lo indica come fattore determinante ambientale (problema: presenza di liquidi). Il terreno circostante cede e l'operaio resta seppellito.",
    },
  ],
  tecniche: [
    {
      titolo: "Armature per tutta la profondità",
      testo:
        "Prima di scendere, le pareti dello scavo a trincea si sostengono con armature idonee, montate per tutta la profondità. A 3,30 metri non si lavora con pareti libere.",
    },
    {
      titolo: "Ciglio libero dal materiale di scavo",
      testo:
        "Il materiale scavato si deposita lontano dal ciglio, in un'area stabile. Il bordo della trincea resta sgombero e senza carichi aggiuntivi.",
    },
    {
      titolo: "Sottoservizi individuati prima di scavare",
      testo:
        "Prima di aprire lo scavo si individua la conduttura dell'acqua e ogni altro sottoservizio con mappe e sondaggi. Se è nell'area, si mette in sicurezza e si evita di danneggiarla.",
    },
    {
      titolo: "Accesso solo dopo il controllo",
      testo:
        "Si scende solo dopo aver verificato armature, stabilità delle pareti e assenza di perdite o infiltrazioni. Durante il lavoro si controlla che il terreno non dia segni di cedimento.",
    },
  ],
  organizzazione: [
    {
      titolo: "Rischio di scavo valutato prima",
      testo:
        "Prima di iniziare si valutano profondità, tipo di terreno, sottoservizi e ciglio. Il lavoro parte solo con armature e area sistemata.",
    },
    {
      titolo: "Verifica del preposto prima di scendere",
      testo:
        "Chi organizza il lavoro controlla che la trincea sia armata, il materiale lontano dal ciglio e le condutture individuate. Se manca qualcosa, non si scende.",
    },
    {
      titolo: "Coordinamento sui sottoservizi",
      testo:
        "Chi gestisce la rete dell'acqua e chi esegue lo scavo si coordinano prima dei lavori. La conduttura nell'area va individuata e protetta.",
    },
    {
      titolo: "Formazione e addestramento",
      testo:
        "Chi lavora negli scavi sa perché una parete non armata non è un appoggio sicuro e sa riconoscere i segnali di cedimento. Il preposto ferma il lavoro quando le condizioni cambiano.",
    },
  ],
  controlliTitolo: "Cinque controlli prima di scendere",
  controlliNota: "Da fare sul posto, non a memoria",
  controlli: [
    "Le pareti della trincea sono armate per tutta la profondità?",
    "Il materiale di scavo è lontano dal ciglio e il bordo è libero?",
    "Le condutture dell'acqua e gli altri sottoservizi sono stati individuati prima di scavare?",
    "Ci sono segni di cedimento, infiltrazioni o perdite lungo le pareti?",
    "Chi controlla ha verificato armature e ciglio prima di autorizzare la discesa?",
  ],
  domanda: "Perché a 3,30 metri di profondità si è scesi in una trincea senza armature?",
  notaMetodo:
    "Fonte: INAIL, Infor.MO, scheda 20350, febbraio 2024. Dinamica sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo l'evento e non dice quanto questi fatti siano frequenti. Fattori e qualificazione sono riportati come dati da INAIL: tre fattori determinanti, nessun modulatore. Il catalogo classifica la mansione come «Agricoltori e operai agricoli specializzati»; in scheda il lavoratore è indicato come operaio agricolo specializzato.",
};

export function Scheda20350() {
  return <SchedaArticolo contenuto={CONTENUTO_04} />;
}
