import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { CronacaInfortuniClient } from "@/components/charts/cronaca-infortuni-client";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/cronaca-infortuni",
  titolo: "Cronaca di infortuni",
  descrizione:
    "Rassegna stampa automatica degli infortuni gravi e mortali sul lavoro in Italia: archivio fino a 365 giorni con copertura dichiarata, KPI di periodo, mappa regionale e timeline filtrabile per categoria, regione, periodo e parole chiave. Indicatore congiunturale della cronaca, non dati INAIL.",
  tipo: "website",
});

export default function CronacaInfortuniPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/cronaca-infortuni", "Cronaca di infortuni")) }}
      />
      <PageHero
        eyebrow="Rassegna stampa · Google News RSS"
        titolo="Cronaca di infortuni"
        lede={
          <>
            Gli infortuni gravi e mortali raccontati dai giornali italiani, giorno per giorno.
            Una rassegna automatica legge le testate nazionali e locali, scarta gli articoli che
            non riguardano il lavoro e mette in ordine i fatti rimasti.
          </>
        }
        meta={
          <>
            <span>Aggiornamento giornaliero</span>
            <span>Archivio fino a 365 giorni</span>
            <span>Ogni voce rimanda all&apos;articolo originale</span>
          </>
        }
      />

      {/* Come si legge la cronaca: la classificazione cambia il significato di
          una voce, quindi va detta prima della timeline, non in una nota a
          fondo pagina. */}
      <section className="doc-section" aria-label="Come si legge la cronaca">
        <div className="doc-section-head">
          <h2>Come si legge la cronaca</h2>
        </div>
        <div className="prose">
          <p>
            Ogni voce è classificata in base al contenuto: <strong>mortale</strong> quando racconta
            un infortunio con esito fatale, <strong>grave</strong> quando l&apos;evento non è mortale
            ma ha provocato conseguenze serie (amputazioni, prognosi riservata), <strong>analisi</strong>{" "}
            per gli approfondimenti che commentano i numeri e il fenomeno: bilanci di periodo, dati
            INAIL, appelli, cerimonie e processi, anche quando citano &laquo;morti sul lavoro&raquo;.
            Il tag riflette la natura dell&apos;articolo e non cambia con il passare del tempo.
          </p>
          <p>
            I numeri di questa pagina sono un indicatore congiunturale della rassegna stampa:{" "}
            <strong>non sostituiscono</strong> i dati ufficiali INAIL, disponibili nella sezione
            statistiche.
          </p>
        </div>
      </section>

      <CronacaInfortuniClient />
    </div>
  );
}
