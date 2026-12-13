"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { getInailView } from "@/lib/inail-infortuni";
import { mille, decimale } from "./format-home";
import { ACCENT, AXIS, GRID } from "@/lib/palette";

// Il secondo asse ha una tinta propria, dichiarata qui e non ripetuta nei
// quattro punti del grafico che la usano.
const INCIDENZA = "#2f6f9e";

// Andamento infortuni con periodo selezionabile.
// Serie annuale: 2021-2025 consolidata, dalla stessa fonte dell'indice.
// Serie mensile: gli ultimi 12 mesi disponibili, che sono dati provvisori
// e vengono etichettati come tali invece di essere mescolati agli annuali.
type Periodo = "annuale" | "mensile";

const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

function etichettaMese(key: string): string {
  const [anno, mese] = key.split("-");
  const idx = Number(mese) - 1;
  return `${MESI[idx] ?? mese} ${anno.slice(2)}`;
}

// Scala "tonda": i tick a 732k, 647k e 531k di prima erano il risultato di
// un dominio calcolato sul min e max esatti. Il lettore non riesce a
// interpolare tra valori non tondi, e il grafico sembra disegnato da una
// macchina. Qui il dominio si arrotonda a un passo leggibile (25k, 50k,
// 100k) e i tick cadono su numeri interi.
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

export function HomeTrendPanel() {
  const indice = getIndiceIncidenza();
  const { viste } = getInailView();
  const [periodo, setPeriodo] = useState<Periodo>("annuale");

  const datiAnnuale = useMemo(
    () =>
      indice.nazionale.map((n) => ({
        asse: String(n.anno),
        casi: n.casi,
        incidenza: n.indice,
      })),
    [indice],
  );

  const datiMensile = useMemo(
    () =>
      viste.serieMensile.map((m) => ({
        asse: etichettaMese(m.key),
        casi: m.casi,
        incidenza: null as number | null,
      })),
    [viste],
  );

  const isAnnuale = periodo === "annuale";
  const data = isAnnuale ? datiAnnuale : datiMensile;

  const casi = data.map((d) => d.casi);
  const scalaCasi = scalaTonda(Math.min(...casi), Math.max(...casi));

  const valoriInc = datiAnnuale.map((d) => d.incidenza).filter((v): v is number => v !== null);
  const scalaInc = scalaTonda(Math.min(...valoriInc), Math.max(...valoriInc));

  // L'ultimo punto è quello che il lettore cerca: la cifra accanto al punto
  // evita di dover passare il mouse per sapere dove siamo arrivati.
  const ultimo = data[data.length - 1];

  return (
    <>
      <div className="panel-heading" style={{ marginBottom: 2 }}>
        <h2>{isAnnuale ? "L'andamento degli infortuni" : "Denunce mese per mese"}</h2>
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

      <p className="chart-sub">
        {isAnnuale
          ? "Denunce e tasso ogni 1.000 occupati, anni consolidati. Le due scale sono diverse: la linea non si legge sull'asse delle barre."
          : "Denunce per mese, ultimi dodici mesi disponibili. Sono dati provvisori, non confrontabili con la serie annuale."}
      </p>

      <div className="chart-wrap" style={{ paddingRight: 6 }}>
        <div style={{ width: "100%", height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 16, right: 34, bottom: 4, left: 0 }}>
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
                yAxisId="casi"
                domain={scalaCasi.dominio}
                ticks={Array.from(
                  { length: Math.round((scalaCasi.dominio[1] - scalaCasi.dominio[0]) / scalaCasi.tick) + 1 },
                  (_, i) => scalaCasi.dominio[0] + i * scalaCasi.tick,
                )}
                tick={{ fontSize: 11, fill: AXIS }}
                tickFormatter={(v) => `${decimale(Number(v) / 1000, 0)}k`}
                width={40}
                axisLine={false}
                tickLine={false}
              />
              {isAnnuale && (
                <YAxis
                  yAxisId="inc"
                  orientation="right"
                  domain={scalaInc.dominio}
                  ticks={Array.from(
                    { length: Math.round((scalaInc.dominio[1] - scalaInc.dominio[0]) / scalaInc.tick) + 1 },
                    (_, i) => scalaInc.dominio[0] + i * scalaInc.tick,
                  )}
                  tick={{ fontSize: 11, fill: INCIDENZA }}
                  tickFormatter={(v) => decimale(Number(v), 0)}
                  width={28}
                  axisLine={false}
                  tickLine={false}
                />
              )}
              {isAnnuale && ultimo.incidenza !== null && (
                <ReferenceLine
                  yAxisId="inc"
                  y={ultimo.incidenza}
                  stroke={INCIDENZA}
                  strokeDasharray="2 3"
                  strokeOpacity={0.35}
                />
              )}
              <Tooltip
                cursor={{ stroke: "#c9c4bc", strokeWidth: 1 }}
                formatter={(val: unknown, name: unknown) => {
                  if (String(name).includes("Incidenza")) {
                    return [`${decimale(Number(val), 2)} per 1.000 occupati`, "Incidenza"];
                  }
                  return [`${mille(Number(val))} denunce`, "Denunce"];
                }}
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
                yAxisId="casi"
                type="monotone"
                dataKey="casi"
                name="Denunce"
                stroke={ACCENT}
                strokeWidth={2.2}
                fill="url(#areaCasi)"
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 4.5 }}
              />
              {isAnnuale && (
                <Line
                  yAxisId="inc"
                  type="monotone"
                  dataKey="incidenza"
                  name="Incidenza"
                  stroke={INCIDENZA}
                  strokeWidth={1.6}
                  strokeDasharray="5 4"
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-legend">
          <span>
            <i style={{ background: ACCENT, height: 3 }} /> Denunce
            {isAnnuale ? " (asse sinistro)" : ""}
          </span>
          {isAnnuale && (
            <span>
              <i style={{ background: INCIDENZA, height: 2 }} /> Incidenza ogni 1.000 occupati (asse destro)
            </span>
          )}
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
