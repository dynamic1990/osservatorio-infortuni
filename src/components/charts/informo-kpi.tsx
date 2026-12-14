"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo } from "react";
import { getInformoAnalisi, serieAnno } from "@/lib/informo-casi";

// KPI d'apertura della pagina Casi mortali: il dato più recente (2024) senza
// confronti anno su anno. Il confronto non ha senso qui perché l'archivio
// Infor.MO non è una panoramica totale degli eventi, ma un campione
// analizzato: la variazione tra anni misurerebbe più la copertura
// dell'archivio che il fenomeno reale. Si mostrano quindi il numero di casi
// analizzati, la copertura del dettaglio e la quota sul totale nazionale.
export function InformoKpi() {
  const data = useMemo(() => getInformoAnalisi(), []);
  const corrente = serieAnno(data, 2024);

  if (!corrente) return null;
  const totale = corrente.totaleFiltri ?? corrente.casiAnalizzati;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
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
          <div
            style={{
              fontSize: "0.875rem",
              color: "var(--color-accent)",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Casi mortali analizzati (Infor.MO)
          </div>
          <div style={{ fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>
            Archivio INAIL · casi mortali · 2024
          </div>
        </div>
      </div>

      <div className="page-kpi">
        <div className="page-kpi-cell">
          <span className="page-kpi-label">Casi 2024</span>
          <strong className="page-kpi-value">{totale?.toLocaleString("it-IT", { useGrouping: "always" }) ?? "—"}</strong>
          <span className="page-kpi-note">analizzati nell&apos;anno, sul totale dell&apos;archivio</span>
        </div>

        <div className="page-kpi-cell is-accent">
          <span className="page-kpi-label">Dettaglio completo</span>
          <strong className="page-kpi-value">
            {corrente.copertura !== undefined ? `${corrente.copertura.toLocaleString("it-IT", { useGrouping: "always" })}%` : "—"}
          </strong>
          <span className="page-kpi-note">dei casi dell&apos;archivio con dinamica e fattori</span>
        </div>

        <div className="page-kpi-cell">
          <span className="page-kpi-label">Quota sul totale nazionale</span>
          <strong className="page-kpi-value">
            {data.quotaPeriodo !== undefined ? `${data.quotaPeriodo.toLocaleString("it-IT", { useGrouping: "always" })}%` : "—"}
          </strong>
          <span className="page-kpi-note">
            dei {data.totaleMortaliNazionali?.toLocaleString("it-IT", { useGrouping: "always" }) ?? "—"} morti denunciati
            2014-2024 (serie INAIL)
          </span>
        </div>
      </div>

      <NotaGrafico titolo="Perimetro dei casi Infor.MO">
        Fonte: INAIL, archivio Infor.MO (InformoWeb), casi con tipoEvento mortale
        analizzati con il modello Informo. L&apos;archivio copre il 2010-2024, ma il
        confronto con le denunce nazionali è calcolato sul solo 2014-2024, l&apos;unico
        intervallo in cui esistono entrambi i dati: 2.617 casi analizzati su 14.070
        denunce con esito mortale. Il campione è una parte delle denunce di morte
        registrate da INAIL nello stesso periodo: la quota è dichiarata perché
        l&apos;analisi dei fattori vale per i casi analizzati, non per tutti i decessi
        denunciati. La copertura &ldquo;dettaglio completo&rdquo; misura invece quanti casi
        dell&apos;archivio hanno la scheda di analisi, ed è indipendente dal totale
        nazionale.
      </NotaGrafico>
    </div>
  );
}