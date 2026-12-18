import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-18583.webp";

const CONTENUTO_02: ContenutoScheda = {
  numero: TESTI_STRUMENTI.schede.scheda02.numero,
  titolo: TESTI_STRUMENTI.schede.scheda02.cardTitolo,
  tipo: "Infortunio mortale",
  meseAnno: "Luglio 2024",
  settore:
    "Installazione di impianti · ripristino di un impianto di irrigazione in un giardino privato",
  lavoratore: [
    "Un lavoratore",
    "Artigiano installatore di impianti elettrici",
    "Dipendente a tempo indeterminato",
    "Da 1 a 3 anni di anzianità",
  ],
  storia: [
    "Tempo prima, in un giardino privato, alcuni scavi avevano danneggiato due linee elettriche: una dell'impianto di irrigazione a bassissima tensione e una a 220 volt. I lavori erano stati interrotti in attesa del ripristino. Il proprietario aveva incaricato una ditta qualificata.",
    "Nel primo pomeriggio l'operaio, artigiano installatore di impianti elettrici, lavorava nel piccolo scavo che aveva messo in luce un nodo dell'impianto di irrigazione. Aveva già collegato i cavi delle elettrovalvole, a 26 volt e non pericolosi, e si apprestava a ripristinare i cavi restanti. Li riteneva fuori tensione per le rassicurazioni ricevute dal collega preposto sulla disattivazione delle reti elettriche esterne. Mentre spelava uno dei cavi è stato colpito da una scarica elettrica non automaticamente interrotta. L'elettrocuzione è stata fatale.",
  ],
  schema: {
    src: SCHEMA_SRC,
    alt: TESTI_STRUMENTI.schede.scheda02.schemaAlt,
    didascalia: TESTI_STRUMENTI.schede.scheda02.schemaDidascalia,
    zoom: TESTI_STRUMENTI.schede.scheda02.schemaZoom,
  },
  sequenza: [
    {
      testo:
        "Tempo prima, gli scavi danneggiano due linee: una a bassissima tensione, una a 220 volt.",
    },
    {
      testo: "Nel piccolo scavo l'operaio collega i cavi delle elettrovalvole a 26 volt.",
    },
    {
      testo:
        "Ritiene fuori tensione i cavi restanti, dopo le rassicurazioni del preposto.",
    },
    {
      testo:
        "Spelando un cavo resta colpito dalla scarica: la linea su cui lavorava non era protetta da un differenziale (modulatore migliorativo, non causa).",
      pericolo: true,
    },
  ],
  fattori: [
    {
      titolo: "Il preposto non aveva disattivato tutte le sorgenti",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Non tutti i dispositivi di sezionamento delle linee elettriche presenti erano stati disattivati. INAIL classifica questo come fattore determinante. Il preposto era qualificato per operare su impianti elettrici.",
    },
    {
      titolo: "Nessuna verifica che la linea fosse fuori tensione",
      badge: "Determinante",
      tono: "determinante",
      testo:
        "Non era stato accertato che la linea su cui si dovevano fare i collegamenti fosse fuori tensione. INAIL lo indica come secondo fattore determinante.",
    },
    {
      titolo: "Impianto non sicuro, senza differenziale",
      badge: "Modulatore migliorativo, non causa",
      tono: "modulatore",
      testo:
        "Sulla linea coinvolta mancava un dispositivo differenziale. INAIL lo classifica come modulatore migliorativo.",
    },
  ],
  tecniche: [
    {
      titolo: "Tutte le sorgenti sezionate",
      testo:
        "Prima di lavorare si disattivano tutti i dispositivi di sezionamento delle linee presenti, non solo quello che si ritiene coinvolto.",
    },
    {
      titolo: "Sezionatore bloccato",
      testo:
        "Dopo il sezionamento il dispositivo si chiude a chiave o si blocca, così nessuno lo riattiva mentre l'operaio è nello scavo.",
    },
    {
      titolo: "Assenza di tensione verificata",
      testo:
        "Non basta che qualcuno dica che la rete è staccata: l'assenza di tensione sulla linea va verificata sul punto di lavoro con uno strumento idoneo.",
    },
    {
      titolo: "Protezione differenziale",
      testo:
        "Un differenziale idoneo non sostituisce il sezionamento, ma interrompe la scarica in caso di guasto. Sulla linea coinvolta mancava.",
    },
  ],
  organizzazione: [
    {
      titolo: "Istruzione di lavoro chiara",
      testo:
        "Chi organizza il lavoro stabilisce quali sorgenti vanno sezionate e chi lo fa, prima di far scendere l'operaio nello scavo.",
    },
    {
      titolo: "Preposto qualificato, controllo effettivo",
      testo:
        "Il preposto è qualificato per operare su impianti elettrici: deve accertarsi che tutti i sezionamenti siano stati fatti e che la linea sia fuori tensione.",
    },
    {
      titolo: "Nessuna rassicurazione a voce",
      testo:
        "La messa in sicurezza vale quando è verificata sul posto. Il via ai lavori arriva dopo quel controllo.",
    },
  ],
  controlliTitolo: "Cinque controlli prima di lavorare",
  controlliNota: "Da fare sul posto, non a memoria",
  controlli: [
    "Tutte le sorgenti sono sezionate, o solo quella che qualcuno mi ha detto?",
    "I sezionatori sono bloccati e nessuno può richiuderli mentre lavoro?",
    "Ho verificato l'assenza di tensione con uno strumento idoneo?",
    "La linea ha un differenziale idoneo e in funzione?",
    "Il preposto qualificato ha controllato che la linea sia fuori tensione?",
  ],
  domanda: "Perché è sembrato normale toccare un cavo sulla parola di un collega?",
  notaMetodo:
    "Fonte: INAIL, Infor.MO, scheda 18583, luglio 2024. Dinamica sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo l'evento e non dice quanto questi fatti siano frequenti. Fattori e modulatore sono riportati con la qualificazione data da INAIL.",
};

export function Scheda18583() {
  return <SchedaArticolo contenuto={CONTENUTO_02} />;
}
