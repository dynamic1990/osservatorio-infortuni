import type { ReactNode } from "react";

// Testata delle pagine interne.
//
// Prima ogni pagina apriva con una card bordata, un badge rosso pieno e un
// titolo a 700: il linguaggio di un template, non quello della home. Qui la
// testata e' l'apertura di un documento, con la stessa geometria di
// ThemeHero: eyebrow in mono, titolo grande, lede, hairline in chiusura,
// nessuna cornice. Un tema e una pagina interna devono leggere come capitoli
// dello stesso rapporto, non come due prodotti diversi.
//
// I KPI stanno su una fascia di hairline, non in quattro scatole grigie:
// quattro numeri non hanno bisogno di quattro riquadri per essere letti.

export interface PageKpi {
  etichetta: string;
  valore: string;
  nota?: string;
  accento?: boolean;
}

interface PageHeroProps {
  eyebrow: string;
  titolo: ReactNode;
  lede: ReactNode;
  meta?: ReactNode;
  kpi?: PageKpi[];
  azioni?: ReactNode;
}

export function PageHero({ eyebrow, titolo, lede, meta, kpi, azioni }: PageHeroProps) {
  return (
    <header className="page-hero">
      <p className="eyebrow">{eyebrow}</p>

      <h1>{titolo}</h1>
      <p className="lede">{lede}</p>

      {/* I metadati stanno dopo il lede: su mobile, messi sopra il titolo,
          spingevano giu' la gerarchia e la pagina apriva con una riga di
          mono maiuscolo prima di dire di cosa parla. */}
      {meta ? <div className="page-hero-meta">{meta}</div> : null}

      {azioni ? <div className="page-hero-actions">{azioni}</div> : null}

      {kpi && kpi.length > 0 ? (
        <div className="page-kpi">
          {kpi.map((k) => (
            <div
              className={`page-kpi-cell${k.accento ? " is-accent" : ""}`}
              key={k.etichetta}
            >
              <span className="page-kpi-label">{k.etichetta}</span>
              <strong className="page-kpi-value">{k.valore}</strong>
              {k.nota ? <span className="page-kpi-note">{k.nota}</span> : null}
            </div>
          ))}
        </div>
      ) : null}
    </header>
  );
}

// Sezione di documento: sostituisce `.card` nelle pagine interne. Stesso
// ritmo di `.tema-panel`, quindi la pagina scorre come un rapporto.
export function DocSection({
  id,
  titolo,
  descrizione,
  children,
  ariaLabel,
}: {
  id?: string;
  titolo: ReactNode;
  descrizione?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <section className="doc-section" id={id} aria-label={ariaLabel}>
      <div className="doc-section-head">
        <h2>{titolo}</h2>
        {descrizione ? <p>{descrizione}</p> : null}
      </div>
      {children}
    </section>
  );
}
