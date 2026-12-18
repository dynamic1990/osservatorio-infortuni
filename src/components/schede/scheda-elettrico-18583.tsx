import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { SchedaArticolo, type ContenutoScheda } from "./scheda-articolo";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-18583.webp";

function VizElettrico() {
  return (
    <div className="viz-elettrico">
      <svg
        viewBox="0 0 440 124"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Schema del punto di lavoro: linea a 220 Vac danneggiata dagli scavi, elettrovalvole a 26 V, sezionamento incompleto, verifica mancata, differenziale assente"
      >
        <rect x="10" y="66" width="420" height="46" fill="#edf4f6" />
        <line x1="10" y1="66" x2="430" y2="66" stroke="#0b2026" strokeWidth="1.5" />

        <g fill="none" stroke="#d61600" strokeWidth="1.4" strokeDasharray="4 3">
          <rect x="350" y="18" width="52" height="38" rx="2" />
          <rect x="367" y="34" width="18" height="15" rx="2" />
          <path d="M371 34 v-5 a5 5 0 0 1 10 0 v5" />
          <circle cx="320" cy="31" r="11" />
          <line x1="312" y1="39" x2="328" y2="23" />
        </g>

        <g stroke="#0b2026" strokeWidth="2.6" strokeLinecap="round">
          <line x1="16" y1="84" x2="148" y2="84" />
          <line x1="166" y1="84" x2="198" y2="84" />
        </g>
        <g stroke="#d61600" strokeWidth="1.2">
          <line x1="148" y1="78" x2="156" y2="90" />
          <line x1="156" y1="78" x2="164" y2="90" />
        </g>
        <line x1="16" y1="96" x2="194" y2="96" stroke="#1b5162" strokeWidth="1.5" />
        <line x1="194" y1="96" x2="226" y2="90" stroke="#1b5162" strokeWidth="1.5" />

        <rect x="22" y="72" width="46" height="13" rx="2" fill="#0b2026" />
        <text x="45" y="81" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="7.4" fontWeight="700" fill="#ffffff">
          220 Vac
        </text>
        <rect x="74" y="100" width="30" height="12" rx="2" fill="#1b5162" />
        <text x="89" y="108.4" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="7.4" fontWeight="700" fill="#ffffff">
          26 V
        </text>

        <rect x="186" y="58" width="68" height="48" fill="#ffffff" stroke="#0b2026" strokeWidth="1.2" />
        <path d="M196 84 l10 6 l10 -6 M220 80 l10 6 l10 -6" stroke="#1b5162" strokeWidth="1.1" fill="none" />
        <rect x="188" y="66" width="70" height="2" fill="#d9ebf0" opacity="0.7" />

        <g>
          <path d="M246 68 L242 48 L256 48 L254 68 Z" fill="#1b5162" />
          <circle cx="249" cy="42" r="6" fill="#1b5162" />
          <path d="M243 39 a6 6 0 0 1 12 0 z" fill="#f2c230" />
          <path d="M243 52 L226 64 L229 68 L246 58 Z" fill="#1b5162" />
        </g>
        <circle cx="226" cy="88" r="2.2" fill="#d61600" />
      </svg>

      <div className="viz-elettrico-voci">
        <div className="viz-voce">
          <span className="viz-chip">220 Vac</span>
          <span>linea danneggiata dagli scavi</span>
        </div>
        <div className="viz-voce">
          <span className="viz-chip teal">26 V</span>
          <span>elettrovalvole, bassissima tensione, non pericolose</span>
        </div>
        <div className="viz-voce">
          <span className="viz-chip danger">Sezionamento incompleto</span>
          <span>non tutte le sorgenti disattivate</span>
        </div>
        <div className="viz-voce">
          <span className="viz-chip danger">Verifica mancata</span>
          <span>linea non accertata fuori tensione</span>
        </div>
        <div className="viz-voce">
          <span className="viz-chip modulatore">Differenziale assente</span>
          <span>modulatore migliorativo, non causa</span>
        </div>
      </div>
    </div>
  );
}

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
  viz: <VizElettrico />,
  vizCaption:
    "Schema semplificato, non in scala · nessun riferimento all'impresa o al luogo",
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
