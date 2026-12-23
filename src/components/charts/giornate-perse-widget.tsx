"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts";
import giornate from "@/data/generated/giornate-perse.json";
import { NotaGrafico } from "./nota-grafico";
import { SelettoreAnno } from "./selettore-anno";
import { FiltroModalita, type ModalitaState } from "./filtro-modalita";
import { compactNumber, decimale, exactNumber } from "@/lib/format";
import { ACCENT, GRID, MODAL_COLORS, AXIS } from "@/lib/palette";

interface RigaSerie {
  anno: string;
  giorni: number;
  giorniLavoro: number;
  giorniItinere: number;
  casi: number;
  casiLavoro: number;
  casiItinere: number;
  casiConGiorni: number;
  casiConGiorniLavoro: number;
  casiConGiorniItinere: number;
  durataMediaLavoro: number;
  durataMediaItinere: number;
  casiAperti: number;
  quotaAperti: number;
  durataMedia: number;
  durataMediaDefiniti: number;
  occupati: number;
  giorniPer1000Occupati: number;
  giorniStimati: number;
  giorniStimatiPer1000Occupati: number;
  vintageOmogeneo: boolean;
}

interface Backtest {
  anno: string;
  baseRilevazione: string;
  confrontoRilevazione: string;
  giorniOsservatiBase: number;
  quotaApertiBase: number;
  giorniStimati: number;
  giorniOsservatiFinali: number;
  errorePerc: number;
  deltaTotale: number;
  deltaDaCasiAperti: number;
  deltaDaRevisioni: number;
  casiApertiBase: number;
  casiApertiAgganciati: number;
  giorniPerCasoGiaAperto: number;
  tassoRevisioniPerc: number;
}

interface Copertura {
  osservato: { giorni: number; giorniPer1000Occupati: number };
  metodoAggregato: { giorni: number; giorniPer1000Occupati: number; nota: string };
  stimeEmpiriche: Array<{ basataSu: string; giorni: number; giorniPer1000Occupati: number }>;
  intervallo: { minGiorni: number; maxGiorni: number };
}

interface Artefatto {
  generatedAt: string;
  periodo: { annoDa: number; annoA: number };
  serie: RigaSerie[];
  backtest: Backtest[];
  copertura: Copertura;
  avvertenza: { anno: string; quotaAperti: number; giorniOsservati: number; giorniStimati: number; testo: string };
  metodo: Record<string, string>;
  limiti: string[];
}

const dati = giornate as unknown as Artefatto;

type Metrica = "assoluto" | "perOccupati" | "durata";

const METRICA_LABEL: Record<Metrica, string> = {
  assoluto: "Giornate totali",
  perOccupati: "Giornate / 1.000 occupati",
  durata: "Durata media per caso",
};

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");
const pct = (n: number) => `${segno(n)}${Math.abs(n).toFixed(1).replace(".", ",")}%`;
const num = (n: number) => n.toLocaleString("it-IT", { maximumFractionDigits: 2 });

/** Anno ancora aperto: la sua cifra e' un minimo, non un consuntivo. */
const annoAperto = (r: RigaSerie) => r.quotaAperti >= 3;

export function GiornatePerseWidget() {
  const serie = useMemo(() => dati.serie, []);
  const [metrica, setMetrica] = useState<Metrica>("assoluto");
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });
  const [annoSel, setAnnoSel] = useState<string>(() => serie[serie.length - 1].anno);

  const ambito: "totale" | "lavoro" | "itinere" =
    modalita.lavoro && modalita.itinere ? "totale" : modalita.lavoro ? "lavoro" : "itinere";

  const valore = (r: RigaSerie): number => {
    if (metrica === "durata") {
      if (ambito === "lavoro") return r.durataMediaLavoro;
      if (ambito === "itinere") return r.durataMediaItinere;
      return r.durataMedia;
    }
    if (metrica === "perOccupati") {
      const giorni = ambito === "lavoro" ? r.giorniLavoro : ambito === "itinere" ? r.giorniItinere : r.giorni;
      return r.occupati > 0 ? (giorni / r.occupati) * 1000 : 0;
    }
    return ambito === "lavoro" ? r.giorniLavoro : ambito === "itinere" ? r.giorniItinere : r.giorni;
  };

  const riga = useMemo(() => serie.find((r) => r.anno === annoSel) ?? serie[serie.length - 1], [serie, annoSel]);
  const iRiga = serie.findIndex((r) => r.anno === riga.anno);
  const precedente = iRiga > 0 ? serie[iRiga - 1] : null;

  const vCorrente = valore(riga);
  const vPrecedente = precedente ? valore(precedente) : null;
  const deltaAss = vPrecedente !== null ? vCorrente - vPrecedente : null;
  const deltaPerc = vPrecedente ? ((vCorrente - vPrecedente) / vPrecedente) * 100 : null;

  const chartData = useMemo(
    () =>
      serie.map((r) => {
        const v = valore(r);
        const aperto = annoAperto(r);
        return {
          anno: r.anno,
          valore: Number(v.toFixed(2)),
          // La stima ha senso solo dove la pratica non e' chiusa. Sugli anni
          // definiti il valore stimato differisce di poco dall'osservato, e
          // disegnarlo comunque faceva sembrare che anche il 2021-2024 fossero
          // numeri ipotetici: una linea tratteggiata sopra cinque anni veri.
          //
          // Con un solo canale selezionato la stima non compare: l'artefatto
          // la calcola sul totale, e disegnarla sopra una barra di solo lavoro
          // o solo itinere confronterebbe due perimetri diversi.
          stimato:
            metrica === "durata" || !aperto || ambito !== "totale"
              ? null
              : Number(
                  (metrica === "perOccupati"
                    ? (r.giorniStimati / r.occupati) * 1000
                    : r.giorniStimati
                  ).toFixed(2)
                ),
          aperto,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [serie, metrica, ambito]
  );

  const unita = metrica === "durata" ? " gg" : metrica === "perOccupati" ? "" : "";

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-1)" }}>
          {(["assoluto", "perOccupati", "durata"] as Metrica[]).map((m) => (
            <button key={m} onClick={() => setMetrica(m)} className={`btn-pill ${metrica === m ? "active" : ""}`}>
              {METRICA_LABEL[m]}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
          <SelettoreAnno anni={serie.map((r) => r.anno)} valore={riga.anno} onChange={setAnnoSel} label="Anno" />
          <FiltroModalita value={modalita} onChange={setModalita} size="sm" />
        </div>
      </div>

      {/* Lettura in cifre: anno selezionato, delta vs precedente, e per il
          2025 l'avvertenza che la cifra e' un minimo. */}
      <div className="giornate-kpi">
        <div className="giornate-kpi-main">
          <div className="giornate-kpi-label">
            {METRICA_LABEL[metrica]} · {riga.anno}
            {ambito !== "totale" && (ambito === "lavoro" ? " · lavoro" : " · itinere")}
          </div>
          <div className="giornate-kpi-value">
            {metrica === "durata" ? decimale(vCorrente, 2) : num(Math.round(vCorrente))}
            <span className="giornate-kpi-unit">
              {metrica === "durata" ? " giorni per caso" : metrica === "perOccupati" ? " ogni 1.000" : " giornate"}
            </span>
          </div>
          {deltaAss !== null && deltaPerc !== null && (
            <div className={`giornate-kpi-delta ${deltaAss < 0 ? "is-meno" : "is-piu"}`}>
              {segno(deltaAss)}
              {metrica === "durata" ? decimale(Math.abs(deltaAss), 2) : num(Math.abs(Math.round(deltaAss)))}
              {unita} · {pct(deltaPerc)} vs {precedente?.anno}
            </div>
          )}
        </div>

        <div className="giornate-kpi-side">
          <div>
            <span className="giornate-kpi-side-label">Casi con giornate</span>
            <strong>{exactNumber(riga.casiConGiorni)}</strong>
          </div>
          <div>
            <span className="giornate-kpi-side-label">Pratiche aperte</span>
            <strong className={annoAperto(riga) ? "is-warn" : undefined}>
              {exactNumber(riga.casiAperti)} ({decimale(riga.quotaAperti, 1)}%)
            </strong>
          </div>
          <div>
            {/* "Occupati (denominatore)" sforava di 5px su mobile dentro una
                cella da 100px: la parola piu' lunga non stava. Il dettaglio del
                denominatore sta gia' nella nota metodologica sotto il grafico,
                dove serve davvero. */}
            <span className="giornate-kpi-side-label">Occupati</span>
            <strong>{compactNumber(riga.occupati)}</strong>
          </div>
        </div>
      </div>

      {annoAperto(riga) && (
        <p className="giornate-avvertenza">
          <strong>Il {riga.anno} non è chiuso.</strong> Il {decimale(riga.quotaAperti, 1)}% delle denunce è
          ancora in istruttoria, quindi {num(riga.giorni)} giornate sono un <em>minimo</em>: mancano le
          giornate di chi non è ancora stato definito. A pratica chiusa il valore atteso sta tra{" "}
          <strong>{num(dati.copertura.intervallo.minGiorni)}</strong> e{" "}
          <strong>{num(dati.copertura.intervallo.maxGiorni)}</strong> giornate, con due scenari
          misurati sugli anni già chiusi. La stima centrale è {num(dati.avvertenza.giorniStimati)}.
          Anche il limite alto resta sotto il 2024
          ({num(serie[serie.length - 2].giorni)}): il calo è reale, non un artefatto.
        </p>
      )}

      <div style={{ width: "100%", height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 12, right: 16, bottom: 16, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: AXIS }}
              tickLine={false}
              width={64}
              tickFormatter={(v) =>
                metrica === "durata" ? String(v) : Number(v) >= 1_000_000 ? `${(Number(v) / 1_000_000).toFixed(1)} mln` : compactNumber(v)
              }
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const p = payload[0].payload as { valore: number; stimato: number | null; aperto: boolean };
                return (
                  <div className="custom-chart-tooltip">
                    <div className="tooltip-title">Anno {label}</div>
                    <div className="tooltip-row">
                      <span>{METRICA_LABEL[metrica]} (osservato):</span>
                      <strong>
                        {metrica === "durata" ? decimale(p.valore, 2) : num(Math.round(p.valore))}
                        {metrica === "durata" ? " gg" : ""}
                      </strong>
                    </div>
                    {p.stimato !== null && p.aperto && (
                      <div className="tooltip-row">
                        <span>Stima a pratica chiusa:</span>
                        <strong>{num(Math.round(p.stimato))}</strong>
                      </div>
                    )}
                    {p.aperto && (
                      <div className="tooltip-row">
                        <span>Stato:</span>
                        <strong>ancora aperto</strong>
                      </div>
                    )}
                  </div>
                );
              }}
            />
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />

            <Bar
              dataKey="valore"
              name={`${METRICA_LABEL[metrica]} (osservate)`}
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
              maxBarSize={64}
            >
              {chartData.map((r) => (
                <Cell
                  key={r.anno}
                  // L'anno aperto resta graficamente distinto: barra piu' chiara
                  // e contorno tratteggiato, cosi' non si legge come un calo.
                  fill={r.aperto ? "#e8b3a8" : ACCENT}
                  stroke={r.aperto ? ACCENT : undefined}
                  strokeDasharray={r.aperto ? "4 3" : undefined}
                />
              ))}
            </Bar>

            {metrica !== "durata" && (
              <Line
                type="monotone"
                dataKey="stimato"
                name="Stima a pratica chiusa"
                stroke={MODAL_COLORS.itinere}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 3, fill: MODAL_COLORS.itinere }}
                isAnimationActive={false}
                connectNulls={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <NotaGrafico titolo="Come si calcolano le giornate perse">
        <p>
          <strong>Giornate perse</strong> = somma di <code>GiorniIndennizzati</code> per anno di
          accadimento, su tutte le 20 regioni. Sono le giornate di inabilità temporanea assoluta
          indennizzate dall&apos;INAIL, non l&apos;assenza effettiva dal lavoro: i due valori possono
          divergere per carenze, integrazioni contrattuali e riprese parziali.
        </p>
        <p>
          <strong>Durata media</strong> = giornate / casi con giornate indennizzate (&gt; 0). La franchigia
          legale (assenza fino a 3 giorni) vale zero giornate per costruzione, non per errore. L&apos;INAIL
          pubblica in tabella B7.1.1 una media con denominatore più ampio (infortuni indennizzati): 32,46
          giorni nel 2025, contro i 36,49 calcolati qui. Misurano perimetri diversi, entrambi corretti.
        </p>
        <p>
          <strong>Giornate ogni 1.000 occupati</strong> = giornate / occupati residenti 15-64 anni
          (Eurostat/ISTAT <code>lfst_r_lfe2emp</code>), lo stesso denominatore degli altri indici del sito.
        </p>
        <p>
          <strong>Stima a pratica chiusa.</strong> Il {dati.avvertenza.anno} ha il{" "}
          {decimale(dati.avvertenza.quotaAperti, 1)}% delle denunce in istruttoria. Ai casi aperti si
          attribuisce la durata media per caso già aperto misurata nei due anni di backtest (8,47 giorni,
          media di 4,39 e 12,55), non la durata dei casi definiti dello stesso anno. Le revisioni sui casi
          già definiti restano fuori: valgono circa 127.000 giornate sul 2025 e sono incluse nell&apos;intervallo.
          Il metodo è stato provato su anni che nel frattempo si sono chiusi, confrontando due rilevazioni
          dello stesso anno:
        </p>
        <ul>
          {dati.backtest.map((b) => (
            <li key={b.anno}>
              {b.anno}: stimato {num(b.giorniStimati)} a fronte di {num(b.giorniOsservatiFinali)} reali,{" "}
              <strong>errore {b.errorePerc > 0 ? "+" : ""}{decimale(b.errorePerc, 1)}%</strong> (base{" "}
              {b.baseRilevazione}, confronto {b.confrontoRilevazione}).
            </li>
          ))}
        </ul>
        <p>
          <strong>Cosa non c&apos;è.</strong> I giorni di <em>prognosi</em> della prima certificazione medica
          non sono pubblicati: l&apos;open data espone solo le giornate indennizzate a pratica chiusa. Non
          esiste, in questa fonte, un indicatore di prognosi media iniziale.
        </p>
      </NotaGrafico>
    </div>
  );
}
