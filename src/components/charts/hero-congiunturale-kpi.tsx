"use client";

import { useMemo, useState } from "react";
import { NumeroAnimato } from "@/components/ui/numero-animato";
import { SparklineMortali } from "@/components/charts/sparkline-mortali";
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
import { getCongiunturaleData } from "@/lib/multidimensionale";
import metaRaw from "@/data/generated/inail-infortuni-serie.meta.json";
import { compactNumber, exactNumber, decimale } from "@/lib/format";
import { GRID, MODAL_COLORS, PALETTE } from "@/lib/palette";
import { FiltroModalita, type ModalitaState } from "@/components/charts/filtro-modalita";
import { NotaGrafico } from "@/components/charts/nota-grafico";

const MESI_NOMI = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];
const MESI_NOMI_LUNGHI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

// Data di estrazione della fonte (metadato ETL), formattata per la UI.
function dataEstrazioneFonte(): string {
  try {
    const raw = (metaRaw as { extractedAt?: string }).extractedAt;
    if (!raw) return "";
    return new Date(raw).toLocaleDateString("it-IT", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

// Giorni effettivi dei dati YTD disponibili, gestendo i bisestili.
/** Giorni effettivi da gennaio al mese finale del periodo osservato. */
function giorniPeriodo(anno: number, meseFinale: number): number {
  const giorniMesi = [31, anno % 4 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return giorniMesi.slice(0, meseFinale).reduce((a, b) => a + b, 0);
}

export function HeroCongiunturaleKpi() {
  const data = useMemo(() => getCongiunturaleData(), []);
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });
  const filtroMod: "totale" | "lavoro" | "itinere" =
    modalita.lavoro && modalita.itinere
      ? "totale"
      : modalita.lavoro
      ? "lavoro"
      : "itinere";

  // Calcolo KPI in base alla modalità selezionata
  const kpiMod = useMemo(() => {
    if (filtroMod === "lavoro") return data.nazionale.lavoro;
    if (filtroMod === "itinere") return data.nazionale.itinere;
    return data.nazionale.totale;
  }, [data, filtroMod]);

  // Esiti mortali coerenti con l'ambito selezionato
  const mortali = useMemo(() => {
    if (filtroMod === "lavoro") return data.nazionale.mortaliLavoro;
    if (filtroMod === "itinere") return data.nazionale.mortaliItinere;
    return data.nazionale.mortali;
  }, [data, filtroMod]);

  // Periodo osservato: da gennaio all'ultimo mese presente nei dati.
  const meseFinale = data.mesi.length ? Math.max(...data.mesi) : 9;
  const etichettaPeriodo = `gennaio-${MESI_NOMI_LUNGHI[meseFinale - 1] ?? ""}`;
  const etichettaMeseFinale = MESI_NOMI_LUNGHI[meseFinale - 1] ?? "";

  // Media YTD: morti sul lavoro al giorno nel periodo coperto
  const giorni25 = giorniPeriodo(2025, meseFinale);
  const giorni26 = giorniPeriodo(2026, meseFinale);
  const mediaMortali25 = mortali.anno2025 / giorni25;
  const mediaMortali26 = mortali.anno2026 / giorni26;
  const deltaMedia = mediaMortali26 - mediaMortali25;
  const occMln = (data.nazionale.occupati2024 / 1_000_000).toFixed(1);

  // Calcolo incidenza nel periodo osservato per la modalità
  const occMigliaia = data.nazionale.occupati2024 / 1000;
  const inc25 = (kpiMod.anno2025 / occMigliaia).toFixed(2);
  const inc26 = (kpiMod.anno2026 / occMigliaia).toFixed(2);
  const deltaInc = (Number(inc26) - Number(inc25)).toFixed(2);

  // Serie mensile a confronto
  const chartData = useMemo(() => {
    return data.perMese.map((m) => {
      let v25 = m.tot2025;
      let v26 = m.tot2026;
      if (filtroMod === "lavoro") {
        v25 = m.lav2025;
        v26 = m.lav2026;
      } else if (filtroMod === "itinere") {
        v25 = m.iti2025;
        v26 = m.iti2026;
      }
      return {
        mese: MESI_NOMI[m.mese - 1] || `M${m.mese}`,
        "2025": v25,
        "2026": v26,
        deltaPerc: v25 > 0 ? (((v26 - v25) / v25) * 100).toFixed(1) : "0.0",
      };
    });
  }, [data, filtroMod]);

  const modLabel =
    filtroMod === "lavoro"
      ? "In occasione di lavoro"
      : filtroMod === "itinere"
      ? "In itinere"
      : "Tutti gli infortuni";

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* Intestazione e Controlli filtro */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "var(--space-3)",
          borderBottom: "1px solid var(--color-divider)",
          paddingBottom: "var(--space-3)",
        }}
      >
        <div>
          <div style={{ fontSize: "0.875rem", color: "var(--color-accent)", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Monitoraggio YTD a pari perimetro
          </div>
          <div style={{ fontSize: "1.15rem", fontWeight: 600 }}>
            Dati da inizio anno (YTD), aggiornati a {etichettaMeseFinale} 2026
          </div>
          {dataEstrazioneFonte() && (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 2 }}>
              Fonte INAIL, estrazione di {dataEstrazioneFonte()}
            </div>
          )}
        </div>

        {/* Filtro multiselezione modalità */}
        <FiltroModalita value={modalita} onChange={setModalita} />
      </div>

      {/* Griglia KPI Principali */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 0,
          borderTop: "1px solid var(--color-divider)",
        }}
      >
        {/* KPI 1: Numero Infortuni congiunturali */}
        <div
          style={{
            background: "transparent",
            padding: "12px 16px 0",
            borderLeft: "1px solid var(--color-divider)",
          }}
        >
          <div className="metric-label">{modLabel} · dati YTD</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)", marginTop: "var(--space-1)" }}>
            <span className="metric" style={{ fontSize: "1.7rem" }}>
              <NumeroAnimato valore={kpiMod.anno2026} />
            </span>
            <span style={{ fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>nel 2026</span>
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-soft)" }}>
            vs {exactNumber(kpiMod.anno2025)} nel 2025 (
            <span
              style={{
                fontWeight: 600,
                color: kpiMod.delta > 0 ? "var(--color-accent)" : "var(--color-success)",
              }}
            >
              {kpiMod.delta > 0 ? `+${exactNumber(kpiMod.delta)}` : exactNumber(kpiMod.delta)} casi,{" "}
              {kpiMod.deltaPerc > 0 ? `+${kpiMod.deltaPerc}%` : `${kpiMod.deltaPerc}%`}
            </span>
            )
          </div>
        </div>

        {/* KPI 2: Infortuni Mortali */}
        <div
          style={{
            background: "transparent",
            padding: "12px 16px 0",
            borderLeft: "1px solid var(--color-divider)",
          }}
        >
          <div className="metric-label">Esiti mortali denunciati</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)", marginTop: "var(--space-1)" }}>
            <span className="metric" style={{ fontSize: "1.7rem", color: "var(--color-accent)" }}>
              <NumeroAnimato valore={mortali.anno2026} />
            </span>
            <span style={{ fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>nel 2026</span>
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-soft)" }}>
            vs {exactNumber(mortali.anno2025)} nel 2025 (
            <span
              style={{
                fontWeight: 600,
                color: mortali.delta <= 0 ? "var(--color-success)" : "var(--color-accent)",
              }}
            >
              {mortali.delta > 0 ? `+${mortali.delta}` : mortali.delta} casi,{" "}
              {mortali.deltaPerc > 0 ? `+${mortali.deltaPerc}%` : `${mortali.deltaPerc}%`}
            </span>
            )
          </div>
        </div>

        {/* KPI 3: Incidenza nel periodo osservato per 1.000 occupati */}
        {/* Media YTD morti al giorno */}
        <div
          style={{
            background: "transparent",
            padding: "12px 16px 0",
            borderLeft: "1px solid var(--color-divider)",
          }}
        >
          <div className="metric-label">Media YTD morti sul lavoro al giorno</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)", marginTop: "var(--space-1)" }}>
            <span className="metric" style={{ fontSize: "1.7rem", color: "var(--color-accent)" }}>
              {decimale(mediaMortali26, 2)}
            </span>
            <span style={{ fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>al giorno nel 2026</span>
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-soft)" }}>
            vs {decimale(mediaMortali25, 2)} nel 2025 (
            <span
              style={{
                fontWeight: 600,
                color: deltaMedia <= 0 ? "var(--color-success)" : "var(--color-accent)",
              }}
            >
              {deltaMedia > 0 ? `+${decimale(deltaMedia, 2)}` : decimale(deltaMedia, 2)} al giorno
            </span>
            )
          </div>
          <SparklineMortali />
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-muted)" }}>
            {modLabel.toLowerCase()} · {mortali.anno2026} esiti sui giorni effettivi disponibili fino a fine {etichettaMeseFinale} 2026
          </div>
        </div>

        {/* KPI 3: Incidenza nel periodo osservato per 1.000 occupati */}
        <div
          style={{
            background: "transparent",
            padding: "12px 16px 0",
            borderLeft: "1px solid var(--color-divider)",
          }}
        >
          <div className="metric-label">Incidenza nel periodo</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)", marginTop: "var(--space-1)" }}>
            <span className="metric" style={{ fontSize: "1.7rem" }}>{inc26}</span>
            <span style={{ fontSize: "0.875rem", color: "var(--color-text-soft)" }}>per 1.000 occ.</span>
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-soft)" }}>
            vs {inc25} nel 2025 (
            <span style={{ fontWeight: 600, color: Number(deltaInc) > 0 ? "var(--color-accent)" : "var(--color-success)" }}>
              {Number(deltaInc) > 0 ? `+${deltaInc}` : deltaInc} per mille
            </span>
            )
          </div>
        </div>

        {/* KPI 4: Base occupazionale / Denominatore */}
        <div
          style={{
            background: "transparent",
            padding: "12px 16px 0",
            borderLeft: "1px solid var(--color-divider)",
          }}
        >
          <div className="metric-label">Base Occupati (Denominatore)</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)", marginTop: "var(--space-1)" }}>
            <span className="metric" style={{ fontSize: "1.7rem" }}>{occMln}M</span>
            <span style={{ fontSize: "0.875rem", color: "var(--color-text-soft)" }}>occupati 15-64</span>
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "var(--space-1)", color: "var(--color-text-soft)" }}>
            Fonte: <strong>Eurostat lfst_r_lfe2emp / ISTAT RCFL</strong>
          </div>
        </div>
      </div>

      {/* Grafico a barre mensile a confronto 2025 vs 2026 */}
      <div style={{ marginTop: "var(--space-2)" }}>
        <div style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "var(--space-2)" }}>
          Denunce per mese, da gennaio a {etichettaMeseFinale} ({modLabel.toLowerCase()})
        </div>
        <div style={{ width: "100%", height: 244 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 16, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => compactNumber(v)} width={50} />
              <Tooltip
                formatter={(val: unknown, name: unknown) => [
                  `${exactNumber(Number(val))} casi`,
                  `${String(name)}`,
                ]}
              />
              <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
              <Bar dataKey="2025" name="2025" fill={PALETTE[5]} isAnimationActive={false} radius={[2, 2, 0, 0]} />
              <Bar dataKey="2026" name="2026" fill={MODAL_COLORS.lavoro} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <NotaGrafico titolo="Che cosa misura questo confronto">
          <p>
            Ogni barra è il flusso denunciato in quel mese, non un cumulato; la somma delle barre
            dà il totale del periodo. Confronto a pari periodo ({etichettaPeriodo}) su tutte le 20
            regioni.
          </p>
          <p>
            Ogni anno è letto alla propria rilevazione (fine {etichettaMeseFinale}), quindi il
            confronto è a pari ritardo dalla fine del periodo e non su dati definitivi. I dati 2025
            e 2026 sono denunce mensili provvisorie soggette a consolidamento e non sono sommati
            alle serie storiche consolidate 2021-2025.
          </p>
        </NotaGrafico>
      </div>
    </div>
  );
}
