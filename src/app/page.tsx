import type { Metadata } from "next";
import Image from "next/image";
import { InfoModalButton } from "@/components/ui/info-modal";
import { HomeKpiStrip } from "@/components/home/home-kpi-strip";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { HomeRegionPanel } from "@/components/home/home-region-panel";
import { IconArrowUpRight } from "@tabler/icons-react";
import { HeroSearch } from "@/components/home/hero-search";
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
export const metadata: Metadata = {
  title: "Osservatorio Infortuni sul Lavoro | Dati e Indicatori Statistici INAIL",
  description:
    "Piattaforma indipendente di trasparenza e monitoraggio statistico sugli infortuni sul lavoro in Italia: dati congiunturali a parità di periodo, media giornaliera dei morti sul lavoro, tassi di incidenza e gravità normalizzati sugli occupati, serie storica, benchmark europeo, mappa del rischio territoriale e comparti produttivi ATECO.",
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
            <span aria-hidden="true">Dati, analisi e conoscenza</span>
          </div>
          <h1 id="hero-title" className="hero-title">
            Il lavoro, la sicurezza,
            <br />
            i numeri che <em>contano.</em>
          </h1>
          <p>
            Il punto di riferimento sugli infortuni sul lavoro in Italia: dati aggiornati,
            analisi indipendenti e approfondimenti per capire il fenomeno e come ridurlo.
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
              Esplora i temi <span aria-hidden="true">&rarr;</span>
            </a>
            <a className="button button-ghost" href="/progetto">
              Il progetto
            </a>
            <InfoModalButton />
          </div>
        </div>
        <div className="hero-visual">
          <Image
            src="/img/hero-lavoro.jpg"
            alt="Due lavoratori con casco e giubbotto ad alta visibilità in un cantiere"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 46vw"
            className="hero-img"
          />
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
          <h2>Esplora per tematiche</h2>
          <p>Approfondisci il fenomeno da diversi punti di vista.</p>
        </div>
        <a href="/temi">Vedi tutti i temi &rarr;</a>
      </div>

      <nav className="shortcut-grid" aria-label="Temi di esplorazione">
        <a className="shortcut" href="/temi/andamento">
          <span className="shortcut-icon"><IconTemaAndamento  /></span>
          <span className="shortcut-text">
            <b>Infortuni e trend</b>
            <p>Come sta cambiando il fenomeno.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/andamento">
          <span className="shortcut-icon"><IconTemaMortali  /></span>
          <span className="shortcut-text">
            <b>Morti sul lavoro</b>
            <p>Frequenza, incidenza e gravità.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/comparti">
          <span className="shortcut-icon"><IconTemaSettori  /></span>
          <span className="shortcut-text">
            <b>Settori produttivi</b>
            <p>Dove si concentra il rischio.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/territori">
          <span className="shortcut-icon"><IconTemaTerritori  /></span>
          <span className="shortcut-text">
            <b>Territori</b>
            <p>Regioni, province e differenze.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/persone">
          <span className="shortcut-icon"><IconTemaLavoratori  /></span>
          <span className="shortcut-text">
            <b>Lavoratori</b>
            <p>Età, genere e caratteristiche.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/gravita">
          <span className="shortcut-icon"><IconTemaQuando  /></span>
          <span className="shortcut-text">
            <b>Quando accadono</b>
            <p>Giorni, mesi e distribuzione.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/gravita">
          <span className="shortcut-icon"><IconTemaGravita  /></span>
          <span className="shortcut-text">
            <b>Gravità e conseguenze</b>
            <p>Durata, menomazioni e impatto.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
        <a className="shortcut" href="/temi/europa">
          <span className="shortcut-icon"><IconTemaEuropa  /></span>
          <span className="shortcut-text">
            <b>Confronto europeo</b>
            <p>L&apos;Italia rispetto agli altri paesi.</p>
          </span>
          <span className="arrow" aria-hidden="true"><IconArrowUpRight size={14} strokeWidth={2.2} /></span>
        </a>
      </nav>

      {/* 5. Rimando ai temi: le analisi estese hanno una pagina propria */}
      <section className="home-themes-cta" aria-label="Approfondimenti per tema">
        <div>
          <span className="home-themes-eyebrow">Andare più a fondo</span>
          <h2>Sei temi, ognuno con i suoi numeri</h2>
          <p>
            Serie storica, territori, comparti ATECO, persone, gravità e confronto europeo: le analisi
            estese non stanno più chiuse in fondo alla home, ma in una pagina dedicata per ogni domanda.
          </p>
        </div>
        <a href="/temi" className="btn-pill" style={{ textDecoration: "none" }}>
          Esplora per temi &rarr;
        </a>
      </section>
    </div>
  );
}
