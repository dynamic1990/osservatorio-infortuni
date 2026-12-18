import Image from "next/image";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

const SCHEMA_SRC = "/raccontare-per-non-ripetere/schema-dinamica-19121.webp";

// Scheda 01 approvata (Infor.MO 19121). Testo, dati e nota di metodo sono
// quelli del prototipo verificato: qui cambia solo il contenitore HTML/TSX.
export function Scheda19121() {
  return (
    <article className="scheda-foglio" aria-labelledby="scheda-01-titolo">
      <div className="scheda-foglio-pagina scheda-foglio-pagina-1">
        <div className="topbar">
        <Image
          className="logo"
          src="/raccontare-per-non-ripetere/logo-osservatorio-infortuni.png"
          alt="Osservatorio Infortuni"
          width={4043}
          height={855}
          unoptimized
        />
        <div className="top-meta">
          <div className="eyebrow">
            <span className="dot" />
            Raccontare per non ripetere · Infortuni mortali
          </div>
          <div className="top-right">
            <strong>Scheda {TESTI_STRUMENTI.schede.scheda01.numero}</strong>
          </div>
        </div>
      </div>

      <h1 id="scheda-01-titolo">
        {TESTI_STRUMENTI.schede.scheda01.cardTitolo}
      </h1>
      <div className="subtitle">
        <span className="tag accent">Infortunio mortale</span>
        <span className="tag">Dicembre 2024</span>
        <span>Costruzioni · posa di pannelli coibenti in un locale deposito</span>
      </div>
      <div className="worker">
        <span>Un lavoratore</span>
        <span>Muratore</span>
        <span>Dipendente a tempo indeterminato</span>
        <span>Oltre 3 anni di anzianità</span>
      </div>

        <div className="story">
          <div>
            <div className="label">Cosa è successo</div>
            <p>
              In un locale adibito a deposito si stava isolando il soffitto con pannelli in
              polistirolo. Per raggiungere il punto di lavoro, a circa cinque metri di altezza, il
              lavoratore usava come appoggio cisterne cubiche in plastica da circa 1,30 per 1,30
              metri, contenenti sapone liquido, inserite in griglie d&apos;acciaio e impilate una
              sull&apos;altra, al posto di un ponteggio o di un trabattello. È scivolato ed è caduto
              a terra. Il trauma alla testa è stato fatale.
            </p>
          </div>
        </div>

        <figure className="scheda-schema">
          <Image
            src={SCHEMA_SRC}
            alt={TESTI_STRUMENTI.schede.scheda01.schemaAlt}
            width={1536}
            height={1024}
            unoptimized
            className="scheda-schema-img"
          />
          <figcaption>
            <span>{TESTI_STRUMENTI.schede.scheda01.schemaDidascalia}</span>
            <a
              className="scheda-schema-zoom"
              href={SCHEMA_SRC}
              target="_blank"
              rel="noopener noreferrer"
            >
              {TESTI_STRUMENTI.schede.scheda01.schemaZoom}
            </a>
          </figcaption>
        </figure>
      </div>

      <div className="scheda-foglio-pagina scheda-foglio-pagina-2">
        <div className="sequence">
          <div className="label">La sequenza</div>
          <div className="steps">
            <div className="step">
              <div className="num">1</div>
              <p>I pannelli si posano sul soffitto, a circa cinque metri.</p>
            </div>
            <div className="step">
              <div className="num">2</div>
              <p>Manca il ponteggio: si impilano cisterne e griglie.</p>
            </div>
            <div className="step">
              <div className="num">3</div>
              <p>Il lavoratore sale arrampicandosi sulle griglie.</p>
            </div>
            <div className="step danger">
              <div className="num">4</div>
              <p>Scivola e cade a terra. Il trauma alla testa è fatale.</p>
            </div>
          </div>
        </div>

        <div className="middle">
        <div className="viz">
          <div className="label">Il punto di lavoro</div>
          <svg
            viewBox="0 0 440 198"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Schema del deposito: soffitto a cinque metri, cisterne impilate usate come appoggio, ponteggio assente"
          >
            <rect x="18" y="7" width="404" height="13" fill="#0b2026" />
            <line x1="26" y1="13.5" x2="414" y2="13.5" stroke="#ffffff" strokeWidth="0.8" opacity="0.35" />
            <line x1="18" y1="7" x2="18" y2="160" stroke="#0b2026" strokeWidth="1.5" />
            <line x1="422" y1="7" x2="422" y2="160" stroke="#0b2026" strokeWidth="1.5" />
            <rect x="8" y="160" width="424" height="8" fill="#0b2026" />
            <line x1="54" y1="20" x2="54" y2="160" stroke="#d61600" strokeWidth="1.3" />
            <line x1="48" y1="20" x2="60" y2="20" stroke="#d61600" strokeWidth="1.3" />
            <line x1="48" y1="160" x2="60" y2="160" stroke="#d61600" strokeWidth="1.3" />
            <rect x="30" y="79" width="40" height="23" fill="#ffffff" stroke="#d61600" strokeWidth="0.9" />
            <text x="50" y="94.5" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="11.5" fontWeight="700" fill="#d61600">
              ~5 m
            </text>

            <g stroke="#0b2026" strokeWidth="1.2" strokeDasharray="4 3" fill="none" opacity="0.32">
              <rect x="284" y="60" width="108" height="100" />
              <line x1="284" y1="93" x2="392" y2="93" />
              <line x1="284" y1="127" x2="392" y2="127" />
              <line x1="320" y1="60" x2="320" y2="160" />
              <line x1="356" y1="60" x2="356" y2="160" />
              <line x1="284" y1="60" x2="320" y2="93" />
              <line x1="392" y1="60" x2="356" y2="93" />
            </g>
            <g>
              <rect x="294" y="100" width="88" height="22" fill="#1b5162" />
              <text x="338" y="109" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="7.3" fontWeight="700" fill="#ffffff">
                PONTEGGIO O TRABATTELLO
              </text>
              <text x="338" y="118" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="7.3" fontWeight="700" fill="#ffffff">
                ASSENTE
              </text>
            </g>

            <g>
              <rect x="174" y="120" width="44" height="40" rx="2" fill="#d9ebf0" stroke="#1b5162" strokeWidth="1.7" />
              <path d="M178 124 L214 156 M214 124 L178 156 M178 140 L214 140 M196 124 L196 156" stroke="#1b5162" strokeWidth="0.9" opacity="0.6" />
              <rect x="180" y="139" width="32" height="9" fill="#ffffff" opacity="0.95" />
              <text x="196" y="145.7" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="5.6" fontWeight="700" fill="#1b5162">
                CISTERNA
              </text>
            </g>
            <g>
              <rect x="174" y="80" width="44" height="40" rx="2" fill="#d9ebf0" stroke="#1b5162" strokeWidth="1.7" />
              <path d="M178 84 L214 116 M214 84 L178 116 M178 100 L214 100 M196 84 L196 116" stroke="#1b5162" strokeWidth="0.9" opacity="0.6" />
            </g>

            <g>
              <rect x="150" y="20" width="86" height="6" fill="#d61600" />
              <line x1="159" y1="20" x2="159" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="170" y1="20" x2="170" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="181" y1="20" x2="181" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="192" y1="20" x2="192" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="203" y1="20" x2="203" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="214" y1="20" x2="214" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <line x1="225" y1="20" x2="225" y2="26" stroke="#ffffff" strokeWidth="0.9" />
              <path d="M190 80 L188 62 L197 62 L199 80 Z" fill="#0b2026" />
              <path d="M189 64 L188 45 L202 45 L200 64 Z" fill="#0b2026" />
              <circle cx="196" cy="39" r="5.1" fill="#0b2026" />
              <path d="M201 47 L213 28 L217 30 L204 52 Z" fill="#0b2026" />
              <path d="M189 47 L169 28 L165 31 L186 53 Z" fill="#0b2026" />
            </g>
            <text x="196" y="183" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="6.8" fontWeight="700" fill="#0b2026">
              Cisterne impilate, base non idonea
            </text>
            <text x="338" y="183" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="6.8" fontWeight="700" fill="#0b2026">
              Il piano di lavoro che mancava
            </text>
            <text x="50" y="183" textAnchor="middle" fontFamily="DejaVu Sans" fontSize="6.8" fill="#5a6f77">
              Quota del lavoro
            </text>
          </svg>
          <div className="caption">
            Schema semplificato, non in scala · nessun riferimento all&apos;impresa o al luogo
          </div>
        </div>

        <div className="factors">
          <div className="label">Perché è successo</div>
          <div className="factor">
            <div className="fnum">1</div>
            <div>
              <h3>
                Mancava un piano di lavoro per i cinque metri <span className="badge">Determinante</span>
              </h3>
              <p>
                Nessun ponteggio o trabattello idoneo per la posa dei pannelli al soffitto. INAIL
                classifica questo come fattore determinante.
              </p>
            </div>
          </div>
          <div className="factor">
            <div className="fnum">2</div>
            <div>
              <h3>
                Cisterne usate come appoggio <span className="badge">Determinante</span>
              </h3>
              <p>
                Si accedeva alla quota arrampicandosi sulle griglie d&apos;acciaio delle cisterne,
                accantonate nell&apos;angolo del deposito e non idonee come base di appoggio.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="prevention">
        <div className="prev-col tech">
          <h3>
            <span />
            Come si evita · Tecniche
          </h3>
          <p>
            <b>Piano di lavoro stabile.</b> Prima di ogni lavoro a quella quota si monta un ponteggio
            o un trabattello stabile, con protezioni verso il vuoto.
          </p>
          <p>
            <b>Nessun appoggio di fortuna.</b> Cisterne, bidoni, casse e griglie non sono appoggi per
            il lavoro in quota. Il loro uso come piano di calpestio va vietato e spiegato.
          </p>
          <p>
            <b>Superficie continua.</b> Il soffitto si raggiunge da un piano di lavoro continuo,
            montato da chi sa farlo e controllato prima dell&apos;uso.
          </p>
        </div>
        <div className="prev-col org">
          <h3>
            <span />
            Come si evita · Organizzazione
          </h3>
          <p>
            <b>Rischio valutato prima.</b> La valutazione del rischio per quel locale deve dire come
            si arriva a cinque metri, prima di iniziare il lavoro.
          </p>
          <p>
            <b>Formazione e addestramento.</b> Chi lavora in quota va formato e addestrato all&apos;uso
            dell&apos;attrezzatura giusta.
          </p>
          <p>
            <b>Controllo del preposto.</b> Il preposto controlla il punto di lavoro prima del turno.
            Se il ponteggio manca, il lavoro non parte.
          </p>
        </div>
      </div>

      <div className="checks">
        <div className="checks-head">
          <div className="label" style={{ margin: 0 }}>
            Cinque controlli prima di salire
          </div>
          <p>Da fare sul posto, non a memoria</p>
        </div>
        <div className="check-grid">
          <div className="check">
            <div className="cnum">01</div>
            <p>Il piano su cui salgo è un ponteggio o un trabattello, o qualcosa di improvvisato?</p>
          </div>
          <div className="check">
            <div className="cnum">02</div>
            <p>È stabile, fissato e ha una portata adatta?</p>
          </div>
          <div className="check">
            <div className="cnum">03</div>
            <p>Le protezioni verso il vuoto ci sono e sono integre?</p>
          </div>
          <div className="check">
            <div className="cnum">04</div>
            <p>Chi lo ha montato e quando è stato controllato l&apos;ultima volta?</p>
          </div>
          <div className="check">
            <div className="cnum">05</div>
            <p>Se manca qualcosa, posso fermarmi senza ritorsioni?</p>
          </div>
        </div>
      </div>

      <div className="question">
        <div className="qmark">?</div>
        <div>
          <div className="qlabel">Una domanda per la formazione</div>
          <p>Perché è sembrato normale arrampicarsi su una cisterna?</p>
        </div>
      </div>

      <div className="footer">
        <div className="method">
          <b>Nota di metodo.</b> Fonte: INAIL, Infor.MO, scheda 19121, dicembre 2024. Dinamica
          sintetizzata e anonimizzata: nessun riferimento ad aziende, persone o luoghi. La
          ricostruzione è di INAIL e non una sentenza. Infor.MO classifica casi selezionati dopo
          l&apos;evento e non dice quanto questi fatti siano frequenti.
        </div>
        <div className="brand">
          <b>Osservatorio Infortuni</b>
          <br />
          osservatorioinfortuni.it
          <br />
          Raccontare per non ripetere · 01
        </div>
      </div>
      </div>
    </article>
  );
}
