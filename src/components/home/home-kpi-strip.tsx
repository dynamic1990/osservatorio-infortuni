import { getInailView } from "@/lib/inail-infortuni";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { mille, decimale } from "./format-home";
import { NotaGrafico } from "../charts/nota-grafico";
import giornatePerse from "@/data/generated/giornate-perse.json";

type Trend = { valore: string; nota: string; direzione: "su" | "giu" | "piatto" };

interface Kpi {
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

// Niente sparkline accanto ai numeri.
// Ogni tratto aveva scala verticale propria, nessun anno, nessun asse: lo
// stesso segno "che sale" poteva essere un +2% o un +40%, e il lettore non
// aveva modo di distinguerlo. Il trend utile e' gia' scritto sotto forma di
// numero e percentuale, ed e' verificabile. Chi vuole la forma della serie
// va al quadro completo, dove la serie ha anni e assi veri.

export function HomeKpiStrip() {
  const { viste } = getInailView();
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

  // Il titolo della fascia dice la direzione dell'anno, ma solo se i dati la
  // confermano: se in un anno le denunce scendono o i morti salgono, un titolo
  // scritto a mano mentirebbe il giorno dopo. In quel caso resta la formula
  // neutra, che non promette niente.
  const titoloKpi =
    dDenunce.dir === "su" && dMortali.dir === "giu"
      ? `Il ${ultimo.anno}: più denunce, meno morti`
      : `I numeri del ${ultimo.anno}`;

  // Incidenza per 1.000 occupati: la stessa scala usata nella mappa e nei
  // temi. Il "per 10.000" produceva 258,3, un numero che non si legge a colpo
  // d'occhio e che costringeva a un cambio di unità dentro la stessa pagina.
  const ogniMille = decimale(nazUltimo.indice, 1);

  // In itinere: stesso dataset multidimensionale e stesso anno consolidato
  // La quarta colonna parlava di infortuni in itinere: un quarto modo di
  // contare la stessa cosa gia' contata dalle prime tre. Al suo posto sta
  // l'unica grandezza della fascia che non e' una frequenza ma un tempo:
  // quante giornate di lavoro si perdono, in valore assoluto e ogni 1.000
  // occupati. Le giornate sono lo stesso dataset delle altre colonne (INAIL
  // open data) e lo stesso anno consolidato, quindi la riga resta omogenea.
  const giornate = giornatePerse as unknown as {
    serie: Array<{
      anno: string;
      giorni: number;
      giorniPer1000Occupati: number;
      casiAperti: number;
      quotaAperti: number;
      occupati: number;
    }>;
    copertura: { intervallo: { minGiorni: number; maxGiorni: number } };
  };
  const gOra = giornate.serie[giornate.serie.length - 1];
  const gPrima = giornate.serie[giornate.serie.length - 2];
  const dIncidenzaGiorni = deltaPerc(gOra.giorniPer1000Occupati, gPrima.giorniPer1000Occupati);

  // Un anno con molte pratiche aperte ha meno giornate contate di quante ne
  // avra' a chiusura: il KPI dichiara il minimo e la nota dice perche'.
  const annoAperto = gOra.quotaAperti >= 3;

  // Il -12,5% che si legge nel trend e' calcolato sul valore osservato, che
  // per il 2025 e' un minimo: mostrarlo da solo contraddirebbe la pagina
  // tematica, dove a pratica chiusa il calo e' piu' contenuto. La nota in
  // calce riporta l'intervallo, cosi' le due pagine dicono la stessa cosa.
  // I due estremi si riportano per 1.000 occupati, come il trend: confrontare
  // una percentuale calcolata sui tassi con una calcolata sui totali
  // mescolerebbe due misure che differiscono proprio per la crescita degli
  // occupati.
  const tassoStimato = (giorni: number) =>
    gOra.occupati > 0 ? (giorni / gOra.occupati) * 1000 : 0;
  const caloStimato = annoAperto
    ? {
        min:
          ((tassoStimato(giornate.copertura.intervallo.minGiorni) - gPrima.giorniPer1000Occupati) /
            gPrima.giorniPer1000Occupati) *
          100,
        max:
          ((tassoStimato(giornate.copertura.intervallo.maxGiorni) - gPrima.giorniPer1000Occupati) /
            gPrima.giorniPer1000Occupati) *
          100,
      }
    : null;

  const kpi: Kpi[] = [
    {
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
      etichetta: "Infortuni ogni 1.000 occupati",
      valore: ogniMille,
      trend: {
        valore: `${formattaPct(dIndice.pct)} sull'anno precedente`,
        nota: `occupati ${mille(nazUltimo.occupati)}`,
        direzione: dIndice.dir,
      },
      fonte: "INAIL + ISTAT/Eurostat",
    },
    {
      etichetta: "Giornate perse",
      // Milioni, non l'intero: "10.318.136" non sta nella colonna a nessun
      // corpo leggibile, e un numero che va a capo si legge come due numeri.
      // La cifra esatta sta nella nota e nella pagina tematica.
      valore: `${decimale(gOra.giorni / 1_000_000, 2)} mln`,
      trend: {
        valore: `${decimale(gOra.giorniPer1000Occupati, 1)} ogni 1.000 occupati (${formattaPct(dIncidenzaGiorni.pct)})`,
        nota: `${gOra.anno} vs ${gPrima.anno}${annoAperto ? ` \u00b7 ${decimale(gOra.quotaAperti, 1)}% pratiche aperte, valore minimo` : ""}`,
        direzione: dIncidenzaGiorni.dir,
      },
      fonte: "INAIL + ISTAT/Eurostat",
    },
  ];

  return (
    <section className="numbers-panel" aria-labelledby="numeri-principali" id="numeri">
      <div className="section-heading">
        <h2 id="numeri-principali">
          {titoloKpi}{" "}
          <small>(ultimo anno consolidato)</small>
        </h2>
        <a href="/temi/andamento">Tutti i dati sull&apos;andamento &rarr;</a>
      </div>

      <div className="kpi-grid">
        {kpi.map((k) => (
          <article className="kpi-card" key={k.etichetta}>
            <div className="kpi-top">
            </div>
            <strong>{k.valore}</strong>
            <span className="kpi-label">{k.etichetta}</span>
            {/* La freccia accompagna il numero: la direzione si legge senza
                decodificare il colore. Prima c'era solo la tinta, e il rosso
                su "+1,2%" e il verde su "-3,3%" richiedevano di sapere che
                su questo sito il rosso e' il peggioramento. */}
            <span className={`trend ${k.trend.direzione === "su" ? "bad" : k.trend.direzione === "giu" ? "good" : "flat"}`}>
              <span aria-hidden="true">
                {k.trend.direzione === "su" ? "\u2197" : k.trend.direzione === "giu" ? "\u2198" : "\u2192"}
              </span>
              {k.trend.valore}
            </span>
            <span className="kpi-fonte">
              {k.trend.nota} &middot; {k.fonte}
            </span>
          </article>
        ))}
      </div>

      {/* Il -12,5% del KPI e' calcolato sul 2025 osservato, che pero' e' un
          minimo: se la riga che lo dice restasse dentro il richiudibile, il
          numero grande resterebbe falso finche' nessuno apre. Quindi la
          correzione sta fuori, in una riga sola; fonte e base di calcolo,
          che servono a chi vuole verificare, stanno dentro. */}
      {annoAperto && caloStimato && (
        <p className="source-note">
          Le giornate {gOra.anno} sono un minimo: {decimale(gOra.quotaAperti, 1)}% delle pratiche
          è ancora aperto. A pratica chiusa il calo sul {gPrima.anno} è stimato tra{" "}
          {formattaPct(caloStimato.max)} e {formattaPct(caloStimato.min)}, non{" "}
          {formattaPct(dIncidenzaGiorni.pct)}.
        </p>
      )}

      <NotaGrafico titolo="Fonte e base di calcolo di questi numeri">
        <p>
          Denunce, mortali, indice e giornate perse: {ultimo.anno}, INAIL open data. Indice
          calcolato sugli occupati ISTAT/Eurostat 15-64. &Egrave; l&apos;ultimo anno consolidato,
          non una stima: il 2026 &egrave; in corso e non compare qui.
          {annoAperto && (
            <>
              {" "}Nelle giornate perse mancano le giornate delle pratiche non ancora definite:
              il valore &egrave; quindi un minimo, non un consuntivo.
            </>
          )}
        </p>
      </NotaGrafico>
    </section>
  );
}
