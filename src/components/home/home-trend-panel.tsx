"use client";

import { useMemo } from "react";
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
import { mille, decimale } from "./format-home";

// Andamento dei casi denunciati con sovrapposto il tasso di incidenza.
// Fonte unica: inail-indice-incidenza.json, che contiene per ogni anno
// casi, mortali, occupati e indice. Così linee e assi restano coerenti.
export function HomeTrendPanel() {
  const indice = getIndiceIncidenza();

  const data = useMemo(
    () =>
      indice.nazionale.map((n) => ({
        anno: String(n.anno),
        casi: n.casi,
        incidenza: n.indice,
      })),
    [indice],
  );

  const minCasi = Math.min(...data.map((d) => d.casi));
  const maxCasi = Math.max(...data.map((d) => d.casi));
  const minInc = Math.min(...data.map((d) => d.incidenza));
  const maxInc = Math.max(...data.map((d) => d.incidenza));

  return (
    <div className="chart-wrap" style={{ paddingRight: 8 }}>
      <div style={{ width: "100%", height: 232 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 12, right: 8, bottom: 4, left: 0 }}>
            <defs>
              <linearGradient id="areaCasi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f36458" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#f36458" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e6edf3" vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 11, fill: "#5d7186" }} axisLine={false} tickLine={false} />
            <YAxis
              yAxisId="casi"
              domain={[Math.floor(minCasi * 0.94), Math.ceil(maxCasi * 1.04)]}
              tick={{ fontSize: 10, fill: "#5d7186" }}
              tickFormatter={(v) => `${decimale(Number(v) / 1000, 1)}k`}
              width={46}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="inc"
              orientation="right"
              domain={[Math.floor(minInc * 0.85), Math.ceil(maxInc * 1.1)]}
              tick={{ fontSize: 10, fill: "#3a6b90" }}
              tickFormatter={(v) => decimale(Number(v), 1)}
              width={38}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(val: unknown, name: unknown) => {
                if (String(name).includes("Incidenza")) {
                  return [`${decimale(Number(val), 2)} per 1.000 occupati`, "Incidenza"];
                }
                return [`${mille(Number(val))} casi`, "Denunce"];
              }}
              labelFormatter={(l) => `Anno ${l}`}
              contentStyle={{
                background: "#fff",
                border: "1px solid #e6edf3",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Area
              yAxisId="casi"
              type="monotone"
              dataKey="casi"
              name="Denunce"
              stroke="#f36458"
              strokeWidth={3.5}
              fill="url(#areaCasi)"
              isAnimationActive={false}
              dot={{ r: 3, fill: "#f36458", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="inc"
              type="monotone"
              dataKey="incidenza"
              name="Incidenza"
              stroke="#3a6b90"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div
        style={{
          display: "flex",
          gap: 16,
          justifyContent: "center",
          fontSize: "0.68rem",
          color: "var(--color-text-muted)",
          marginTop: 6,
          flexWrap: "wrap",
        }}
      >
        <span>
          <span style={{ display: "inline-block", width: 14, height: 3, background: "#f36458", marginRight: 5, verticalAlign: "middle" }} />
          Denunce (asse sinistro)
        </span>
        <span>
          <span style={{ display: "inline-block", width: 14, height: 2, background: "#3a6b90", marginRight: 5, verticalAlign: "middle" }} />
          Incidenza per 1.000 occupati (asse destro)
        </span>
      </div>
    </div>
  );
}
