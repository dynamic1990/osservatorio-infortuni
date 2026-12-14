"use client";

import { useMemo, type ReactNode } from "react";
import { getVigilanzaData } from "@/lib/vigilanza";
import { exactNumber } from "@/lib/format";

interface KpiItem {
  label: string;
  value: string;
  sub?: string;
  split?: ReactNode;
  accent?: boolean;
}

function formatEuro(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 2 })} mld €`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 0 })} mln €`;
  return `${v.toLocaleString("it-IT", { useGrouping: "always" })} €`;
}

export function VigilanzaKpi() {
  const dati = useMemo(() => getVigilanzaData(), []);
  const serie = [...dati.serie].sort((a, b) => b.anno - a.anno);
  const ultimo = serie[0];
  const precedente = serie[1];

  const kpi: KpiItem[] = [
    {
      label: "Controlli avviati 2025",
      value: exactNumber(ultimo.controlliAvviati),
      sub: `INL+INPS+INAIL · € ${formatEuro(ultimo.recuperoEuro)} recuperati`,
    },
    {
      label: "Tasso di irregolarità",
      value: `${ultimo.tassoIrregolarita.toLocaleString("it-IT", { useGrouping: "always" })}%`,
      sub: precedente
        ? `aziende irregolari: ${exactNumber(ultimo.ispezioniIrregolari)} su ${exactNumber(ultimo.ispezioniDefinite)} definite · ${ultimo.tassoIrregolarita >= precedente.tassoIrregolarita ? "+" : ""}${(ultimo.tassoIrregolarita - precedente.tassoIrregolarita).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })} pt vs ${precedente.anno}`
        : `aziende irregolari: ${exactNumber(ultimo.ispezioniIrregolari)} su ${exactNumber(ultimo.ispezioniDefinite)} definite`,
      accent: false,
    },
    {
      label: "Lavoratori in nero",
      value: exactNumber(ultimo.lavoratoriInNero),
      sub: precedente ? `${ultimo.lavoratoriInNero >= precedente.lavoratoriInNero ? "+" : ""}${exactNumber(ultimo.lavoratoriInNero - precedente.lavoratoriInNero)} vs ${precedente.anno}` : undefined,
    },
    {
      label: "Violazioni sicurezza 2025",
      value: exactNumber(ultimo.violazioniSicurezza),
      sub: precedente ? `penali D.Lgs. 81/2008 · ${ultimo.violazioniSicurezza >= precedente.violazioniSicurezza ? "+" : ""}${((ultimo.violazioniSicurezza - precedente.violazioniSicurezza) / precedente.violazioniSicurezza * 100).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })}% vs ${precedente.anno}` : undefined,
      accent: true,
    },
  ];

  return (
    <div className="page-kpi">
      {kpi.map((k) => (
        <div className={`page-kpi-cell${k.accent ? " is-accent" : ""}`} key={k.label}>
          <span className="page-kpi-label">{k.label}</span>
          <strong className="page-kpi-value">{k.value}</strong>
          {k.split ?? (k.sub ? <span className="page-kpi-note">{k.sub}</span> : null)}
        </div>
      ))}
    </div>
  );
}