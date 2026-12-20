import Image from "next/image";

export interface PassoSequenza {
  testo: string;
  pericolo?: boolean;
}

export interface FattoreScheda {
  titolo: string;
  badge?: string;
  tono?: "determinante" | "modulatore";
  testo: string;
}

export interface VocePrevenzione {
  titolo: string;
  testo: string;
}

export interface ContenutoScheda {
  numero: string;
  titolo: string;
  tipo: string;
  meseAnno: string;
  settore: string;
  lavoratore: string[];
  storia: string[];
  schema: {
    src: string;
    alt: string;
    didascalia: string;
    zoom: string;
  };
  sequenza: PassoSequenza[];
  fattoriIntro?: string;
  fattori: FattoreScheda[];
  tecniche: VocePrevenzione[];
  organizzazione: VocePrevenzione[];
  controlliTitolo: string;
  controlliNota: string;
  controlli: string[];
  domanda: string;
  notaMetodo: string;
}

export function SchedaArticolo({ contenuto }: { contenuto: ContenutoScheda }) {
  const idTitolo = `scheda-${contenuto.numero}-titolo`;

  return (
    <article className={`scheda-foglio scheda-foglio--${contenuto.numero}`} aria-labelledby={idTitolo}>
      <div className="scheda-foglio-pagina">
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
              <strong>Scheda {contenuto.numero}</strong>
            </div>
          </div>
        </div>

        <h1 id={idTitolo}>{contenuto.titolo}</h1>
        <div className="subtitle">
          <span className="tag accent">{contenuto.tipo}</span>
          <span className="tag">{contenuto.meseAnno}</span>
          <span>{contenuto.settore}</span>
        </div>
        <div className="worker">
          {contenuto.lavoratore.map((voce) => (
            <span key={voce}>{voce}</span>
          ))}
        </div>

        <div className="hero">
          <div className="story">
            <div>
              <div className="label">Cosa è successo</div>
              {contenuto.storia.map((paragrafo) => (
                <p key={paragrafo}>{paragrafo}</p>
              ))}
            </div>
          </div>
          <div className="sequence">
            <div className="label">La sequenza</div>
            <div className="steps">
              {contenuto.sequenza.map((passo, indice) => (
                <div className={passo.pericolo ? "step danger" : "step"} key={passo.testo}>
                  <div className="num">{indice + 1}</div>
                  <p>{passo.testo}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="middle">
          <figure className="scheda-schema">
            <Image
              src={contenuto.schema.src}
              alt={contenuto.schema.alt}
              width={1536}
              height={1024}
              unoptimized
              className="scheda-schema-img"
            />
            <figcaption>
              <span>{contenuto.schema.didascalia}</span>
              <a
                className="scheda-schema-zoom"
                href={contenuto.schema.src}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contenuto.schema.zoom}
              </a>
            </figcaption>
          </figure>

          <div className="factors">
            <div className="label">Perché è successo</div>
            {contenuto.fattoriIntro ? (
              <p className="factors-intro">{contenuto.fattoriIntro}</p>
            ) : null}
            {contenuto.fattori.map((fattore, indice) => (
              <div className="factor" key={fattore.titolo}>
                <div className="fnum">{indice + 1}</div>
                <div>
                  <h3>
                    {fattore.titolo}{" "}
                    {fattore.badge ? (
                      <span
                        className={
                          fattore.tono === "modulatore" ? "badge modulatore" : "badge"
                        }
                      >
                        {fattore.badge}
                      </span>
                    ) : null}
                  </h3>
                  <p>{fattore.testo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="prevention">
          <div className="prev-col tech">
            <h3>
              <span />
              Come si evita · Tecniche
            </h3>
            {contenuto.tecniche.map((voce) => (
              <p key={voce.titolo}>
                <b>{voce.titolo}.</b> {voce.testo}
              </p>
            ))}
          </div>
          <div className="prev-col org">
            <h3>
              <span />
              Come si evita · Organizzazione
            </h3>
            {contenuto.organizzazione.map((voce) => (
              <p key={voce.titolo}>
                <b>{voce.titolo}.</b> {voce.testo}
              </p>
            ))}
          </div>
        </div>

        <div className="checks">
          <div className="checks-head">
            <div className="label" style={{ margin: 0 }}>
              {contenuto.controlliTitolo}
            </div>
            <p>{contenuto.controlliNota}</p>
          </div>
          <div className="check-grid">
            {contenuto.controlli.map((controllo, indice) => (
              <div className="check" key={controllo}>
                <div className="cnum">{String(indice + 1).padStart(2, "0")}</div>
                <p>{controllo}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="question">
          <div className="qmark">?</div>
          <div>
            <div className="qlabel">Una domanda per la formazione</div>
            <p>{contenuto.domanda}</p>
          </div>
        </div>

        <div className="footer">
          <div className="method">
            <b>Nota di metodo.</b> {contenuto.notaMetodo}
          </div>
          <div className="brand">
            <b>Osservatorio Infortuni</b>
            <br />
            osservatorioinfortuni.it
            <br />
            Raccontare per non ripetere · {contenuto.numero}
          </div>
        </div>
      </div>
    </article>
  );
}
