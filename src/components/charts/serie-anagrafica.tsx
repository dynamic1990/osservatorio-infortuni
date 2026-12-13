"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { compactNumber } from "@/lib/format";
import { GRID, AXIS } from "@/lib/palette";
import type { ModalitaState } from "./filtro-modalita";
import { ChartTooltip } from "./chart-tooltip";

// Scala sequenziale per le fasce d'eta': sono una grandezza ordinata, non
// sette categorie. Una rampa di tinta unica dice "questo viene prima di
// quello"; sette colori diversi direbbero "queste sono sette cose distinte",
// che e' falso.
const RAMPA_ETA = ["#dce7ea", "#bccfd6", "#9ab5be", "#7799a4", "#547d8a", "#35606e", "#1b3139"];

interface Props {
  modalita: ModalitaState;
  anni: (string | number)[];
}

export function SerieAnagrafica({ modalita, anni }: Props) {
  const d = useMemo(() => getMultidimensionaleData(), []);

  const genere = useMemo(
    () =>
      anni.map((anno) => {
        const riga = d.perAnno[String(anno)];
        const m =
          (modalita.lavoro ? riga?.generiLavoro?.["M"] ?? 0 : 0) +
          (modalita.itinere ? riga.generiItinere?.["M"] ?? 0 : 0);
        const f =
          (modalita.lavoro ? riga?.generiLavoro?.["F"] ?? 0 : 0) +
          (modalita.itinere ? riga.generiItinere?.["F"] ?? 0 : 0);
        return { anno, Uomini: m, Donne: f };
      }),
    [d, anni, modalita]
  );

  const eta = useMemo(() => {
    const ordine = ["0-14", "15-24", "25-34", "35-44", "45-54", "55-64", "65+"];
    return anni.map((anno) => {
      const riga = d.perAnno[String(anno)];
      const out: Record<string, number | string> = { anno };
      for (const f of ordine) {
        out[f] =
          (modalita.lavoro ? riga?.fasceEtaLavoro?.[f] ?? 0 : 0) +
          (modalita.itinere ? riga.fasceEtaItinere?.[f] ?? 0 : 0);
      }
      return out;
    });
  }, [d, anni, modalita]);

  const etaOrdine = ["0-14", "15-24", "25-34", "35-44", "45-54", "55-64", "65+"];

  return (
    <div className="due-grafici">
      <div>
        <div className="demo-blocco-titolo">Genere, per anno</div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={genere} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} />
              <YAxis
                tick={{ fontSize: 11, fill: AXIS }}
                width={46}
                tickFormatter={(v) => compactNumber(v)}
              />
              <Tooltip
                cursor={{ fill: "rgba(27,49,57,0.05)" }}
                content={({ active, payload, label }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload}
                    label={label}
                    labelFormatter={(l) => `Anno ${l}`}
                  />
                )}
              />
              <Bar dataKey="Uomini" stackId="g" fill="#1b5162" isAnimationActive={false} />
              <Bar dataKey="Donne" stackId="g" fill="#9ab5be" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="demo-blocco-titolo">Fasce d&apos;età, per anno</div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={eta} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} />
              <YAxis
                tick={{ fontSize: 11, fill: AXIS }}
                width={46}
                tickFormatter={(v) => compactNumber(v)}
              />
              <Tooltip
                cursor={{ fill: "rgba(27,49,57,0.05)" }}
                content={({ active, payload, label }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload}
                    label={label}
                    labelFormatter={(l) => `Anno ${l}`}
                  />
                )}
              />
              {etaOrdine.map((f, i) => (
                <Bar
                  key={f}
                  dataKey={f}
                  stackId="e"
                  fill={RAMPA_ETA[i]}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
