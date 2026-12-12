import type { Metadata } from "next";
import { InfoModalButton } from "@/components/ui/info-modal";
import { HomeKpiStrip } from "@/components/home/home-kpi-strip";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { HomeRegionPanel } from "@/components/home/home-region-panel";
import { IconArrowUpRight } from "@tabler/icons-react";
import { HeroSearch } from "@/components/home/hero-search";
import { porte } from "@/lib/temi";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";
import {
  IconTemaAndamento,
  IconTemaMortali,
  IconTemaSettori,
  IconTemaTerritori,
  IconTemaLavoratori,
  IconTemaQuando,
  IconTemaGravita,
  IconTemaEuropa,
} from "@/components/home/home-icons";

export const revalidate = 86_400;

// Numeri della hero, calcolati dalla serie storica: la media giornaliera dei
// morti e il minimo della serie. Nessuno dei due e' scritto a mano, cosi'
// quando l'ETL aggiorna i dati la hero cambia con loro.
const serieStorica = (serieDecennale as unknown as {
  serie: { anno: number; mortali: number }[];
}).serie;
const ultimo = serieStorica[serieStorica.length - 1];
const minimo = serieStorica.reduce((a, b) => (b.mortali < a.mortali ? b : a));
const annoUltimo = ultimo.anno;
// 365 giorni: la media e' quella che si legge sui giornali, non un tasso.
const decimaleGiorno = (ultimo.mortali / 365).toFixed(1).replace(".", ",");

function milleStr(n: number): string {
  // Separatore delle migliaia esplicito: dipendere dal locale del runtime
  // significherebbe "1089" su un server configurato in inglese.
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
export const metadata: Metadata = {
  title: "Osservatorio Infortuni sul Lavoro | Dati e Indicatori Statistici INAIL",
  description:
    "Dati INAIL sugli infortuni sul lavoro in Italia: denunce, casi mortali e tassi di incidenza calcolati sugli occupati, confrontati a parità di periodo e per regione, settore ATECO e comparto produttivo, con il benchmark Eurostat.",
};

export default function HomePage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      {/* Hero: fondo carta, titolo grande, fotografia a destra.
          La ricerca scrive nel campo e apre la palette globale gia' compilata:
          un solo motore di ricerca, due punti d'ingresso. */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <span aria-hidden="true">Dati INAIL &middot; ISTAT &middot; Eurostat</span>
          </div>
          <h1 id="hero-title" className="hero-title">
            Infortuni sul lavoro
            <br />
            in Italia, <em>anno per anno</em>
          </h1>
          <p>
            Denunce, casi mortali e tassi di incidenza calcolati sugli occupati, dal 2014
            all&apos;ultimo anno consolidato. Ogni cifra dichiara fonte, periodo e limiti.
          </p>
          {/* Autore: era nell'header prima del restyling. Su un sito il cui
              unico capitale e' la credibilita', la firma non e' vanita': e'
              la ragione per cui un numero vale piu' di un altro. */}
          <p className="hero-byline">
            A cura di <strong>Damiano Salvati</strong>, ingegnere della sicurezza e RSPP
          </p>

          <HeroSearch />

          <div className="hero-quick">
            <span>Oppure esplora:</span>
            <a href="/report/lavori-piu-pericolosi-in-italia">Morti sul lavoro</a>
            <a href="/temi/comparti">Costruzioni</a>
            <a href="/temi/territori">Lombardia</a>
            <a href="/report/infortunio-in-itinere">In itinere</a>
          </div>

          <div className="hero-actions">
            <a className="button button-primary" href="/temi">
              Scegli un tema <span aria-hidden="true">&rarr;</span>
            </a>
            <a className="button button-ghost" href="/progetto">
              Il progetto
            </a>
            <InfoModalButton />
          </div>
        </div>
        {/* Al posto della fotografia di repertorio: il numero che la pagina
            non dice altrove. Tre virgola tre morti al giorno e' il dato che
            resta in testa, e non ha bisogno di due persone sorridenti che
            guardano un cantiere. */}
        <div className="hero-visual hero-umber">
          <div className="hero-umber-inner">
            <span className="hero-umber-cifra">{decimaleGiorno}</span>
            <span className="hero-umber-testo">
              morti sul lavoro al giorno
              <em>nel {annoUltimo}, in Italia</em>
            </span>
            <span className="hero-umber-nota">
              {milleStr(ultimo.mortali)} in dodici mesi. Il minimo della serie
              resta {milleStr(minimo.mortali)} nel {minimo.anno}.
            </span>
          </div>
        </div>
      </section>

      {/* 2. Numeri principali: sintesi dell'ultimo anno consolidato */}
      <HomeKpiStrip />

      {/* 3. Insight: andamento nel tempo e classifica territoriale */}
      <section className="insights-grid" aria-label="Andamento e territorio">
        <article className="panel">
          <HomeTrendPanel />
        </article>
        <article className="panel" id="mappa-regioni">
          <div className="panel-heading">
            <h2>Infortuni per regione</h2>
            <span style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
              per 1.000 occupati
            </span>
          </div>
          <HomeRegionPanel />
        </article>
      </section>

      {/* 4. Esplora per tematiche: otto porte d'ingresso, una per domanda.
             Le stesse card compaiono anche in /temi, ma qui servono a
             orientare chi arriva senza sapere da dove cominciare. */}
      <div className="home-section-head">
        <div>
          <h2>Esplora per temi</h2>
          <p>Otto percorsi di lettura, uno per domanda.</p>
        </div>
        <a href="/temi">Vedi tutti i temi &rarr;</a>
      </div>

      <nav className="shortcut-grid" aria-label="Temi di esplorazione">
        <a className="shortcut" href="/temi/andamento">
          <span className="shortcut-icon"><IconTemaAndamento  /></span>
          <span className="shortcut-text">
            <b>Infortuni e trend</b>
            <p>{porte.andamento.dato} <span className="shortcut-nota">{porte.andamento.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/andamento#serie-storica">
          <span className="shortcut-icon"><IconTemaMortali  /></span>
          <span className="shortcut-text">
            <b>Morti sul lavoro</b>
            <p>{porte.mortali.dato} <span className="shortcut-nota">{porte.mortali.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/comparti">
          <span className="shortcut-icon"><IconTemaSettori  /></span>
          <span className="shortcut-text">
            <b>Settori produttivi</b>
            <p>{porte.settori.dato} <span className="shortcut-nota">{porte.settori.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/territori">
          <span className="shortcut-icon"><IconTemaTerritori  /></span>
          <span className="shortcut-text">
            <b>Territori</b>
            <p>{porte.territori.dato} <span className="shortcut-nota">{porte.territori.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/persone">
          <span className="shortcut-icon"><IconTemaLavoratori  /></span>
          <span className="shortcut-text">
            <b>Lavoratori</b>
            <p>{porte.persone.dato} <span className="shortcut-nota">{porte.persone.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/gravita#giorno-settimana">
          <span className="shortcut-icon"><IconTemaQuando  /></span>
          <span className="shortcut-text">
            <b>Quando accadono</b>
            <p>{porte.quando.dato} <span className="shortcut-nota">{porte.quando.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/gravita">
          <span className="shortcut-icon"><IconTemaGravita  /></span>
          <span className="shortcut-text">
            <b>Gravità e conseguenze</b>
            <p>{porte.gravita.dato} <span className="shortcut-nota">{porte.gravita.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/europa">
          <span className="shortcut-icon"><IconTemaEuropa  /></span>
          <span className="shortcut-text">
            <b>Confronto europeo</b>
            <p>{porte.europa.dato} <span className="shortcut-nota">{porte.europa.nota}</span></p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
      </nav>
    </div>
  );
}
