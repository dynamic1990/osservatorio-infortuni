import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, faqEuropa } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import { ThemeHero } from "@/components/temi/theme-hero";
import { BenchmarkEurostatWidget } from "@/components/charts/benchmark-eurostat-widget";
import { benchmarkTema } from "@/lib/temi";
import { decimale } from "@/components/home/format-home";
import { RispostaBreve } from "@/components/ui/risposta-breve";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/europa",
  titolo: "Italia in Europa: benchmark UE",
  descrizione:
    "Il tasso di incidenza standardizzato Eurostat (ESAW) e la posizione dell'Italia rispetto a Francia, Spagna, Germania e media UE-27.",
  tipo: "website",
});

export default function EuropaTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([faqEuropa(), briciole("/temi/europa", "L'Italia in Europa: benchmark Eurostat")]) }}
      />
      <ThemeHero
        aggiornatoIl={dataGenerazione("src/data/generated/eurostat-benchmark.json")}
        eyebrow="Confronto"
        titolo={
          <>
            L&apos;Italia
            <br />
            in <em>Europa</em>
          </>
        }
        descrizione="Confrontare i numeri grezzi tra paesi non regge: cambiano la popolazione, le regole di denuncia e il perimetro di ciò che viene registrato. Il tasso standardizzato Eurostat (ESAW) depura le differenze demografiche e mette tutti sullo stesso denominatore."
        kpi={[
          {
            etichetta: "Italia",
            valore: decimale(benchmarkTema.italia ?? 0, 2),
            nota: `mortali ogni 100.000 occupati · ${benchmarkTema.anno}`,
          },
          {
            etichetta: "Posizione",
            valore: `${benchmarkTema.posizione}° su ${benchmarkTema.totalePaesi}`,
            nota: "dal tasso più alto al più basso",
          },
        ]}
      />

      <RispostaBreve id="risposta-europa">
        <p>
          Nel {benchmarkTema.anno} l&apos;Italia ha un tasso di {decimale(benchmarkTema.italia ?? 0, 2)} infortuni
          mortali ogni centomila occupati, contro una media UE-27 di{" "}
          {decimale(benchmarkTema.mediaUE ?? 0, 2)}: è il {benchmarkTema.posizione}º valore su{" "}
          {benchmarkTema.totalePaesi} paesi confrontati. Il tasso più alto è{" "}
          {benchmarkTema.massimo?.nome} con {decimale(benchmarkTema.massimo?.tassoIncidenzaStandardizzato ?? 0, 2)},
          il più basso {benchmarkTema.minimo?.nome} con{" "}
          {decimale(benchmarkTema.minimo?.tassoIncidenzaStandardizzato ?? 0, 2)}. Il dato è standardizzato
          Eurostat (ESAW) e riguarda i soli infortuni mortali: la propensione alla denuncia non è corretta
          dal tasso.
        </p>
      </RispostaBreve>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Benchmark europeo</h2>
          <p>
            Serie storica per i paesi di confronto e classifica dell&apos;ultimo anno disponibile.
            La media UE-27 è la linea di riferimento: sopra significa più mortali per occupato,
            sotto meno.
          </p>
        </div>
        <BenchmarkEurostatWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Come si legge questo confronto</h2>
          <p>
            Il tasso ESAW copre i soli infortuni mortali e usa la popolazione occupata come
            denominatore. Un paese che denuncia di più può sembrare peggiore pur avendo lo stesso
            rischio reale: la propensione alla denuncia è una variabile che il tasso non corregge.
            Il confronto serve a collocare l&apos;Italia in un ordine di grandezza, non a stabilire
            una graduatoria di merito.
          </p>
        </div>
      </section>
    </div>
  );
}
