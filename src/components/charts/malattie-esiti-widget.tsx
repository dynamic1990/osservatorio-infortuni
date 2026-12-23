"use client";

import { useMemo, useState } from "react";
import { SelettoreAnno } from "./selettore-anno";
import { NotaGrafico } from "./nota-grafico";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { getEsitiMalattieData } from "@/lib/malattie-esiti";
import { exactNumber } from "@/lib/format";
import { ACCENT, GRID } from "@/lib/palette";

export function MalattieEsitiWidget() {
  const dati = useMemo(() => getEsitiMalattieData(), []);
  // Anno predefinito: il piu' recente presente nel dataset, non il 2025 fisso.
  const [annoFiltro, setAnnoFiltro] = useState<string>(() => {
    const anni = Object.keys(dati)
      .filter((k) => /^\d{4}$/.test(k))
      .sort();
    return anni[anni.length - 1] || "2025";
  });

  const anno2025 = dati["2025"];
  const istruttoriaPerc = dati.istruttoriaPerc2025;

  // Composizione delle denunce su base denunce totali (le tre quote sommano a 100%).
  const den2025 = anno2025 ? anno2025.denunce : 0;
  const quotaDen = (n: number) => (den2025 ? Math.round((n * 1000) / den2025) / 10 : 0);

  // Serie per il grafico stacked: una riga per anno con le tre componenti
  const serie = dati.denuncePerAnno.map((a) => ({
    anno: a.anno,
    riconosciute: a.riconosciute,
    rigettate: a.rigettate,
    inIstruttoria: a.inIstruttoria,
    riconosciutePerc: a.riconosciutePerc,
    rigettatePerc: a.rigettatePerc,
  }));

  // Patologie per l'anno selezionato (ordinate per tasso decrescente dall'ETL)
  const patologieAnno = (dati.patologiePerAnno?.[annoFiltro] ?? dati.perPatologia)
    .slice()
    .sort((a, b) => b.tassoPerc - a.tassoPerc);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* KPI esiti 2025 */}
      {anno2025 && (
        <div className="grid-kpi">
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-4)",
              borderLeft: "3px solid var(--color-link)",
              minWidth: 0,
            }}
          >
            <div className="metric-label">Denunce {anno2025.anno}</div>
            <div className="metric-value" style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>{exactNumber(anno2025.denunce)}</div>
            <div className="metric-sub">protocollate nell&apos;anno, al {dati.dataRilevazione}</div>
          </div>
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-4)",
              borderLeft: "3px solid var(--color-success)",
              minWidth: 0,
            }}
          >
            <div className="metric-label">Riconosciute</div>
            <div className="metric-value" style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>
              {exactNumber(anno2025.riconosciute)}{" "}
              <span style={{ fontSize: "0.68em", fontWeight: 600, color: "var(--color-text-soft)" }}>
                {quotaDen(anno2025.riconosciute).toLocaleString("it-IT", { useGrouping: "always" })}%
              </span>
            </div>
            <div className="metric-sub">
              al {dati.dataRilevazione}
            </div>
          </div>
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-4)",
              borderLeft: "3px solid var(--color-accent)",
              minWidth: 0,
            }}
          >
            <div className="metric-label">Rigettate</div>
            <div className="metric-value" style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>
              {exactNumber(anno2025.rigettate)}{" "}
              <span style={{ fontSize: "0.68em", fontWeight: 600, color: "var(--color-text-soft)" }}>
                {quotaDen(anno2025.rigettate).toLocaleString("it-IT", { useGrouping: "always" })}%
              </span>
            </div>
            <div className="metric-sub">
              al {dati.dataRilevazione}
            </div>
          </div>
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-4)",
              borderLeft: "3px solid var(--color-warning)",
              minWidth: 0,
            }}
          >
            <div className="metric-label">In istruttoria</div>
            <div className="metric-value" style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>
              {exactNumber(anno2025.inIstruttoria)}{" "}
              <span style={{ fontSize: "0.68em", fontWeight: 600, color: "var(--color-text-soft)" }}>
                {quotaDen(anno2025.inIstruttoria).toLocaleString("it-IT", { useGrouping: "always" })}%
              </span>
            </div>
            <div className="metric-sub">
              non ancora definite, al {dati.dataRilevazione}
            </div>
          </div>
        </div>
      )}

      {/* Serie storica esiti per anno di protocollo */}
      <div style={{ width: "100%", height: 280, minWidth: 0, overflow: "hidden" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={serie} margin={{ top: 8, right: 8, bottom: 8, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} width={52} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length || !payload[0].payload) return null;
                const p = payload[0].payload as Record<string, number | string>;
                const denunce = Number(p.riconosciute ?? 0) + Number(p.rigettate ?? 0) + Number(p.inIstruttoria ?? 0);
                const def = Number(p.riconosciute ?? 0) + Number(p.rigettate ?? 0);
                return (
                  <div className="custom-chart-tooltip">
                    <div className="tooltip-title">Anno {String(p.anno ?? "")}</div>
                    <div className="tooltip-row">
                      <span>Denunce:</span>
                      <strong>{exactNumber(denunce)}</strong>
                    </div>
                    <div className="tooltip-row">
                      <span>Riconosciute:</span>
                      <strong style={{ color: "var(--color-success)" }}>
                        {exactNumber(p.riconosciute)} ({denunce ? Math.round((Number(p.riconosciute) * 100) / denunce) : 0}%)
                      </strong>
                    </div>
                    <div className="tooltip-row">
                      <span>Rigettate:</span>
                      <strong style={{ color: "var(--color-accent)" }}>
                        {exactNumber(p.rigettate)} ({denunce ? Math.round((Number(p.rigettate) * 100) / denunce) : 0}%)
                      </strong>
                    </div>
                    <div className="tooltip-row">
                      <span>In istruttoria:</span>
                      <strong style={{ color: "var(--color-warning)" }}>
                        {exactNumber(p.inIstruttoria)} ({denunce ? Math.round((Number(p.inIstruttoria) * 100) / denunce) : 0}%)
                      </strong>
                    </div>
                    <div className="tooltip-row" style={{ marginTop: 4, borderTop: "1px solid var(--color-divider)", paddingTop: 4 }}>
                      <span>Riconoscimento sui casi definiti:</span>
                      <strong>{def ? Math.round((Number(p.riconosciute) * 100) / def) : 0}%</strong>
                    </div>
                  </div>
                );
              }}
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
            />
            <Legend wrapperStyle={{ fontSize: "0.875rem" }} />
            <Bar dataKey="riconosciute" name="Riconosciute" stackId="est" fill="#1e7a4e" radius={[0, 0, 0, 0]} isAnimationActive={false} maxBarSize={56} />
            <Bar dataKey="rigettate" name="Rigettate" stackId="est" fill={ACCENT} radius={[0, 0, 0, 0]} isAnimationActive={false} maxBarSize={56} />
            <Bar dataKey="inIstruttoria" name="In istruttoria" stackId="est" fill="#9a6700" radius={[4, 4, 0, 0]} isAnimationActive={false} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Riconoscimento per patologia, con filtro per anno */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap", marginBottom: "var(--space-2)" }}>
          <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>Riconoscimento per patologia</div>
          <SelettoreAnno
            anni={["2021", "2022", "2023", "2024", "2025"]}
            valore={annoFiltro}
            onChange={setAnnoFiltro}
          />
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", marginBottom: "var(--space-2)" }}>
          Patologie ordinate per tasso di riconoscimento decrescente, anno {annoFiltro}, sui casi definiti
          con patologia accertata.
        </div>
        <div style={{ display: "grid", gap: "var(--space-2)" }}>
          {patologieAnno.length === 0 && (
            <div style={{ fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>Nessuna patologia con casi definiti sufficienti per questo anno.</div>
          )}
          {patologieAnno.slice(0, 15).map((p) => {
            const def = p.riconosciute + p.rigettate;
            const colore = p.tassoPerc >= 60 ? "var(--color-success)" : p.tassoPerc >= 45 ? "var(--color-warning)" : "var(--color-accent)";
            return (
              <div
                key={`${annoFiltro}-${p.codice}`}
                className="pat-row"
                style={{ padding: "7px 2px", borderBottom: "1px solid var(--color-border)", flexWrap: "wrap" }}
              >
                <span className="pat-codice" style={{ minWidth: 44, height: 24, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: "var(--radius-sm)", background: colore, color: "var(--color-raised)", fontWeight: 600, fontSize: "0.8125rem", padding: "0 6px", flexShrink: 0 }}>
                  {p.codice.slice(0, 6)}
                </span>
                <span className="pat-main" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span className="pat-nome">
                    {p.nome}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.875rem", color: "var(--color-text-soft)" }}>
                    {p.riconosciute.toLocaleString("it-IT", { useGrouping: "always" })} riconosciute / {def.toLocaleString("it-IT", { useGrouping: "always" })} definite
                  </span>
                </span>
                <span className="pat-valore" style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", fontSize: "0.9375rem", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {p.tassoPerc.toLocaleString("it-IT", { useGrouping: "always" })}%
                </span>
                <span className="pat-bar" style={{ display: "block", height: 5, borderRadius: 3, marginTop: 2, background: `linear-gradient(to right, ${colore} ${Math.min(p.tassoPerc, 100)}%, rgba(0,0,0,0.07) ${Math.min(p.tassoPerc, 100)}%)` }} />
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", marginTop: "var(--space-2)" }}>
          {dati.notaPatologie} Inoltre {dati.nonDeterminati.rigettatiNonD.toLocaleString("it-IT", { useGrouping: "always" })} pratiche
          rigettate e {dati.nonDeterminati.riconosciutiNonD.toLocaleString("it-IT", { useGrouping: "always" })} riconosciute (tutti gli anni)
          hanno ICD non determinato (escluse dal tasso per patologia).
        </div>
      </div>

      {/* Era un riquadro grigio sempre aperto in coda al widget: 600 caratteri
          sull'esito amministrativo, il piu' lungo della pagina e il piu'
          distante dal numero che spiega. */}
      <NotaGrafico titolo="Come leggere gli esiti di queste denunce">
        I valori sono il conteggio esatto delle pratiche alla rilevazione del {dati.dataRilevazione}
        (dataset open data INAIL, cadenza semestrale), non stime: ogni denuncia ha un esito
        amministrativo (riconosciuta, rigettata, in istruttoria). Il numero è una fotografia: le
        pratiche ancora in istruttoria ({istruttoriaPerc != null ? istruttoriaPerc.toLocaleString("it-IT") : ""}% delle denunce
        2025) saranno definite nella rilevazione successiva e il conteggio verrà aggiornato. I dati sono aggiornati alla rilevazione INAIL del 31 ottobre 2026. Con questa rilevazione il 2025 conta 98.276 pratiche, 36 in meno delle 98.312 riportate nella Relazione Annuale 2025: la rilevazione di ottobre ha rivisto il dato, definendo 6.844 pratiche prima in istruttoria (+4.881 riconosciute, +1.927 rigettate). Il dettaglio delle 36 pratiche di differenza non è ricostruibile dai dati pubblicati. Il tasso
        di riconoscimento si calcola sui soli casi definiti (riconosciute / definite). Le denunce
        possono essere plurime: più pratiche per lo stesso lavoratore.
      </NotaGrafico>

      <p className="source-note">
        Fonte: INAIL Open Data, DatiSemestraliMalattieProfessionaliDataProt, rilevazione{" "}
        {dati.dataRilevazione}. Elaborazione Osservatorio.
      </p>
    </div>
  );
}