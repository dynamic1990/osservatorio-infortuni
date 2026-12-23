"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { getMalattieProfessionaliData } from "@/lib/malattie-professionali";
import { exactNumber } from "@/lib/format";
import { QuotaGenere } from "@/components/charts/quota-genere";
import { ChartTooltip } from "./chart-tooltip";
import { ACCENT, GRID, PALETTE } from "@/lib/palette";
import { SelettoreAnno } from "./selettore-anno";

type Vista = "totale" | "silicosi" | "genere";
type AnnoSel = string;

export function MalattieDecessiWidget() {
  const dati = useMemo(() => getMalattieProfessionaliData(), []);
  const decessi = dati.decessi;
  const anni = useMemo(() => decessi.perAnno.map((d) => d.anno).sort(), [decessi]);
  const [vista, setVista] = useState<Vista>("totale");
  const [annoSel, setAnnoSel] = useState<AnnoSel>(anni[anni.length - 1] ?? "");

  const etaMedia = decessi.etaMedia ?? null;
  const rigaAnno = useMemo(
    () => decessi.perAnno.find((d) => d.anno === annoSel) ?? null,
    [decessi, annoSel]
  );
  const totM = rigaAnno?.maschi ?? 0;
  const totF = rigaAnno?.femmine ?? 0;
  const totAnno = rigaAnno?.casi ?? 0;

  const chartData = useMemo(() => {
    return decessi.perAnno.map((d) => ({
      anno: d.anno,
      casi: d.casi,
      silicosi: d.silicosiAsbestosi,
      maschi: d.maschi,
      femmine: d.femmine,
      altri: d.casi - d.silicosiAsbestosi,
    }));
  }, [decessi]);

  const regioniVista = useMemo(() => {
    return decessi.perRegioneAnno[annoSel] ?? [];
  }, [decessi, annoSel]);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div className="chart-title">
          Decessi per malattia professionale riconosciuta ({anni[0]} – {anni[anni.length - 1]})
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)" }}>
          {annoSel}: {exactNumber(totAnno)} decessi
          {etaMedia !== null && <> · età media {String(etaMedia).replace(".", ",")} anni</>}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap" }}>
          {([
            ["totale", "Serie annuale"],
            ["silicosi", "Amianto"],
            ["genere", "Per genere"],
          ] as const).map(([v, label]) => (
            <button key={v} onClick={() => setVista(v)} className={`btn-pill ${vista === v ? "active" : ""}`}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Ranking regioni:</span>
          <SelettoreAnno anni={anni} valore={annoSel} onChange={setAnnoSel} label="Anno" />
        </div>
      </div>

      <div style={{ width: "100%", height: 314 }}>
        {vista === "genere" ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 16, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={44} />
              <Tooltip
                content={({ active, payload, label }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload}
                    label={label}
                    labelFormatter={(l) => `Anno ${l}`}
                  />
                )}
                cursor={{ fill: "rgba(0,0,0,0.04)" }}
              />
              <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
              <Bar dataKey="maschi" name="Maschi" stackId="g" fill={PALETTE[1]} isAnimationActive={false} />
              <Bar dataKey="femmine" name="Femmine" stackId="g" fill={ACCENT} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 16, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={44} />
              <Tooltip
                content={({ active, payload, label }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload}
                    label={label}
                    labelFormatter={(l) => `Anno ${l}`}
                    totalKey={vista === "totale" ? "casi" : undefined}
                  />
                )}
                cursor={{ fill: "rgba(0,0,0,0.04)" }}
              />
              <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
              {vista === "totale" ? (
                <>
                  <Bar dataKey="casi" name="Decessi totali" fill={ACCENT} radius={[3, 3, 0, 0]} maxBarSize={44} isAnimationActive={false} />
                  <Line type="monotone" dataKey="silicosi" name="Silicosi/asbestosi" stroke={PALETTE[1]} strokeWidth={2.5} dot={{ r: 3, fill: PALETTE[1] }} isAnimationActive={false} />
                </>
              ) : (
                <>
                  <Bar dataKey="altri" name="Altri decessi" stackId="a" fill={PALETTE[5]} isAnimationActive={false} />
                  <Bar dataKey="silicosi" name="Silicosi/asbestosi" stackId="a" fill={PALETTE[1]} isAnimationActive={false} />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--space-3)" }}>
        {regioniVista.slice(0, 8).map((r) => (
          <div key={r.codice} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid var(--color-border)", padding: "6px 2px", fontSize: "0.9375rem" }}>
            <span style={{ fontWeight: 500 }}>{r.nome}</span>
            <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{exactNumber(r.casi)}</span>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-md)", padding: "var(--space-3) var(--space-4)" }}>
        <QuotaGenere maschi={totM} femmine={totF} compact />
      </div>

      <NotaGrafico titolo="Fonte e limite del dato sui decessi">
        Fonte: INAIL Open Data, dataset <em>DatiSemestraliMalattieProfessionaliDataDec</em> (decessi per malattia
        professionale riconosciuta, esiti di casi protocollati). Serie per anno di morte nel quinquennio 2021-2025.
        La vista &quot;Amianto&quot; isola i decessi da silicosi e asbestosi, malattie che emergono a distanza di anni
        dall&apos;esposizione. Ranking regionale e dato di genere si riferiscono all&apos;anno selezionato ({annoSel}),
        per seguire l&apos;evoluzione senza appiattirla sull&apos;aggregato quinquennale. I dati sono aggiornati alla rilevazione INAIL del 31 ottobre 2026. Con questa rilevazione il 2025 conta 98.276 pratiche, 36 in meno delle 98.312 riportate nella Relazione Annuale 2025: la rilevazione di ottobre ha rivisto il dato, definendo 6.844 pratiche prima in istruttoria (+4.881 riconosciute, +1.927 rigettate). Il dettaglio delle 36 pratiche di differenza non è ricostruibile dai dati pubblicati.
      </NotaGrafico>
    </div>
  );
}
