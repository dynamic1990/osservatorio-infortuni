"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import { SelettoreAnno } from "./selettore-anno";
import { getMalattieProfessionaliData, type RegioneMalattie } from "@/lib/malattie-professionali";
import { ItalyMap } from "@/components/charts/italy-map";
import { exactNumber } from "@/lib/format";
import { MAP_SCALE } from "@/lib/palette";
import { QuotaGenere } from "@/components/charts/quota-genere";

type Anno = "2025" | "2026";

function valore(r: RegioneMalattie, anno: Anno): number {
  return anno === "2025" ? r.anno2025 : r.anno2026;
}

export function MalattieRegioniWidget() {
  const dati = useMemo(() => getMalattieProfessionaliData(), []);
  const [selected, setSelected] = useState<string | null>(null);
  const [anno, setAnno] = useState<Anno>("2026");

  const valoriRegioni = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of dati.regioni) map[r.codice] = valore(r, anno);
    return map;
  }, [dati, anno]);

  const ranking = useMemo(() => [...dati.regioni].sort((a, b) => valore(b, anno) - valore(a, anno)), [dati, anno]);
  const sel = selected ? dati.regioni.find((r) => r.codice === selected) : null;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>Denunce per regione (sede INAIL di protocollazione)</div>
        <SelettoreAnno
          anni={["2025", "2026"]}
          valore={anno}
          onChange={(a) => setAnno(a as Anno)}
          label="Semestre"
        />
      </div>

      <div className="grid-map-panel">
        <div style={{ minWidth: 0 }}>
          <ItalyMap
            regions={valoriRegioni}
            onSelect={setSelected}
            selected={selected}
            formatValue={(v) => exactNumber(v)}
            ariaUnit="denunce"
          />
        </div>
        <div style={{ minWidth: 0, display: "grid", gap: "var(--space-3)" }}>
          {sel && (
            <div style={{ background: "var(--color-accent-soft)", border: "1px solid var(--color-divider)", borderRadius: "var(--radius-md)", padding: "var(--space-3) var(--space-4)", fontSize: "0.9375rem" }}>
              <strong>{sel.nome}</strong> · {exactNumber(valore(sel, anno))} denunce
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                <div><div style={{ fontSize: "0.75rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>gen-ott 2025</div><div style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{exactNumber(sel.anno2025)}</div></div>
                <div><div style={{ fontSize: "0.75rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>gen-ott 2026</div><div style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{exactNumber(sel.anno2026)}</div></div>
              </div>
              {sel.deltaPerc !== null && (
                <div style={{ marginTop: "var(--space-2)", fontSize: "0.875rem" }}>
                  Variazione: <strong style={{ color: (sel.deltaPerc ?? 0) >= 0 ? "var(--color-accent)" : "var(--color-success)" }}>{(sel.deltaPerc ?? 0) >= 0 ? "+" : ""}{(sel.deltaPerc ?? 0).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })}%</strong>
                </div>
              )}
              <div style={{ marginTop: "var(--space-2)" }}>
                <QuotaGenere maschi={sel.maschi} femmine={sel.femmine} compact />
              </div>
            </div>
          )}
          <div style={{ maxHeight: 300, overflowY: "auto", border: "1px solid var(--color-divider)", borderRadius: "var(--radius-md)" }}>
            {ranking.map((r, idx) => {
              const maxV = ranking[0] ? valore(ranking[0], anno) : 1;
              const colorIdx = Math.min(MAP_SCALE.length - 1, Math.floor((valore(r, anno) / maxV) * (MAP_SCALE.length - 1)));
              return (
                <button key={r.codice} type="button" onClick={() => setSelected(selected === r.codice ? null : r.codice)}
                  style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", width: "100%", padding: "7px 10px", border: "none", borderBottom: "1px solid var(--color-border)", background: selected === r.codice ? "var(--color-accent-soft)" : "transparent", cursor: "pointer", textAlign: "left", font: "inherit", fontSize: "0.875rem", color: "var(--color-text)" }}>
                  <span style={{ minWidth: 18, fontSize: "0.75rem", color: "var(--color-text-soft)", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{idx + 1}</span>
                  <span style={{ width: 10, height: 10, borderRadius: "var(--radius-sm)", background: MAP_SCALE[colorIdx], flexShrink: 0 }} />
                  <span style={{ flex: 1, fontWeight: 500 }}>{r.nome}</span>
                  <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{exactNumber(valore(r, anno))}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <NotaGrafico titolo="La regione è la sede INAIL, non il domicilio">
        La ripartizione per regione si basa sulla <strong>sede INAIL competente per la protocollazione</strong> della denuncia (dove il caso è gestito amministrativamente), non sul luogo di lavoro o sulla residenza del lavoratore. Il dato va letto come indicatore dell&apos;attività di denuncia, non della distribuzione territoriale del rischio.
      </NotaGrafico>
    </div>
  );
}
