"use client";

import { NotaGrafico } from "./nota-grafico";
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
  Cell,
  Legend,
  ReferenceArea,
} from "recharts";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";
import { longDate } from "@/lib/format";
import { ACCENT, GRID, PALETTE } from "@/lib/palette";

// Barre neutre: la tinta resta chiara, ma il colore che Recharts usa per la
// legenda viene letto a 1,54:1 su bianco. La legenda ha il testo in
// inchiostro (regola CSS .recharts-legend-item-text), e le barre portano
// questo grigio.
const BARRA_NEUTRA = "#c7d2d6";

interface SerieDecennalePayload {
  schemaVersion: number;
  datasetId: string;
  generatedAt: string;
  periodo: string;
  fonte: string;
  serie: Array<{
    anno: number;
    totale: number;
    lavoro: number | null;
    itinere: number | null;
    mortali: number;
    mortaliLavoro: number | null;
    mortaliItinere: number | null;
    occupati: number;
    indice: number | null;
    indiceMortali: number | null;
    nota: string;
  }>;
}

export function SerieDecennaleWidget() {
  const dati = useMemo(() => serieDecennale as unknown as SerieDecennalePayload, []);
  const [modalita, setModalita] = useState<"totale" | "mortali">("totale");

  const chartData = useMemo(() => {
    return dati.serie.map((s) => ({
      anno: s.anno,
      casi: s.totale,
      mortali: s.mortali,
      incidenza: s.indice ?? 0,
      indiceMortali: s.indiceMortali ?? 0,
      occupatiMln: Number((s.occupati / 1_000_000).toFixed(2)),
    }));
  }, [dati]);

  const serieCorrente = modalita === "totale" ? chartData : chartData;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.01em" }}>
          Serie storica consolidata, 2014-2025
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)" }}>
          {(["totale", "mortali"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setModalita(m)}
              className={`btn-pill ${modalita === m ? "active" : ""}`}
            >
              {m === "totale" ? "Denunce totali" : "Casi mortali"}
            </button>
          ))}
        </div>
      </div>

      {/* Solo il grafico, dentro l'altezza fissa: le note stanno fuori, in un
          fratello, altrimenti finiscono sopra il testo successivo. */}
      <div style={{ width: "100%", height: 354 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={serieCorrente} margin={{ top: 12, right: 16, bottom: 16, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 11, fontFamily: "var(--font-numeric)", fill: "#5a6f77" }} tickLine={false} />
            <YAxis
              yAxisId="left"
              orientation="left"
              tick={{ fontSize: 11, fontFamily: "var(--font-numeric)", fill: "#5a6f77" }}
              tickLine={false}
              tickFormatter={(v) => (Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : v)}
              width={60}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fontFamily: "var(--font-numeric)", fill: "#5a6f77" }}
              tickLine={false}
              tickFormatter={(v) => `${v}‰`}
              width={48}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const p = payload[0].payload;
                return (
                  <div className="custom-chart-tooltip">
                    <div className="tooltip-title">Anno {label}</div>
                    <div className="tooltip-row">
                      <span>Denunce totali:</span>
                      <strong>{Number(p.casi).toLocaleString("it-IT", { useGrouping: "always" })}</strong>
                    </div>
                    <div className="tooltip-row">
                      <span>Casi mortali:</span>
                      <strong>{Number(p.mortali).toLocaleString("it-IT", { useGrouping: "always" })}</strong>
                    </div>
                    <div className="tooltip-row">
                      <span>Incidenza (‰ occ.):</span>
                      <strong>{p.incidenza}</strong>
                    </div>
                    <div className="tooltip-row">
                      <span>Occupati ISTAT:</span>
                      <strong>{p.occupatiMln} milioni</strong>
                    </div>
                  </div>
                );
              }}
            />
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
            {/* Barre neutre, non rosse. Dodici barre in accento fanno un muro
                e tolgono al rosso il suo significato, che e' "guarda qui".
                L'accento resta sulle barre che portano un'eccezione: il 2020
                dei contagi e il 2022 del cambio di perimetro. */}
            <ReferenceArea
              yAxisId="left"
              x1={2021.5}
              x2={2022.5}
              fill="var(--color-accent-soft)"
              fillOpacity={0.7}
              ifOverflow="hidden"
            />
            {modalita === "totale" ? (
              <>
                <Bar yAxisId="left" dataKey="casi" name="Denunce (asse sin.)" fill={BARRA_NEUTRA} radius={[0, 0, 0, 0]} isAnimationActive={false} maxBarSize={44}>
                  {chartData.map((d) => (
                    <Cell key={d.anno} fill={d.anno === 2022 ? ACCENT : BARRA_NEUTRA} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="incidenza" name="Incidenza ‰ (asse des.)" stroke={PALETTE[1]} strokeWidth={2} dot={{ r: 3, fill: PALETTE[1] }} isAnimationActive={false} />
              </>
            ) : (
              <>
                <Bar yAxisId="left" dataKey="mortali" name="Casi mortali (asse sin.)" fill={BARRA_NEUTRA} radius={[0, 0, 0, 0]} isAnimationActive={false} maxBarSize={44}>
                  {chartData.map((d) => (
                    <Cell key={d.anno} fill={d.anno === 2020 ? ACCENT : BARRA_NEUTRA} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="indiceMortali" name="Incidenza mortalità ‰ (asse des.)" stroke={PALETTE[1]} strokeWidth={2} dot={{ r: 3, fill: PALETTE[1] }} isAnimationActive={false} />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>

      </div>

      {/* Le due rotture di serie, dette sotto l'asse invece che dentro l'area
          del grafico: dentro venivano tagliate dal bordo alto e coprivano la
          linea. Il quadratino colorato lega la frase alla barra che la
          riguarda, cosi' non serve ripetere l'anno. */}
      <ul className="chart-notes">
        <li>
          <span className="chart-note-dot" style={{ background: ACCENT }} aria-hidden="true" />
          <span>
            <strong>2022</strong>, 703.535 denunce: +24,6% sul 2021. Circa 120.000 sono
            contagi Covid denunciati come infortunio sul lavoro. Al netto dei contagi la
            crescita scende al +13,2%.
          </span>
        </li>
        <li>
          <span className="chart-note-dot" style={{ background: BARRA_NEUTRA }} aria-hidden="true" />
          <span>
            <strong>2020</strong>: l&apos;anno del lockdown. Meno denunce per il lavoro
            sospeso, ma 1.742 casi mortali, il massimo della serie, per i decessi Covid
            riconosciuti.
          </span>
        </li>
      </ul>

      <NotaGrafico titolo="Da dove vengono i dati e perché il 2014-2019 non si divide tra lavoro e itinere">
        <p>
        Dati estratti il {longDate(dati.generatedAt)}. Il periodo 2014-2019 deriva dalla serie storica ufficiale INAIL, che pubblica il dato
        complessivo delle denunce senza distinguere tra infortuni in occasione di lavoro e in
        itinere. Per questi anni la ripartizione tra le due modalità non è disponibile. Dal 2020
        la serie si basa sui microdati Open Data INAIL, che consentono la distinzione tra lavoro
        e itinere: i filtri della dashboard su questa modalità si applicano quindi al periodo
        2020-2025. Il denominatore occupati 15-64 è ISTAT/Eurostat (lfst_r_lfe2emp). Il dato 2020
        include i casi COVID riconosciuti come infortunio (picco dei casi mortali). La serie
        consente di leggere il rischio reale separandolo dalle oscillazioni della platea occupazionale.
        </p>
      </NotaGrafico>

      <NotaGrafico titolo="Perché il picco del 2022 non è un peggioramento della sicurezza">
        <p>
        Il picco del 2022 non è un peggioramento della sicurezza. Le denunce passano da
        564.418 a 703.535 (+24,6%) e l&apos;anno successivo scendono a 590.316: nessuna serie reale si muove
        così. La spiegazione è nei contagi da Covid-19 denunciati come infortunio sul lavoro, che secondo
        l&apos;INAIL passano da circa 49.000 nel 2021 a 120.000 nel 2022 (una denuncia su sei, contro una su
        dodici l&apos;anno prima). Al netto dei contagi la crescita si riduce dal +24,6% al +13,2%. La
        concentrazione anomala si vede anche nei dati: il settore Sanità e assistenza sociale cresce del
        +82,5%, da solo spiega quasi metà dell&apos;incremento nazionale (66.858 denunce su 139.117), e il
        59,8% dell&apos;aumento complessivo riguarda personale femminile. Sono proporzioni compatibili con la
        composizione dei contagi, non con un cambiamento delle modalità di accadimento degli infortuni
        tradizionali. Il picco del 2020 nei casi mortali ha la stessa natura. Fonte della spiegazione:
        INAIL, Dati Inail dell&apos;11 ottobre 2023.
        </p>
      </NotaGrafico>
    </div>
  );
}
