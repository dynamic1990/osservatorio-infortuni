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
} from "recharts";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { getInailView } from "@/lib/inail-infortuni";
import { mille, decimale } from "./format-home";
import { ACCENT } from "@/lib/palette";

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
  const minCasi = Math.min(...casi);
  const maxCasi = Math.max(...casi);

  const valoriInc = datiAnnuale.map((d) => d.incidenza);
  const minInc = Math.min(...valoriInc);
  const maxInc = Math.max(...valoriInc);

  return (
    <>
      <div className="panel-heading" style={{ marginBottom: 4 }}>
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

      <div className="chart-wrap" style={{ paddingRight: 8 }}>
        <div style={{ width: "100%", height: 168 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 12, right: 8, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id="areaCasi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6edf3" vertical={false} />
              <XAxis dataKey="asse" tick={{ fontSize: 11, fill: "#5d7186" }} axisLine={false} tickLine={false} />
              <YAxis
                yAxisId="casi"
                domain={[Math.floor(minCasi * 0.94), Math.ceil(maxCasi * 1.04)]}
                tick={{ fontSize: 11, fill: "#5d7186" }}
                tickFormatter={(v) => `${decimale(Number(v) / 1000, 0)}k`}
                width={38}
                axisLine={false}
                tickLine={false}
              />
              {isAnnuale && (
                <YAxis
                  yAxisId="inc"
                  orientation="right"
                  domain={[Math.floor(minInc * 0.85), Math.ceil(maxInc * 1.1)]}
                  tick={{ fontSize: 11, fill: "#3a6b90" }}
                  tickFormatter={(v) => decimale(Number(v), 0)}
                  width={30}
                  axisLine={false}
                  tickLine={false}
                />
              )}
              <Tooltip
                formatter={(val: unknown, name: unknown) => {
                  if (String(name).includes("Incidenza")) {
                    return [`${decimale(Number(val), 2)} per 1.000 occupati`, "Incidenza"];
                  }
                  return [`${mille(Number(val))} denunce`, "Denunce"];
                }}
                labelFormatter={(l) => (isAnnuale ? `Anno ${l}` : String(l))}
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #e6edf3",
                  borderRadius: 8,
                  fontSize: 11,
                  boxShadow: "0 5px 18px rgba(16,42,67,0.08)",
                }}
              />
              <Area
                yAxisId="casi"
                type="monotone"
                dataKey="casi"
                name="Denunce"
                stroke={ACCENT}
                strokeWidth={3}
                fill="url(#areaCasi)"
                isAnimationActive={false}
                dot={{ r: 2.5, fill: ACCENT, strokeWidth: 0 }}
                activeDot={{ r: 4.5 }}
              />
              {isAnnuale && (
                <Line
                  yAxisId="inc"
                  type="monotone"
                  dataKey="incidenza"
                  name="Incidenza"
                  stroke="#3a6b90"
                  strokeWidth={1.8}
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
              <i style={{ background: "#3a6b90", height: 2 }} /> Incidenza per 1.000 occupati (asse destro)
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
