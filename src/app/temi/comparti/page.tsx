import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, datasetComparti, faqComparti } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import Link from "next/link";
import { ThemeHero } from "@/components/temi/theme-hero";
import { AtecoSettoriWidget } from "@/components/charts/ateco-settori-widget";
import { settoriTema } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";
import { isStimaIncidenza } from "@/lib/stime";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/comparti",
  titolo: "Infortuni per comparto produttivo (ATECO)",
  descrizione:
    "Incidenza e giornate perse per sezione ATECO: edilizia, trasporti, agricoltura, manifattura. Il rischio per comparto produttivo con dettaglio per divisione economica, normalizzato sugli occupati del settore.",
  tipo: "website",
});

export default function CompartiTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([datasetComparti(), faqComparti(), briciole("/temi/comparti", "Infortuni per comparto produttivo (ATECO)")]) }}
      />
      <ThemeHero
        aggiornatoIl={dataGenerazione("src/data/generated/inail-multidimensionale.json")}
        eyebrow="Economia"
        titolo={
          <>
            Quali lavori
            <br />
            fanno <em>male</em>
          </>
        }
        descrizione="Acqua e rifiuti, trasporti ed edilizia hanno tassi di incidenza che il manifatturiero non ha. Il denominatore è diverso per ogni sezione: gli occupati del settore, non quelli nazionali."
        kpi={[
          {
            etichetta: "Incidenza più alta",
            valore: settoriTema.indiceMax.nome,
            // Il 2025 settoriale e' una proiezione: un KPI che dice "ogni
            // 1.000 occupati" senza dirlo si legge come dato osservato.
            nota: `${decimale(settoriTema.indiceMax.indiceIncidenza, 1)} ogni 1.000 occupati · ${settoriTema.anno}${
              isStimaIncidenza(settoriTema.anno) ? " (stima)" : ""
            }`,
          },
          {
            etichetta: "Più casi mortali",
            valore: settoriTema.mortaliMax.nome,
            nota: `${mille(settoriTema.mortaliMax.mortali)} mortali · ${settoriTema.anno}`,
          },
          {
            etichetta: "Senza settore attribuito",
            valore: `${decimale(settoriTema.quotaSenzaSettore, 1)}%`,
            nota: `${mille(settoriTema.senzaSettore)} denunce su ${mille(settoriTema.totale)} · ${settoriTema.anno}`,
          },
        ]}
      />

      <section className="risposta-breve" aria-labelledby="risposta-comparti">
        <h2 id="risposta-comparti">In breve</h2>
        <p>
          Nel {settoriTema.anno} il comparto con l&apos;incidenza più alta è{" "}
          <strong>{settoriTema.indiceMax.nome}</strong>, {decimale(settoriTema.indiceMax.indiceIncidenza)}{" "}
          infortuni ogni 1.000 occupati del settore
          {isStimaIncidenza(settoriTema.anno)
            ? ` (valore stimato: gli occupati di settore ${settoriTema.anno} sono una proiezione sui totali)`
            : ""}
          . Per casi mortali guida{" "}
          <strong>{settoriTema.mortaliMax.nome}</strong>, {mille(settoriTema.mortaliMax.mortali)} casi. Il{" "}
          {decimale(settoriTema.quotaSenzaSettore)}% delle denunce non ha un settore attribuito, quindi
          la classifica copre il resto del fenomeno, non il totale.
        </p>
      </section>

      <section className="tema-panel" id="comparti-ateco">
        <div className="tema-panel-head">
          <h2>Comparti produttivi e attività economiche</h2>
          <p>
            Sezioni ATECO dalla A alla U, ordinate per incidenza. Apri un settore per vedere il trend 2020-2025 e
            il dettaglio per divisione economica a due cifre.
          </p>
        </div>
        <AtecoSettoriWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Le cause dietro i numeri</h2>
          <p>
            Il tasso dice dove accade, non perché. L&apos;archivio Infor.MO classifica i fattori
            causali dei casi mortali e gravi: qui si leggono per settore, con la dinamica
            dell&apos;evento e il contesto in cui è avvenuto.
          </p>
        </div>
        <Link href="/analisi-delle-cause" className="tema-cta">
          <span>
            <strong>Analisi delle cause (Infor.MO)</strong>
            <small>Dinamica degli eventi, fattori causali e profilo delle aziende nei casi mortali e gravi</small>
          </span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </section>
    
      <p className="source-note">
        La serie per comparto in CSV si scarica da <Link href="/fonti#scarica">Fonti e metodo</Link>.
      </p>
    </div>
  );
}
