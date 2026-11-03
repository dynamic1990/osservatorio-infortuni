import { getInailView } from "@/lib/inail-infortuni";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { mille, decimale } from "./format-home";
import informoMortali from "@/data/generated/informo-mortali-analisi.json";

// Quota dei casi mortali con anzianità di lavoro entro i 6 mesi.
// Fonte: Infor.MO (dettaglio casi mortali), profilo "anzianita".
// Il campo copre solo i casi con anzianità dichiarata: la quota è calcolata
// su quel sottoinsieme, non sul totale dei mortali.
function quotaNeoassunti(anno: number): { quota: number; casi: number; totale: number } | null {
  const serie = informoMortali.profili.anzianita;
  const voce = serie.find((a) => a.anno === anno);
  if (!voce) return null;
  const brevi = new Set(["Fino a 7 giorni", ">7 gg - 1 mese", ">1-6 mesi"]);
  const totale = voce.voci.reduce((s, v) => s + v.count, 0);
  const casi = voce.voci.filter((v) => brevi.has(v.nome)).reduce((s, v) => s + v.count, 0);
  if (totale === 0) return null;
  return { quota: (casi / totale) * 100, casi, totale };
}

type Trend = { valore: string; nota: string; direzione: "su" | "giu" | "piatto" };

interface Kpi {
  icona: string;
  etichetta: string;
  valore: string;
  trend: Trend;
  fonte: string;
}

function deltaPerc(attuale: number, precedente: number): { pct: number; dir: "su" | "giu" | "piatto" } {
  if (!precedente) return { pct: 0, dir: "piatto" };
  const pct = ((attuale - precedente) / precedente) * 100;
  const arrotondato = Number(pct.toFixed(1));
  return {
    pct: arrotondato,
    dir: arrotondato > 0.05 ? "su" : arrotondato < -0.05 ? "giu" : "piatto",
  };
}

function formattaPct(pct: number): string {
  const segno = pct > 0 ? "+" : pct < 0 ? "\u2212" : "";
  return `${segno}${Math.abs(pct).toFixed(1).replace(".", ",")}%`;
}

export function HomeKpiStrip() {
  const { viste, meta } = getInailView();
  const indice = getIndiceIncidenza();

  // Ultimo anno consolidato della serie annuale INAIL.
  const serie = viste.serieAnnuale;
  const ultimo = serie[serie.length - 1];
  const precedente = serie[serie.length - 2];

  // Denunce: totale dell'ultimo anno contro il precedente.
  const dDenunce = deltaPerc(ultimo.casi, precedente.casi);

  // Mortali e indice dallo stesso dataset di incidenza, così numeratore e
  // denominatore vengono dalla stessa fonte e restano confrontabili.
  const nazUltimo = indice.nazionale[indice.nazionale.length - 1];
  const nazPrec = indice.nazionale[indice.nazionale.length - 2];
  const dMortali = deltaPerc(nazUltimo.mortali, nazPrec.mortali);
  const dIndice = deltaPerc(nazUltimo.indice, nazPrec.indice);

  // Incidenza per 10.000 occupati: la scala del prototipo, derivata dal
  // dato per 1.000 senza cambiare la fonte.
  const ogniDiecimila = decimale(nazUltimo.indice * 10, 1);

  const neo = quotaNeoassunti(2024);
  const annoNeo = 2024;

  const kpi: Kpi[] = [
    {
      icona: "\u25a4",
      etichetta: "Infortuni denunciati",
      valore: mille(ultimo.casi),
      trend: {
        valore: `${formattaPct(dDenunce.pct)} sull'anno precedente`,
        nota: `${ultimo.anno} vs ${precedente.anno}`,
        direzione: dDenunce.dir,
      },
      fonte: "INAIL, open data",
    },
    {
      icona: "\u2661",
      etichetta: "Infortuni mortali",
      valore: mille(nazUltimo.mortali),
      trend: {
        valore: `${formattaPct(dMortali.pct)} sull'anno precedente`,
        nota: `${nazUltimo.anno} vs ${nazPrec.anno}`,
        direzione: dMortali.dir,
      },
      fonte: "INAIL, open data",
    },
    {
      icona: "\u25a6",
      etichetta: "Infortuni ogni 10.000 occupati",
      valore: ogniDiecimila,
      trend: {
        valore: `${formattaPct(dIndice.pct)} sull'anno precedente`,
        nota: `occupati ${mille(nazUltimo.occupati)}`,
        direzione: dIndice.dir,
      },
      fonte: "INAIL + ISTAT/Eurostat",
    },
    {
      icona: "\u25c8",
      etichetta: "Morti con meno di 6 mesi di anzianità",
      valore: neo ? `${decimale(neo.quota, 1)}%` : "\u2014",
      trend: {
        valore: neo ? `${neo.casi} casi su ${neo.totale} con anzianità nota` : "dato non disponibile",
        nota: `Infor.MO, ${annoNeo}`,
        direzione: "piatto",
      },
      fonte: "INAIL Infor.MO",
    },
  ];

  return (
    <section className="numbers-panel" aria-labelledby="numeri-principali" id="numeri">
      <div className="section-heading">
        <h2 id="numeri-principali">
          I numeri principali{" "}
          <small>(ultimo anno consolidato: {ultimo.anno})</small>
        </h2>
        <a href="#serie-storica">Vai al quadro completo &rarr;</a>
      </div>

      <div className="kpi-grid">
        {kpi.map((k) => (
          <article className="kpi-card" key={k.etichetta}>
            <span className="kpi-icon" aria-hidden="true">
              {k.icona}
            </span>
            <strong>{k.valore}</strong>
            <span className="kpi-label">{k.etichetta}</span>
            <span className={`trend ${k.trend.direzione === "su" ? "bad" : k.trend.direzione === "giu" ? "good" : "flat"}`}>
              {k.trend.valore}
            </span>
            <span className="kpi-fonte">
              {k.trend.nota} &middot; {k.fonte}
            </span>
          </article>
        ))}
      </div>

      <p className="source-note" style={{ marginTop: 14 }}>
        Denunce e mortali dell&apos;anno {ultimo.anno}. L&apos;indice di incidenza usa gli occupati
        ISTAT/Eurostat 15-64 come denominatore. La quota di neoassunti riguarda i soli casi con
        anzianità dichiarata nel dettaglio Infor.MO, non l&apos;intero universo dei mortali.
        Estrazione dati: {new Date(meta.extractedAt).toLocaleDateString("it-IT", { month: "long", year: "numeric" })}.
      </p>
    </section>
  );
}
