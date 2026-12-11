import type { Metadata } from "next";
import { ThemeHero } from "@/components/temi/theme-hero";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { HomeKpiStrip } from "@/components/home/home-kpi-strip";
import { SerieDecennaleWidget } from "@/components/charts/serie-decennale-widget";
import { TrendDoppiaScalaWidget } from "@/components/charts/trend-doppia-scala-widget";
import { HeroCongiunturaleKpi } from "@/components/charts/hero-congiunturale-kpi";
import { andamento, territorio, ANNO_CORRENTE, ANNO_PRECEDENTE } from "@/lib/temi";
import { mille, decimale } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Andamento degli infortuni sul lavoro | Osservatorio Infortuni",
  description:
    "Dodici anni di denunce INAIL e casi mortali, con il tasso di incidenza normalizzato sugli occupati ISTAT/Eurostat: come cambia il fenomeno infortunistico dal 2014 al 2025, al netto delle variazioni della platea occupazionale.",
  alternates: { canonical: "/temi/andamento" },
};

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");
const pct = (n: number) => `${segno(n)}${Math.abs(n).toFixed(1).replace(".", ",")}%`;

export default function AndamentoTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <ThemeHero
        eyebrow="Tempo"
        titolo={
          <>
            Come cambiano
            <br />
            gli <em>infortuni</em>
          </>
        }
        descrizione="Prima il confronto con l'anno scorso, poi il trend lungo. I numeri assoluti da soli ingannano: quando l'occupazione cresce, più denunce possono voler dire più lavoro e non più rischio. Per questo accanto ai volumi c'è sempre il tasso rapportato agli occupati."
        kpi={[
          {
            etichetta: "Denunce",
            valore: mille(andamento.casi),
            nota: `${pct(andamento.casiDelta.percentuale)} vs ${ANNO_PRECEDENTE}`,
            direzione: andamento.casiDelta.direzione,
          },
          {
            etichetta: "Casi mortali",
            valore: mille(andamento.mortali),
            nota: `${pct(andamento.mortaliDelta.percentuale)} vs ${ANNO_PRECEDENTE}`,
            direzione: andamento.mortaliDelta.direzione,
          },
          {
            etichetta: "Infortuni ogni 10.000 occupati",
            valore: decimale(territorio.indiceNazionale * 10, 1),
            nota: `stessa scala del quadro nazionale (${territorio.anno})`,
          },
          {
            etichetta: "Minimo dei mortali nella serie",
            valore: mille(andamento.mortaliMinimo),
            nota: `dal ${andamento.primoAnnoSerie} al ${andamento.ultimoAnnoSerie}`,
          },
        ]}
      />

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Il punto di partenza: {ANNO_CORRENTE} contro {ANNO_PRECEDENTE}</h2>
          <p>
            Dati provvisori del periodo gennaio-ottobre messi a confronto con lo stesso periodo
            dell&apos;anno prima: è l&apos;unico confronto che non risente dei mesi ancora mancanti.
          </p>
        </div>
        <HeroCongiunturaleKpi />
      </section>

      <section className="tema-panel">
        <HomeTrendPanel />
      </section>

      <section className="tema-panel" id="serie-storica">
        <div className="tema-panel-head">
          <h2>Serie storica (2014 – 2025)</h2>
          <p>
            Dodici anni di denunce e casi mortali accanto agli occupati ISTAT/Eurostat. Ogni barra è
            un anno: il picco COVID del 2020 e il consolidamento successivo si leggono lungo l&apos;asse,
            non in un numero aggregato.
          </p>
        </div>
        <SerieDecennaleWidget />
      </section>

      <section className="tema-panel" id="evoluzione-incidenza">
        <div className="tema-panel-head">
          <h2>Volumi assoluti e tasso di incidenza</h2>
          <p>
            Doppia scala: le barre sono le denunce, la linea è il tasso ogni 1.000 occupati. Quando
            le due curve divergono, la spiegazione sta nella platea occupazionale, non nel rischio.
          </p>
        </div>
        <TrendDoppiaScalaWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>I numeri principali</h2>
          <p>
            Sintesi dell&apos;ultimo anno consolidato: denunce, mortali, incidenza e quota di vittime
            con meno di sei mesi di anzianità di lavoro.
          </p>
        </div>
        <HomeKpiStrip />
      </section>
    </div>
  );
}
