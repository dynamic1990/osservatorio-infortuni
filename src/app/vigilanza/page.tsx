import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { VigilanzaKpi } from "@/components/charts/vigilanza-kpi";
import { VigilanzaTrendWidget } from "@/components/charts/vigilanza-trend-widget";
import { VigilanzaViolazioniWidget } from "@/components/charts/vigilanza-violazioni-widget";
import { VigilanzaPanoramicaWidget } from "@/components/charts/vigilanza-panoramica-widget";
import { VigilanzaTipologieWidget } from "@/components/charts/vigilanza-tipologie-widget";
import { VigilanzaCasisticheWidget } from "@/components/charts/vigilanza-casistiche-widget";
import { VigilanzaSospensioniSettoreWidget } from "@/components/charts/vigilanza-sospensioni-settore-widget";
import { VigilanzaViolazioniDettaglioWidget } from "@/components/charts/vigilanza-violazioni-dettaglio-widget";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import { InfoModalVigilanza } from "@/components/ui/info-modal-vigilanza";
import { PageHero } from "@/components/ui/page-hero";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import { mille, decimale } from "@/components/home/format-home";
import vigilanza from "@/data/generated/vigilanza-inl.json";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/vigilanza",
  titolo: "Vigilanza sul Lavoro",
  descrizione:
    "Vigilanza 2021-2025: controlli INL, INPS e INAIL, tasso di irregolarità, lavoratori in nero, sospensioni art. 14 e patente a crediti.",
  tipo: "website",
});

// Ultimo anno della serie, dal dataset che alimenta i KPI sotto.
const SERIE = (vigilanza as unknown as { serie: Record<string, number | string>[] }).serie;
const VIG = SERIE[SERIE.length - 1] as unknown as {
  anno: number;
  controlliAvviati: number;
  ispezioniDefinite: number;
  tassoIrregolarita: number;
  lavoratoriInNero: number;
  sospensioni: number;
  violazioniSicurezza: number;
  recuperoEuro: number;
};
const mld = (n: number) => `${(n / 1_000_000_000).toFixed(2).replace(".", ",")} mld €`;

export default function VigilanzaPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/vigilanza", "Vigilanza sul lavoro")) }}
      />
      <PageHero
        eyebrow="Statistiche pubbliche · INL · INPS · INAIL"
        titolo="Vigilanza sul lavoro"
        lede="Quanti controlli ispettivi vengono fatti, quante aziende risultano irregolari e quanto emerge in contributi evasi. La serie 2021-2025 dell'attività di INL, INPS e INAIL, con il dettaglio su lavoro sommerso, sospensioni e violazioni in materia di sicurezza."
        meta={<span>Rapporto annuale INL 2025</span>}
        azioni={<InfoModalVigilanza />}
      />

      <RispostaBreve id="risposta-vigilanza">
        <p>
          Nel {VIG.anno} INL, INPS e INAIL hanno avviato {mille(VIG.controlliAvviati)} controlli e definito{" "}
          {mille(VIG.ispezioniDefinite)} ispezioni: il {decimale(VIG.tassoIrregolarita, 1)}% delle aziende
          ispezionate è risultata irregolare. Sono emersi {mille(VIG.lavoratoriInNero)} lavoratori in nero,{" "}
          {mille(VIG.sospensioni)} provvedimenti di sospensione dell&apos;attività e {mille(VIG.violazioniSicurezza)}{" "}
          violazioni in materia di salute e sicurezza, con {mld(VIG.recuperoEuro)} di contributi e premi
          recuperati. Fonte: Rapporto annuale INL {VIG.anno}.
        </p>
      </RispostaBreve>

      {/* 2. KPI di Sintesi */}
      <section className="doc-section" aria-label="Sintesi Vigilanza INL" id="vigilanza-in-numeri">
        <div className="doc-section-head">
          <h2>Quanto controlla l&apos;INL e cosa trova</h2>
          <p>
            Gli indicatori di sintesi dell&apos;ultimo anno disponibile (2025) e i confronti con il 2024.
            I dati coprono l&apos;attività complessiva di INL, INPS e INAIL.
          </p>
        </div>
        <VigilanzaKpi />
      </section>

      {/* 3. Serie Storica: Controlli e Tasso di Irregolarità / Sospensioni */}
      <section className="doc-section" aria-label="Serie Storica Vigilanza" id="serie-vigilanza">
        <div className="doc-section-head">
          <h2>I controlli, anno per anno</h2>
          <p>
            L&apos;andamento dei controlli avviati sul territorio nazionale e del tasso di irregolarità, oppure
            l&apos;evoluzione dei provvedimenti di sospensione dell&apos;attività imprenditoriale con la quota legata
            alle gravi violazioni in materia di sicurezza. Usa il toggle per alternare le due viste.
          </p>
        </div>
        <VigilanzaTrendWidget />
      </section>

      {/* 4. Violazioni, Lavoro Nero e Lavoratori Irregolari */}
      <section className="doc-section" aria-label="Violazioni e Lavoro Sommerso" id="violazioni-sommerso">
        <div className="doc-section-head">
          <h2>Violazioni accertate e lavoro sommerso</h2>
          <p>
            L&apos;esito dei controlli: le violazioni penali in materia di salute e sicurezza (D.Lgs. 81/2008),
            i lavoratori trovati completamente in nero e il totale dei lavoratori irregolari cui si riferiscono
            gli atti ispettivi. Il toggle consente di confrontare le tre serie.
          </p>
        </div>
        <VigilanzaViolazioniWidget />
      </section>

      {/* 4bis. Tipologie di violazioni registrate */}
      <section className="doc-section" aria-label="Tipologie di Violazioni Registrate" id="tipologie-violazioni">
        <div className="doc-section-head">
          <h2>Le tipologie di violazioni registrate</h2>
          <p>
            Il dettaglio dei fenomeni indagati negli atti ispettivi: lavoro nero, caporalato, interposizione
            fittizia di manodopera, distacco transnazionale, tutela dei minori, orario di lavoro, violazioni
            amministrative e penali per disciplina. Seleziona l&apos;anno per osservare la composizione.
          </p>
        </div>
        <VigilanzaTipologieWidget />
      </section>

      {/* 5. Recuperi, Sommerso e Patente a Crediti */}
      <section className="doc-section" aria-label="Recuperi e Patente a Crediti" id="recuperi-patente">
        <div className="doc-section-head">
          <h2>Recuperi, sommerso e patente a crediti</h2>
          <p>
            Il valore economico dell&apos;azione ispettiva e la nuova frontiera della patente a crediti nei cantieri:
            lo strumento introdotto dalla riforma del 2024 per alzare la soglia di responsabilità delle imprese.
          </p>
        </div>
        <VigilanzaPanoramicaWidget />
      </section>

      {/* 6. Sospensioni per settore: serie completa e composizione */}
      <section className="doc-section" aria-label="Sospensioni per Settore" id="sospensioni-settore">
        <div className="doc-section-head">
          <h2>Sospensioni per settore: la serie completa</h2>
          <p>
            L&apos;evoluzione 2018-2025 dei provvedimenti di sospensione per macro-settore, con la composizione
            tra lavoro nero e gravi violazioni in materia di salute e sicurezza (disponibile dal 2022).
          </p>
        </div>
        <VigilanzaSospensioniSettoreWidget />
      </section>

      {/* 7. Casistiche SSL: perché si sospende */}
      <section className="doc-section" aria-label="Casistiche Sospensioni SSL" id="casistiche-sospensioni">
        <div className="doc-section-head">
          <h2>Perché si sospende un&apos;attività</h2>
          <p>
            Le carenze che nel 2025 hanno fatto scattare la sospensione dell&apos;attività per gravi violazioni
            in materia di sicurezza: mancanza di DVR, protezioni verso il vuoto, POS, formazione.
          </p>
        </div>
        <VigilanzaCasisticheWidget />
      </section>

      {/* 8. Violazioni SSL per settore e ATECO */}
      <section className="doc-section" aria-label="Violazioni SSL per Settore e ATECO" id="violazioni-per-settore">
        <div className="doc-section-head">
          <h2>Dove si viola di più la sicurezza</h2>
          <p>
            Le violazioni accertate in materia di salute e sicurezza per settore produttivo (2021-2025)
            e per sezione ATECO (2021-2024), con la quota a rilevanza penale.
          </p>
        </div>
        <VigilanzaViolazioniDettaglioWidget />
      </section>

      <LinkCorrelati pagina="vigilanza" />
    </div>
  );
}