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

  // Luogo di nascita: Italia o estero. E' un dato anagrafico della persona,
  // non dell'incidente, quindi sta qui e non altrove. Le due serie si
  // sovrappongono in una barra unica perche' sono una ripartizione esaustiva
  // (ogni caso e' o nato in Italia o nato all'estero): affiancarle
  // suggerirebbe un confronto tra grandezze indipendenti, che non sono.
  const nascita = useMemo(
    () =>
      anni.map((anno) => {
        const r = d.perAnno[String(anno)];
        const ital =
          (modalita.lavoro ? r?.nascitaLavoro?.["ITAL"] ?? 0 : 0) +
          (modalita.itinere ? r?.nascitaItinere?.["ITAL"] ?? 0 : 0);
        const estero =
          (modalita.lavoro ? r?.nascitaLavoro?.["ESTERO"] ?? 0 : 0) +
          (modalita.itinere ? r?.nascitaItinere?.["ESTERO"] ?? 0 : 0);
        return { anno, "Nati in Italia": ital, "Nati all'estero": estero };
      }),
    [d, anni, modalita]
  );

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
              <Bar dataKey="Uomini" stackId="g" fill="#1b5162" maxBarSize={54} isAnimationActive={false} />
              <Bar dataKey="Donne" stackId="g" fill="#9ab5be" maxBarSize={54} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="legenda-grafici">
          <li><span className="legenda-swatch" style={{ background: "#1b5162" }} aria-hidden />Uomini</li>
          <li><span className="legenda-swatch" style={{ background: "#9ab5be" }} aria-hidden />Donne</li>
        </ul>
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
                  maxBarSize={56}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Terzo grafico a piena larghezza: con due colonne resterebbe spaiato
          a meta' riga, e una barra da 600px con due sole serie non ha bisogno
          di tutto quello spazio ma nemmeno di stare in mezza colonna. */}
      <div className="grafico-largo">
        <div className="demo-blocco-titolo">Luogo di nascita, per anno</div>
        <div className="grafico-misura" style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={nascita} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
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
              <Bar dataKey="Nati in Italia" stackId="n" fill="#1b5162" maxBarSize={54} isAnimationActive={false} />
              <Bar dataKey="Nati all'estero" stackId="n" fill="#bccfd6" maxBarSize={54} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="legenda-grafici">
          <li><span className="legenda-swatch" style={{ background: "#1b5162" }} aria-hidden />Nati in Italia</li>
          <li><span className="legenda-swatch" style={{ background: "#bccfd6" }} aria-hidden />Nati all&apos;estero</li>
        </ul>
        <p className="chart-sub" style={{ marginTop: 10, marginBottom: 0 }}>
          La quota di lavoratori nati all&apos;estero passa dal 17,4% del 2020 al 21,4% del 2025.
          È composizione della forza lavoro, non un rischio più alto: per dirlo servirebbe il
          denominatore degli occupati per luogo di nascita, che questa fonte non ha.
        </p>
      </div>
    </div>
  );
}
