import type { Metadata } from "next";
import Image from "next/image";
import { InfoModalButton } from "@/components/ui/info-modal";
import { HomeKpiStrip } from "@/components/home/home-kpi-strip";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { HomeRegionPanel } from "@/components/home/home-region-panel";
import { ArrowUpRight } from "lucide-react";
import { IconAnalisi, IconReport, IconDati, IconCronaca } from "@/components/home/home-icons";

export const revalidate = 86_400;
export const metadata: Metadata = {
  title: "Osservatorio Infortuni sul Lavoro | Dati e Indicatori Statistici INAIL",
  description:
    "Piattaforma indipendente di trasparenza e monitoraggio statistico sugli infortuni sul lavoro in Italia: dati congiunturali a parità di periodo, media giornaliera dei morti sul lavoro, tassi di incidenza e gravità normalizzati sugli occupati, serie storica, benchmark europeo, mappa del rischio territoriale e comparti produttivi ATECO.",
};

export default function HomePage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      {/* Hero: linguaggio visivo del prototipo, contenuti del progetto */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow" style={{ color: "#e2edf5" }}>
            <span
              style={{
                display: "inline-block",
                width: 23,
                height: 5,
                background: "var(--color-accent)",
                marginRight: 8,
                verticalAlign: "middle",
              }}
            />
            IL PUNTO DI RIFERIMENTO SUGLI INFORTUNI SUL LAVORO IN ITALIA
          </div>
          <h1 id="hero-title" className="hero-title">
            Dati, analisi e tendenze
            <br />
            per un lavoro <em>più sicuro.</em>
          </h1>
          <p>
            L&apos;Osservatorio Infortuni raccoglie, analizza e racconta i dati sugli infortuni
            sul lavoro, per supportare istituzioni, imprese, professionisti e cittadini nella
            prevenzione.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="/temi/andamento">
              Esplora i dati <span aria-hidden="true">&rarr;</span>
            </a>
            <a className="button button-outline" href="/progetto">
              Scopri l&apos;Osservatorio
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
            sizes="(max-width: 900px) 100vw, 48vw"
            className="hero-img"
          />
          <div className="hero-fade" aria-hidden="true" />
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
            <span style={{ fontSize: "0.68rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
              per 1.000 occupati
            </span>
          </div>
          <HomeRegionPanel />
        </article>
      </section>

      {/* 4. Scorciatoie: rimandi alle aree principali del sito */}
      <nav className="shortcut-grid" aria-label="Aree del sito">
        <a className="shortcut" href="/analisi-delle-cause">
          <span className="shortcut-icon"><IconAnalisi /></span>
          <b>Analisi delle cause</b>
          <span className="arrow" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} /></span>
          <p>I fattori causali dei casi mortali e gravi secondo Infor.MO.</p>
        </a>
        <a className="shortcut" href="/report">
          <span className="shortcut-icon"><IconReport /></span>
          <b>Report e pubblicazioni</b>
          <span className="arrow" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} /></span>
          <p>Approfondimenti tematici, dossier e studi.</p>
        </a>
        <a className="shortcut" href="/fonti">
          <span className="shortcut-icon"><IconDati /></span>
          <b>Fonti e dataset</b>
          <span className="arrow" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} /></span>
          <p>Dati aperti, metodologia e limiti dichiarati.</p>
        </a>
        <a className="shortcut" href="/cronaca-infortuni">
          <span className="shortcut-icon"><IconCronaca /></span>
          <b>Cronaca di infortuni</b>
          <span className="arrow" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} /></span>
          <p>La rassegna stampa quotidiana di gravi e mortali.</p>
        </a>
      </nav>

      {/* 5. Rimando ai temi: gli approfondimenti hanno una pagina propria */}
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
