"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { mille, decimale } from "./format-home";
import { ACCENT, AXIS, GRID } from "@/lib/palette";

// Andamento infortuni.
//
// Prima questo grafico disegnava denunce e incidenza sullo stesso piano con
// due assi Y indipendenti. Due scale indipendenti sullo stesso riquadro
// lasciano credere che i loro incroci significhino qualcosa: non significano
// niente, perché la posizione reciproca dipende da come sono stati scelti i
// domini, non dai dati. La riga "le due scale sono diverse" era una
// confessione, non una soluzione.
//
// Ora una metrica per volta: un asse, una serie, un messaggio. Il confronto
// tra volume e tasso resta possibile, ma si fa a memoria o nella pagina
// /temi/andamento che ha lo spazio per spiegarlo.
type Metrica = "denunce" | "incidenza";
type Periodo = "annuale" | "mensile";

const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

function etichettaMese(key: string): string {
  const [anno, mese] = key.split("-");
  const idx = Number(mese) - 1;
  return `${MESI[idx] ?? mese} ${anno.slice(2)}`;
}

// Scala "tonda": i tick devono cadere su numeri che si interpolano a mente.
// Un asse con 732k, 647k e 531k e' un asse che nessuno legge.
function scalaTonda(min: number, max: number): { dominio: [number, number]; tick: number } {
  const span = Math.max(max - min, 1);
  const grezzo = span / 4;
  const potenza = Math.pow(10, Math.floor(Math.log10(grezzo)));
  const normalizzato = grezzo / potenza;
  const passo = (normalizzato <= 1 ? 1 : normalizzato <= 2 ? 2 : normalizzato <= 5 ? 5 : 10) * potenza;
  const basso = Math.floor(min / passo) * passo;
  const alto = Math.ceil(max / passo) * passo;
  return { dominio: [basso, alto], tick: passo };
}

// I dati arrivano dal server: questo componente e' client solo per i due
// pulsanti (periodo e metrica). Prima chiamava getInailView() qui, che
// importa i contratti zod: 20 KB di validatore nel bundle di ogni pagina.
export interface TrendDati {
  annuale: { anno: number; denunce: number; indice: number }[];
  mensile: { key: string; casi: number }[];
}

export function HomeTrendPanel({ dati }: { dati: TrendDati }) {
  const { annuale, mensile } = dati;
  const [periodo, setPeriodo] = useState<Periodo>("annuale");
  const [metrica, setMetrica] = useState<Metrica>("denunce");

  const datiAnnuale = useMemo(
    () =>
      annuale.map((n) => ({
        asse: String(n.anno),
        valore: metrica === "denunce" ? n.denunce : n.indice,
      })),
    [annuale, metrica],
  );

  const datiMensile = useMemo(
    () =>
      mensile.map((m) => ({
        asse: etichettaMese(m.key),
        valore: m.casi,
      })),
    [mensile],
  );

  const isAnnuale = periodo === "annuale";
  // Gli anni del titolo vengono dalla serie, non da una costante scritta a
  // mano: quando l'ETL aggiunge un anno il titolo lo dice invece di restare
  // fermo all'ultimo che qualcuno si ricordava.
  const annoInizio = annuale[0]?.anno;
  const annoFine = annuale[annuale.length - 1]?.anno;
  const titoloAnnuale =
    annoInizio && annoFine
      ? `Dal ${annoInizio} al ${annoFine}, anno per anno`
      : "L'andamento degli infortuni";
  // L'incidenza esiste solo per la serie annuale consolidata: i mesi non
  // hanno un denominatore occupati mensile.
  const mostraMetrica = isAnnuale;
  const metricaEffettiva: Metrica = mostraMetrica ? metrica : "denunce";
  const data = isAnnuale ? datiAnnuale : datiMensile;

  const valori = data.map((d) => d.valore);
  const scala = scalaTonda(Math.min(...valori), Math.max(...valori));
  const ticks = Array.from(
    { length: Math.round((scala.dominio[1] - scala.dominio[0]) / scala.tick) + 1 },
    (_, i) => scala.dominio[0] + i * scala.tick,
  );

  const isIncidenza = metricaEffettiva === "incidenza";

  return (
    <>
      <div className="panel-heading" style={{ marginBottom: 2 }}>
        <h2>{isAnnuale ? titoloAnnuale : "Denunce mese per mese"}</h2>
        <div className="segmented" role="group" aria-label="Periodo del grafico">
          <button
            type="button"
            className={isAnnuale ? "active" : ""}
            aria-pressed={isAnnuale}
            onClick={() => setPeriodo("annuale")}
          >
            Annuale
          </button>
          <button
            type="button"
            className={!isAnnuale ? "active" : ""}
            aria-pressed={!isAnnuale}
            onClick={() => setPeriodo("mensile")}
          >
            Mensile
          </button>
        </div>
      </div>

      {/* Secondo gruppo di scelte: cosa si misura. Compare solo sulla serie
          annuale, che e' l'unica ad avere un denominatore occupati. */}
      {mostraMetrica && (
        <div style={{ display: "flex", gap: 2, marginBottom: 8, marginTop: 10 }} role="group" aria-label="Cosa misura il grafico">
          <button
            type="button"
            className={`btn-pill${metrica === "denunce" ? " active" : ""}`}
            aria-pressed={metrica === "denunce"}
            onClick={() => setMetrica("denunce")}
            style={{ fontSize: "0.75rem", minHeight: 30, padding: "4px 10px" }}
          >
            Denunce
          </button>
          <button
            type="button"
            className={`btn-pill${metrica === "incidenza" ? " active" : ""}`}
            aria-pressed={metrica === "incidenza"}
            onClick={() => setMetrica("incidenza")}
            style={{ fontSize: "0.75rem", minHeight: 30, padding: "4px 10px" }}
          >
            Per 1.000 occupati
          </button>
        </div>
      )}

      <p className="chart-sub">
        {!isAnnuale
          ? "Denunce per mese, ultimi dodici mesi disponibili. Dati provvisori, non confrontabili con la serie annuale."
          : isIncidenza
            ? "Infortuni ogni 1.000 occupati: è il rischio, non il volume. Un calo qui significa che il rischio è diminuito anche se le denunce crescono."
            : "Denunce per anno. Il volume dipende anche da quanti lavorano: per il rischio, passa a «Per 1.000 occupati»."}
      </p>

      <div className="chart-wrap" style={{ paddingRight: 6 }}>
        <div style={{ width: "100%", height: 190 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 16, right: 46, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id="areaCasi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={GRID} vertical={false} />
              <XAxis
                dataKey="asse"
                tick={{ fontSize: 11, fill: AXIS }}
                axisLine={{ stroke: GRID }}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={18}
              />
              <YAxis
                domain={scala.dominio}
                ticks={ticks}
                tick={{ fontSize: 11, fill: AXIS }}
                tickFormatter={(v) =>
                  isIncidenza ? decimale(Number(v), 1) : `${decimale(Number(v) / 1000, 0)}k`
                }
                width={44}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: "#c9c4bc", strokeWidth: 1 }}
                formatter={(val: unknown) => [
                  isIncidenza
                    ? `${decimale(Number(val), 2)} per 1.000 occupati`
                    : `${mille(Number(val))} denunce`,
                  isIncidenza ? "Incidenza" : "Denunce",
                ]}
                labelFormatter={(l) => (isAnnuale ? `Anno ${l}` : String(l))}
                contentStyle={{
                  background: "#fff",
                  border: `1px solid ${GRID}`,
                  borderRadius: 2,
                  fontSize: 12,
                  boxShadow: "0 4px 16px rgba(27,49,57,0.10)",
                }}
              />
              <Area
                type="monotone"
                dataKey="valore"
                name={isIncidenza ? "Incidenza" : "Denunce"}
                stroke={ACCENT}
                strokeWidth={2.2}
                fill="url(#areaCasi)"
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 4.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-legend">
          <span>
            <i style={{ background: ACCENT, height: 3 }} />
            {isIncidenza ? "Infortuni ogni 1.000 occupati" : "Denunce"}
          </span>
        </div>

        {!isAnnuale && (
          <p className="chart-note">
            Dati mensili provvisori, soggetti a consolidamento: non sono confrontabili con la serie annuale.
          </p>
        )}
      </div>
    </>
  );
}
