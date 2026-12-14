"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import benchmarkRaw from "@/data/generated/eurostat-benchmark.json";
import { longDate } from "@/lib/format";
import { ACCENT, GRID, INK, PALETTE } from "@/lib/palette";

interface BenchmarkPayload {
  schemaVersion: number;
  datasetId: string;
  generatedAt: string;
  fonte: string;
  unita: string;
  settori: string;
  ultimoAnno: string;
  rankingUltimoAnno: Array<{
    codice: string;
    nome: string;
    tassoIncidenzaStandardizzato: number;
    isItaly: boolean;
    isEU: boolean;
  }>;
  serieStorica: Record<
    string,
    { codice: string; nome: string; valori: Record<string, number> }
  >;
  anni: string[];
}

const PAESI_FOCUS = ["IT", "EU27_2020", "DE", "FR", "ES"];

export function BenchmarkEurostatWidget() {
  const dati = useMemo(() => benchmarkRaw as unknown as BenchmarkPayload, []);

  const chartData = useMemo(() => {
    return (dati.anni || []).map((anno) => {
      const row: Record<string, string | number> = { anno };
      for (const codice of PAESI_FOCUS) {
        const paese = dati.serieStorica?.[codice];
        const v = paese?.valori?.[anno];
        row[codice] = v ?? null;
      }
      return row;
    });
  }, [dati]);

  const ranking = useMemo(() => {
    return [...(dati.rankingUltimoAnno || [])].sort(
      (a, b) => a.tassoIncidenzaStandardizzato - b.tassoIncidenzaStandardizzato
    );
  }, [dati]);

  // Tre ruoli, non cinque colori: l'Italia in accento, la media UE in
  // inchiostro, gli altri paesi in una tinta neutra. Prima Germania era blu,
  // Francia verde e Spagna ambra: tre colori semantici usati come categorie,
  // che lasciavano leggere "Francia = verde = va bene", che non significa
  // nulla. Chi vuole il dettaglio per paese ha il grafico completo sotto.
  // Valori esadecimali reali, non var(): gli attributi SVG (stroke) non
  // risolvono le variabili CSS, quindi "stroke: var(--color-accent)" viene
  // scartato e la linea cade sul colore di default del grafico. Il token
  // resta l'origine del valore, va solo materializzato qui.
  const colori: Record<string, string> = {
    IT: ACCENT,
    EU27_2020: INK,
  };
  const COLORE_ALTRI = PALETTE[5];

  const nomi: Record<string, string> = {
    IT: "Italia",
    EU27_2020: "Media UE-27",
    DE: "Germania",
    FR: "Francia",
    ES: "Spagna",
  };

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="chart-title">
        Benchmark europeo: infortuni mortali ogni 100.000 occupati (ESAW, anno {dati.ultimoAnno})
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--space-3)" }}>
        {ranking.map((p) => (
          <div
            key={p.codice}
            style={{
              padding: "var(--space-3)",
              borderRadius: "8px",
              background: p.isItaly ? "var(--color-accent-soft)" : p.isEU ? "var(--color-surface-2)" : "var(--color-surface-2)",
              border: p.isItaly ? "1.5px solid var(--color-accent)" : "1px solid var(--color-divider)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
              <span style={{ fontWeight: 600, fontSize: "0.9375rem" }}>
                {p.isItaly ? "🇮🇹 Italia" : p.isEU ? "🇪🇺 UE-27" : p.nome}
              </span>
              <span style={{ fontWeight: 600, fontSize: "1.05rem", color: p.isItaly ? "var(--color-accent)" : "inherit" }}>
                {p.tassoIncidenzaStandardizzato.toLocaleString("it-IT", { useGrouping: "always" })}
              </span>
            </div>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              morti / 100.000 occupati
            </div>
          </div>
        ))}
      </div>

      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 12, right: 16, bottom: 16, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} width={48} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                return (
                  <div className="custom-chart-tooltip">
                    <div className="tooltip-title">Anno {label}</div>
                    {payload.map((ent) => (
                      <div className="tooltip-row" key={String(ent.dataKey)}>
                        <span>{nomi[String(ent.dataKey)] || String(ent.dataKey)}:</span>
                        <strong>
                          {ent.value == null ? "n.d." : `${Number(ent.value).toLocaleString("it-IT", { useGrouping: "always" })} morti / 100k`}
                        </strong>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
            {PAESI_FOCUS.map((codice) => (
              <Line
                key={codice}
                type="monotone"
                dataKey={codice}
                name={nomi[codice] || codice}
                stroke={colori[codice] ?? COLORE_ALTRI}
                strokeWidth={codice === "IT" ? 3.5 : 2}
                dot={false}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <NotaGrafico titolo="Fonte e perimetro del confronto europeo">
        Fonte: Eurostat ESAW (European Statistics on Accidents at Work), dataset hsw_mi01.
        Tasso di incidenza standardizzato per 100.000 occupati, infortuni mortali, tutti i settori
        (NACE Rev. 2, Sezioni A, C-N), sesso totale. La standardizzazione elimina l&apos;effetto della
        diversa struttura demografica tra paesi. Ultimo anno consolidato disponibile: {dati.ultimoAnno}.
        Dati estratti il {longDate(dati.generatedAt)}.
      </NotaGrafico>
    </div>
  );
}
