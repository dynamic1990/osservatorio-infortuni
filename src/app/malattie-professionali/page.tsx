import type { Metadata } from "next";
import { MalattieKpi } from "@/components/charts/malattie-kpi";
import { MalattieAndamentoWidget } from "@/components/charts/malattie-andamento-widget";
import { MalattiePatologieWidget } from "@/components/charts/malattie-patologie-widget";
import { MalattieRegioniWidget } from "@/components/charts/malattie-regioni-widget";
import { MalattieDecessiWidget } from "@/components/charts/malattie-decessi-widget";
import { MalattieEsitiWidget } from "@/components/charts/malattie-esiti-widget";
import { InfoModalButton } from "@/components/ui/info-modal";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Malattie Professionali | Osservatorio Infortuni sul Lavoro",
  description:
    "Dashboard sulle malattie professionali in Italia: denunce INAIL a confronto tra i semestri 2025 e 2026, patologie ICD-10 più denunciate, distribuzione per regione, decessi per malattia professionale riconosciuta (2021-2025) e conteggio preciso di denunce riconosciute, rigettate e in istruttoria alla rilevazione semestrale INAIL.",
  alternates: { canonical: "/malattie-professionali" },
};

export default function MalattieProfessionaliPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <PageHero
        eyebrow="Open Data INAIL · Malattie professionali"
        titolo="Osservatorio Malattie Professionali"
        lede="Le malattie professionali raccontano il lato meno visibile della sicurezza sul lavoro: patologie che emergono dopo anni di esposizione a rumore, sovraccarico biomeccanico, polveri e agenti cancerogeni. Denunce protocollate a confronto tra i primi semestri 2025 e 2026, raggruppamento clinico ICD-10, distribuzione territoriale e decessi riconosciuti nel quinquennio 2021-2025."
        meta={<span>Denunce protocollate · aggiornamento semestrale</span>}
        azioni={<InfoModalButton />}
      />

      {/* KPI di sintesi */}
      <section className="doc-section" aria-label="Sintesi malattie professionali">
        <MalattieKpi />
      </section>

      {/* Andamento mensile confronto semestri */}
      <section className="doc-section" aria-label="Andamento mensile denunce" id="denunce-mensili">
        <div className="doc-section-head">
          <h2>Denunce mensili: gennaio-ottobre 2025 vs 2026</h2>
          <p>
            Il confronto mese per mese a pari periodo mostra un aumento diffuso delle denunce di
            malattia professionale protocollate nei primi dieci mesi del 2026 rispetto allo stesso periodo
            del 2025.
          </p>
        </div>
        <MalattieAndamentoWidget />
      </section>

      {/* Patologie */}
      <section className="doc-section" aria-label="Patologie denunciate" id="patologie-comuni">
        <div className="doc-section-head">
          <h2>Le patologie più denunciate</h2>
          <p>
            I codici ICD-10 del dataset INAIL sono raggruppati in categorie cliniche leggibili:
            il quadro è dominato dalle malattie muscolo-scheletriche da sovraccarico biomeccanico,
            seguite da ipoacusia da rumore e sindromi canalicolari. Tocca una voce per i codici
            specifici più frequenti.
          </p>
        </div>
        <MalattiePatologieWidget />
      </section>

      {/* Mappa regionale */}
      <section className="doc-section" aria-label="Distribuzione territoriale" id="distribuzione-territoriale">
        <div className="doc-section-head">
          <h2>Distribuzione territoriale delle denunce</h2>
          <p>
            La geografia delle denunce riflette la sede INAIL competente per la protocollazione:
            un indicatore dell&apos;attività di denuncia e gestione, non della distribuzione del rischio.
          </p>
        </div>
        <MalattieRegioniWidget />
      </section>

      {/* Decessi */}
      <section className="doc-section" aria-label="Decessi per malattia professionale" id="decessi-malattia">
        <div className="doc-section-head">
          <h2>Decessi per malattia professionale riconosciuta</h2>
          <p>
            L&apos;eredità più pesante delle esposizioni professionali: i decessi riconosciuti
            dall&apos;INAIL nel quinquennio 2021-2025, con il peso delle malattie da amianto
            (silicosi e asbestosi) che continuano a manifestarsi a distanza di decenni.
          </p>
        </div>
        <MalattieDecessiWidget />
      </section>

      {/* Esiti delle denunce */}
      <section className="doc-section" aria-label="Esiti delle denunce malattie professionali" id="riconoscimento-denunce">
        <div className="doc-section-head">
          <h2>Quante denunce vengono riconosciute?</h2>
          <p>
            Le denunce raccontano metà della storia: l&apos;esito arriva dopo. Qui il conteggio
            esatto delle pratiche riconosciute, rigettate e ancora in istruttoria, per anno di
            denuncia, alla rilevazione semestrale INAIL del 30/04/2026. Il dato verrà aggiornato
            a ogni nuova rilevazione.
          </p>
        </div>
        <MalattieEsitiWidget />
      </section>
    </div>
  );
}
