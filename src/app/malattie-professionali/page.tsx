import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { MalattieKpi } from "@/components/charts/malattie-kpi";
import { MalattieAndamentoWidget } from "@/components/charts/malattie-andamento-widget";
import { MalattiePatologieWidget } from "@/components/charts/malattie-patologie-widget";
import { MalattieRegioniWidget } from "@/components/charts/malattie-regioni-widget";
import { MalattieDecessiWidget } from "@/components/charts/malattie-decessi-widget";
import { MalattieEsitiWidget } from "@/components/charts/malattie-esiti-widget";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import { InfoModalButton } from "@/components/ui/info-modal";
import { PageHero } from "@/components/ui/page-hero";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import { mille } from "@/components/home/format-home";
import malattie from "@/data/generated/malattie-professionali.json";
import esiti from "@/data/generated/malattie-esiti.json";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/malattie-professionali",
  titolo: "Malattie professionali: dati INAIL",
  descrizione:
    "Malattie professionali in Italia: denunce INAIL 2025-2026, patologie ICD-10 più denunciate, regioni, decessi 2021-2025 ed esiti delle pratiche.",
  tipo: "website",
});

// Cifre del blocco risposta: dal dataset, non scritte a mano.
const NAT = malattie.nazionale;
const CAT = Object.fromEntries(malattie.categorie.map((c) => [c.key, c])) as Record<string, { casi: number; quota: number }>;
// Il totale annuale non e' NAT.perAnno["2025"]: quello e' il parziale
// gennaio-ottobre, lo stesso periodo del 2026 citato nella prima frase.
// L'anno intero si ricava dalla serie degli esiti, dove ogni pratica e'
// riconosciuta, rigettata o in istruttoria.
const serieDen = (esiti as unknown as {
  denuncePerAnno?: { anno: number | string; riconosciute: number; rigettate: number; inIstruttoria: number }[];
}).denuncePerAnno ?? [];
const totaleDen = (anno: string) => {
  const r = serieDen.find((d) => String(d.anno) === anno);
  return r ? r.riconosciute + r.rigettate + r.inIstruttoria : 0;
};
const DEN_2025 = totaleDen("2025");
const den24 = totaleDen("2024");
const delta2025 = den24 > 0 ? ((DEN_2025 - den24) / den24) * 100 : 0;
// Variazione col segno esplicito: evita la scelta dell'articolo davanti al
// numero ("del 11,3%" / "dell'8%") e lascia leggere il verso a colpo d'occhio.
const conSegno = (n: number) =>
  `${n > 0 ? "+" : n < 0 ? "\u2212" : "\u00b1"}${Math.abs(n).toFixed(1).replace(".", ",")}%`;
const quota = (c?: { quota: number }) => (c ? c.quota.toFixed(1).replace(".", ",") : "—");

export default function MalattieProfessionaliPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/malattie-professionali", "Malattie professionali")) }}
      />
      <PageHero
        eyebrow="Open Data INAIL · Malattie professionali"
        titolo="Malattie professionali"
        lede="Patologie che emergono dopo anni di esposizione: rumore, sovraccarico biomeccanico, polveri, agenti cancerogeni. Le denunce protocollate nei primi dieci mesi del 2025 e del 2026, il raggruppamento clinico ICD-10, la distribuzione territoriale e i decessi riconosciuti dal 2021 al 2025."
        meta={<span>Denunce protocollate · aggiornamento semestrale</span>}
        azioni={<InfoModalButton />}
      />

      <RispostaBreve id="risposta-malattie">
        <p>
          Nei primi dieci mesi del 2026 l&apos;INAIL ha protocollato {mille(NAT.perAnno["2026"])} denunce di
          malattia professionale: {conSegno(NAT.confrontoPrimoSemestre.deltaPerc)} sullo stesso periodo del
          2025 ({mille(NAT.perAnno["2025"])}). Le più frequenti sono le patologie da sovraccarico biomeccanico:
          ernie e discopatie del rachide ({quota(CAT.RACHIDE)}%), spalla ({quota(CAT.SPALLA)}%) e sindromi
          canalicolari ({quota(CAT.CANALICOLARI)}%). Nel 2025 le denunce sono state{" "}
          {mille(DEN_2025)}, {conSegno(delta2025)} sul 2024. Fonte: open data INAIL.
        </p>
      </RispostaBreve>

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
            denuncia, alla rilevazione semestrale INAIL del 31/10/2026. Il dato verrà aggiornato
            a ogni nuova rilevazione.
          </p>
        </div>
        <MalattieEsitiWidget />
      </section>

      <LinkCorrelati pagina="malattie" />
    </div>
  );
}
