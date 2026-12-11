import type { Metadata } from "next";
import { VigilanzaKpi } from "@/components/charts/vigilanza-kpi";
import { VigilanzaTrendWidget } from "@/components/charts/vigilanza-trend-widget";
import { VigilanzaViolazioniWidget } from "@/components/charts/vigilanza-violazioni-widget";
import { VigilanzaPanoramicaWidget } from "@/components/charts/vigilanza-panoramica-widget";
import { VigilanzaTipologieWidget } from "@/components/charts/vigilanza-tipologie-widget";
import { VigilanzaCasisticheWidget } from "@/components/charts/vigilanza-casistiche-widget";
import { VigilanzaSospensioniSettoreWidget } from "@/components/charts/vigilanza-sospensioni-settore-widget";
import { VigilanzaViolazioniDettaglioWidget } from "@/components/charts/vigilanza-violazioni-dettaglio-widget";
import { InfoModalVigilanza } from "@/components/ui/info-modal-vigilanza";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Vigilanza sul Lavoro | Osservatorio Infortuni sul Lavoro",
  description:
    "Dashboard sull'attività di vigilanza in materia di lavoro e previdenziale: serie storica 2021-2025 dei controlli ispettivi INL, INPS e INAIL, tasso di irregolarità, lavoratori in nero, provvedimenti di sospensione art. 14 D.Lgs. 81/2008, violazioni in materia di salute e sicurezza e patente a crediti.",
  alternates: { canonical: "/vigilanza" },
};

export default function VigilanzaPage() {
  return (
    <div className="container" style={{ display: "grid", gap: "var(--space-6)", paddingTop: "var(--space-2)" }}>
      {/* 1. Header Istituzionale */}
      <header
        style={{
          background: "var(--color-raised)",
          border: "1px solid var(--color-divider)",
          padding: "var(--space-6)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-3)", marginBottom: "var(--space-2)" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
              <span
                style={{
                  background: "var(--color-accent)",
                  color: "var(--color-raised)",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "4px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Statistiche pubbliche
              </span>
              <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                INL &middot; Rapporti annuali attività di vigilanza
              </span>
            </div>
            <h1 style={{ fontSize: "1.85rem", fontWeight: 700, margin: "0 0 var(--space-1)", letterSpacing: "-0.02em" }}>
              Vigilanza sul Lavoro
            </h1>
            <p style={{ color: "var(--color-text-soft)", margin: 0, fontSize: "1rem", lineHeight: 1.6 }}>
              Quanti controlli arrivano davvero nelle aziende italiane, quanti lavoratori irregolari emergono e quanto
              si recupera in contributi evasi? La serie storica 2021-2025 dell&apos;attività ispettiva INL (con INPS e INAIL)
              racconta l&apos;azione di contrasto al lavoro sommerso e alle violazioni della sicurezza nei luoghi di lavoro,
              dai provvedimenti di sospensione alle nuove regole della patente a crediti.
            </p>
            <div style={{ marginTop: "var(--space-2)", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              Aggiornato con il Rapporto annuale INL 2025
            </div>
          </div>
          <InfoModalVigilanza />
        </div>
      </header>

      {/* 2. KPI di Sintesi */}
      <section className="card" aria-label="Sintesi Vigilanza INL" id="vigilanza-in-numeri">
        <div className="card-header">
          <h2 className="card-title">L&apos;attività di vigilanza in numeri</h2>
          <p className="card-desc">
            Gli indicatori di sintesi dell&apos;ultimo anno disponibile (2025) e i confronti con il 2024.
            I dati coprono l&apos;attività complessiva di INL, INPS e INAIL.
          </p>
        </div>
        <VigilanzaKpi />
      </section>

      {/* 3. Serie Storica: Controlli e Tasso di Irregolarità / Sospensioni */}
      <section className="card" aria-label="Serie Storica Vigilanza" id="serie-vigilanza">
        <div className="card-header">
          <h2 className="card-title">Serie Storica quinquennio (2021 – 2025)</h2>
          <p className="card-desc">
            L&apos;andamento dei controlli avviati sul territorio nazionale e del tasso di irregolarità, oppure
            l&apos;evoluzione dei provvedimenti di sospensione dell&apos;attività imprenditoriale con la quota legata
            alle gravi violazioni in materia di sicurezza. Usa il toggle per alternare le due viste.
          </p>
        </div>
        <VigilanzaTrendWidget />
      </section>

      {/* 4. Violazioni, Lavoro Nero e Lavoratori Irregolari */}
      <section className="card" aria-label="Violazioni e Lavoro Sommerso" id="violazioni-sommerso">
        <div className="card-header">
          <h2 className="card-title">Violazioni accertate e lavoro sommerso</h2>
          <p className="card-desc">
            L&apos;esito dei controlli: le violazioni penali in materia di salute e sicurezza (D.Lgs. 81/2008),
            i lavoratori trovati completamente in nero e il totale dei lavoratori irregolari cui si riferiscono
            gli atti ispettivi. Il toggle consente di confrontare le tre serie.
          </p>
        </div>
        <VigilanzaViolazioniWidget />
      </section>

      {/* 4bis. Tipologie di violazioni registrate */}
      <section className="card" aria-label="Tipologie di Violazioni Registrate" id="tipologie-violazioni">
        <div className="card-header">
          <h2 className="card-title">Le tipologie di violazioni registrate</h2>
          <p className="card-desc">
            Il dettaglio dei fenomeni indagati negli atti ispettivi: lavoro nero, caporalato, interposizione
            fittizia di manodopera, distacco transnazionale, tutela dei minori, orario di lavoro, violazioni
            amministrative e penali per disciplina. Seleziona l&apos;anno per osservare la composizione.
          </p>
        </div>
        <VigilanzaTipologieWidget />
      </section>

      {/* 5. Recuperi, Sommerso e Patente a Crediti */}
      <section className="card" aria-label="Recuperi e Patente a Crediti" id="recuperi-patente">
        <div className="card-header">
          <h2 className="card-title">Recuperi, sommerso e patente a crediti</h2>
          <p className="card-desc">
            Il valore economico dell&apos;azione ispettiva e la nuova frontiera della patente a crediti nei cantieri:
            lo strumento introdotto dalla riforma del 2024 per alzare la soglia di responsabilità delle imprese.
          </p>
        </div>
        <VigilanzaPanoramicaWidget />
      </section>

      {/* 6. Sospensioni per settore: serie completa e composizione */}
      <section className="card" aria-label="Sospensioni per Settore" id="sospensioni-settore">
        <div className="card-header">
          <h2 className="card-title">Sospensioni per settore: la serie completa</h2>
          <p className="card-desc">
            L&apos;evoluzione 2018-2025 dei provvedimenti di sospensione per macro-settore, con la composizione
            tra lavoro nero e gravi violazioni in materia di salute e sicurezza (disponibile dal 2022).
          </p>
        </div>
        <VigilanzaSospensioniSettoreWidget />
      </section>

      {/* 7. Casistiche SSL: perché si sospende */}
      <section className="card" aria-label="Casistiche Sospensioni SSL" id="casistiche-sospensioni">
        <div className="card-header">
          <h2 className="card-title">Perché si sospende: le casistiche delle gravi violazioni SSL</h2>
          <p className="card-desc">
            Le carenze che nel 2025 hanno fatto scattare la sospensione dell&apos;attività per gravi violazioni
            in materia di sicurezza: mancanza di DVR, protezioni verso il vuoto, POS, formazione.
          </p>
        </div>
        <VigilanzaCasisticheWidget />
      </section>

      {/* 8. Violazioni SSL per settore e ATECO */}
      <section className="card" aria-label="Violazioni SSL per Settore e ATECO" id="violazioni-per-settore">
        <div className="card-header">
          <h2 className="card-title">Dove si viola di più la sicurezza</h2>
          <p className="card-desc">
            Le violazioni accertate in materia di salute e sicurezza per settore produttivo (2021-2025)
            e per sezione ATECO (2021-2024), con la quota a rilevanza penale.
          </p>
        </div>
        <VigilanzaViolazioniDettaglioWidget />
      </section>
    </div>
  );
}