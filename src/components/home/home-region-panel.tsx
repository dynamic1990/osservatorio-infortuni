"use client";

import { useMemo, useState } from "react";
import { ItalyMap } from "@/components/charts/italy-map";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { regioneName } from "@/lib/labels";
import { mille } from "./format-home";

// Mappa con ranking laterale, come nel prototipo.
// Il colore della mappa segue l'indice di incidenza dell'ultimo anno
// consolidato, non il conteggio grezzo: così la lettura territoriale
// tiene conto della platea occupazionale.
export function HomeRegionPanel() {
  const indice = getIndiceIncidenza();
  const [selezionata, setSelezionata] = useState<string | null>(null);

  const annoMax = Math.max(...indice.nazionale.map((n) => n.anno));

  const perRegione = useMemo(() => {
    return indice.perRegione.filter((r) => r.anno === annoMax);
  }, [indice, annoMax]);

  // La mappa accetta un record codice -> valore; uso l'indice arrotondato
  // per mantenere la risoluzione della scala di rischio.
  const valoriMappa = useMemo(() => {
    const out: Record<string, number> = {};
    for (const r of perRegione) out[r.regione] = r.indice;
    return out;
  }, [perRegione]);

  const ranking = useMemo(
    () => [...perRegione].sort((a, b) => b.indice - a.indice).slice(0, 5),
    [perRegione],
  );

  const dettaglio = selezionata ? perRegione.find((r) => r.regione === selezionata) : null;

  return (
    <div className="region-content">
      <div style={{ flex: "0 0 auto", minWidth: 0, maxWidth: "46%" }}>
        <ItalyMap regions={valoriMappa} selected={selezionata} onSelect={setSelezionata} />
      </div>

      <div className="region-ranking">
        {dettaglio ? (
          <>
            <div style={{ borderBottom: "none", paddingBottom: 0, display: "block" }}>
              <div style={{ fontWeight: 700, color: "var(--color-primary)", fontSize: "0.875rem" }}>
                {regioneName(dettaglio.regione)}
              </div>
              <div style={{ color: "var(--color-text-muted)", marginTop: 2 }}>
                {dettaglio.indice.toFixed(2).replace(".", ",")} per 1.000 occupati
              </div>
              <div style={{ color: "var(--color-text-soft)", marginTop: 2 }}>
                {mille(dettaglio.casi)} denunce &middot; {mille(dettaglio.mortali)} mortali
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelezionata(null)}
              style={{
                border: 0,
                background: "transparent",
                color: "var(--color-accent-strong)",
                fontWeight: 700,
                fontSize: "0.8125rem",
                cursor: "pointer",
                textAlign: "right",
                padding: 0,
                fontFamily: "inherit",
              }}
            >
              &larr; Torna al ranking
            </button>
          </>
        ) : (
          <>
            {ranking.map((r) => (
              <div key={r.regione}>
                <span>{regioneName(r.regione)}</span>
                <b>{r.indice.toFixed(2).replace(".", ",")}</b>
              </div>
            ))}
            <a href="/temi/territori">Esplora la mappa &rarr;</a>
          </>
        )}
      </div>
    </div>
  );
}
