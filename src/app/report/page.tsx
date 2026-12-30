import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import ReportExplorer from "@/components/report/report-explorer";
import { PageHero } from "@/components/ui/page-hero";
import { DATA_AGGIORNAMENTO, REPORT } from "@/data/report";

export const metadata: Metadata = metaPagina({
  percorso: "/report",
  titolo: "Report",
  descrizione:
    "Report brevi sui dati INAIL: infortuni, morti sul lavoro, malattie professionali, vigilanza e cause, con fonti e metodo.",
  tipo: "website",
});

export default function ReportIndexPage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/report", "Report")) }}
      />
      <PageHero
        eyebrow="Report · dati e contesto"
        titolo="I report, una domanda per volta"
        lede="Un report per ogni domanda che arriva più spesso. Cinque minuti di lettura, i dati aggiornati e il link alla fonte accanto a ogni numero."
        meta={<span>{REPORT.length} report · ogni numero con la sua fonte</span>}
      />

      <section aria-labelledby="report-esplora">
        <div className="doc-section-head">
          <h2 id="report-esplora">Esplora i report</h2>
        </div>
        <ReportExplorer reports={REPORT} latestDate={DATA_AGGIORNAMENTO} />
      </section>
    </div>
  );
}
