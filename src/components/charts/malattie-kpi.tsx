"use client";

import { useMemo, type ReactNode } from "react";
import { getMalattieProfessionaliData } from "@/lib/malattie-professionali";
import { exactNumber } from "@/lib/format";
import { QuotaGenere } from "@/components/charts/quota-genere";

interface KpiItem {
  label: string;
  value: string;
  sub?: string;
  split?: ReactNode;
  accent?: boolean;
}

export function MalattieKpi() {
  const dati = useMemo(() => getMalattieProfessionaliData(), []);

  const sem = dati.nazionale.confrontoPrimoSemestre;
  const delta = sem.delta;
  const deltaPerc = sem.deltaPerc;
  const trendUp = delta >= 0;
  // La ripartizione di genere va calcolata sullo stesso periodo del valore
  // mostrato (gen-ott 2026). `dati.nazionale.perGenere` copre il biennio
  // sommato: usarla sotto un totale del solo 2026 dava 130.566 maschi su
  // 94.394 denunce, cioe' un rapporto impossibile.
  const genere = useMemo(() => {
    const serie = dati.nazionale.serieMensile.filter((r) => r.anno === "2026");
    return {
      M: serie.reduce((a, r) => a + r.maschi, 0),
      F: serie.reduce((a, r) => a + r.femmine, 0),
    };
  }, [dati]);
  const decessi = dati.decessi;

  // Quota malattie muscolo-scheletriche (capitolo M ICD-10)
  const chiaviM = new Set([
    "SPALLA", "RACHIDE", "CANALICOLARI", "TENDINOPATIE", "TENOSINOVITI",
    "MENISCO", "ARTROSI", "SPONDILOSI", "DEFORMITA", "MUSCOLOSCHELETRICO_ALTRO",
  ]);
  const casiM = dati.categorie.filter((c) => chiaviM.has(c.key)).reduce((a, c) => a + c.casi, 0);
  const quotaM = dati.nazionale.totale > 0 ? Math.round((casiM / dati.nazionale.totale) * 100) : 0;

  // KPI decessi: anno più recente vs anno precedente (RULES.md Regola 1/2, niente aggregato 2020-2024)
  const perAnno = [...decessi.perAnno].sort((a, b) => a.anno.localeCompare(b.anno));
  const annoDec = perAnno[perAnno.length - 1];
  const prevDec = perAnno[perAnno.length - 2];
  const deltaDec = annoDec ? annoDec.casi - (prevDec?.casi ?? 0) : 0;
  const decM = annoDec?.maschi ?? 0;
  const decF = annoDec?.femmine ?? 0;
  const quotaDecM = decM + decF > 0 ? Math.round((decM / (decM + decF)) * 100) : 0;

  const kpi: KpiItem[] = [
    {
      // Prima mostrava la somma dei due anni (175.888) etichettata "denunce
      // nel periodo": un numero che non esiste in nessuna rilevazione INAIL,
      // perche' sommava gennaio-ottobre 2025 a gennaio-ottobre 2026. La
      // Regola 1 vieta esattamente questo. Ora i due periodi stanno separati.
      label: "Denunce gen-ott 2026",
      value: exactNumber(sem.anno2026),
      sub: `gen-ott 2025: ${exactNumber(sem.anno2025)} · ${sem.etichetta}`,
      split: <QuotaGenere maschi={genere.M ?? 0} femmine={genere.F ?? 0} compact />,
    },
    {
      label: "2026 vs 2025, stesso periodo",
      value: `${deltaPerc !== null && deltaPerc > 0 ? "+" : ""}${(deltaPerc ?? 0).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })}%`,
      sub: `${trendUp ? "+" : ""}${exactNumber(delta)} denunce in piu'`,
      accent: trendUp,
    },
    {
      label: "Patologie muscolo-scheletriche",
      value: `${quotaM}%`,
      sub: `${exactNumber(casiM)} denunce su capitolo M ICD-10`,
    },
    {
      label: "Decessi registrati",
      value: exactNumber(annoDec?.casi ?? 0),
      sub:
        prevDec !== null && prevDec !== undefined
          ? `${deltaDec >= 0 ? "+" : ""}${exactNumber(deltaDec)} vs ${prevDec.anno} · età media ${(decessi.etaMedia ?? 0).toString().replace(".", ",")} anni · ${quotaDecM}% M`
          : `anno ${annoDec?.anno} · età media ${(decessi.etaMedia ?? 0).toString().replace(".", ",")} anni · ${quotaDecM}% M`,
      accent: deltaDec > 0,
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
