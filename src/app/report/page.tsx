import type { Metadata } from "next";
import ReportExplorer, { type ReportItem } from "@/components/report/report-explorer";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = {
  title: "Report | Osservatorio Infortuni sul Lavoro",
  description:
    "Report brevi sui dati INAIL: infortuni, morti sul lavoro, malattie professionali, vigilanza e cause, con fonti e metodo.",
  alternates: { canonical: "/report" },
};

const REPORT: ReportItem[] = [
  {
    href: "/report/vigilanza-sul-lavoro",
    name: "Report vigilanza sul lavoro",
    title: "Vigilanza sul lavoro in Italia: ispezioni, lavoro nero e violazioni (2021-2025)",
    date: "17 ottobre 2026",
    isoDate: "2026-10-17",
    description:
      "112.768 ispezioni definite nel 2025 e il 74% delle aziende irregolari: controlli INL, lavoratori in nero, sospensioni, violazioni sicurezza e patente a crediti, con i dati ufficiali.",
    tags: ["Vigilanza", "Lavoro nero", "Ispezioni INL", "Patente a crediti"],
    area: "sicurezza-vigilanza",
  },
  {
    href: "/report/malattie-professionali-piu-denunciate",
    name: "Report malattie professionali",
    title: "Malattie professionali più denunciate in Italia (dati 2025-2026)",
    date: "10 dicembre 2026",
    isoDate: "2026-11-11",
    description:
      "98.312 denunce nel 2025, record da 26 anni: le patologie più comuni (rachide, spalla, tunnel carpale), i decessi, i tassi di riconoscimento e perché i numeri crescono, con i dati INAIL.",
    tags: ["Malattie professionali", "Dati INAIL", "Sovraccarico biomeccanico"],
    area: "dati-tendenze",
  },
  {
    href: "/report/lavori-piu-pericolosi-in-italia",
    name: "Report lavori più pericolosi",
    title: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
    date: "19 ottobre 2026",
    isoDate: "2026-10-19",
    description:
      "Costruzioni e agricoltura in testa alle morti sul lavoro nei casi analizzati da Infor.MO (2010-2024): 3.766 casi, la caduta dall'alto come prima causa, i settori e i profili delle vittime, con dati INAIL.",
    tags: ["Morti sul lavoro", "Infor.MO", "Settori a rischio"],
    area: "sicurezza-vigilanza",
  },
  {
    href: "/report/infortunio-in-itinere",
    name: "Report infortunio in itinere",
    title: "Infortunio in itinere: cos'è, quando è riconosciuto, quanti casi in Italia",
    date: "16 ottobre 2026",
    isoDate: "2026-10-16",
    description:
      "106.581 denunce in itinere nel 2025, in crescita costante. La normativa (art. 12 D.Lgs. 38/2000), i requisiti di riconoscimento, la classifica per regione e i dati aggiornati a ottobre 2026.",
    tags: ["Infortunio in itinere", "Normativa", "Dati INAIL"],
    area: "normativa-tutele",
  },
  {
    href: "/report/relazione-annuale-inail-2025",
    name: "Report Relazione annuale INAIL",
    title: "Relazione annuale INAIL 2025: meno morti sul lavoro, boom di malattie professionali",
    date: "23 settembre 2026",
    isoDate: "2026-09-23",
    description:
      "1.198 morti sul lavoro (-3,3%), 600.000 denunce di infortunio e 98.312 malattie professionali, record degli ultimi 26 anni. I dati presentati alla Camera e il PDF ufficiale.",
    tags: ["Relazione annuale", "Morti sul lavoro", "Malattie professionali", "Scarica PDF"],
    area: "dati-tendenze",
  },
  {
    href: "/report/infortuni-1-semestre-2026",
    name: "Report overview infortuni",
    title: "Infortuni sul lavoro 2026: più denunce e più casi mortali",
    date: "10 dicembre 2026",
    isoDate: "2026-12-10",
    description:
      "Quanti infortuni sono stati denunciati nei primi dieci mesi del 2026? 518.886 denunce (+4,33%) e 951 morti (+6,14%) su tutte le 20 regioni, con il terzo trimestre a +14,8% sulla mortalità.",
    tags: ["Infortuni", "Morti sul lavoro", "Dati INAIL"],
    area: "dati-tendenze",
  },
];

export default function ReportIndexPage() {
  return (
    <main className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <PageHero
        eyebrow="Report · dati e contesto"
        titolo="Report"
        lede="Report brevi per chi vuole i numeri senza navigare l'intera app. Ogni report parte da una domanda frequente, risponde con i dati aggiornati e incrocia le fonti dell'Osservatorio: infortuni, malattie professionali, vigilanza, cause e casi mortali."
        meta={<span>Lettura in cinque minuti · ogni numero con la sua fonte</span>}
      />

      <section aria-labelledby="report-esplora">
        <div className="doc-section-head">
          <h2 id="report-esplora">Esplora i report</h2>
        </div>
        <ReportExplorer reports={REPORT} latestDate="17 ottobre 2026" />
      </section>
    </main>
  );
}