"use client";

import { useMemo, useState } from "react";
import { ItalyMap } from "@/components/charts/italy-map";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import { regioneName } from "@/lib/labels";
import { RISK_SCALE } from "@/lib/palette";
import { mille } from "./format-home";

// Mappa con ranking laterale.
// Il colore della mappa segue l'indice di incidenza dell'ultimo anno
// consolidato, non il conteggio grezzo: così la lettura territoriale
// tiene conto della platea occupazionale.
//
// Aggiunto dopo l'audit: la scala. Prima la mappa era una macchia di rossi
// senza legenda, quindi "più scuro" non significava niente di preciso. Ora
// sotto la mappa ci sono gli estremi reali dell'anno (min e max), così il
// colore si può ricondurre a un numero.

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

  const estremi = useMemo(() => {
    if (perRegione.length === 0) return null;
    const ordinate = [...perRegione].sort((a, b) => a.indice - b.indice);
    return { min: ordinate[0], max: ordinate[ordinate.length - 1] };
  }, [perRegione]);

  const dettaglio = selezionata ? perRegione.find((r) => r.regione === selezionata) : null;

  return (
    <div className="region-content">
      <div className="region-map">
        <ItalyMap
          regions={valoriMappa}
          selected={selezionata}
          onSelect={setSelezionata}
          formatValue={(v) => v.toFixed(2).replace(".", ",")}
          ariaUnit="infortuni ogni 1.000 occupati"
          scaleMin={estremi?.min.indice}
          scaleMax={estremi?.max.indice}
        />

        {/* Scala della mappa: due estremi con il numero, cinque gradini con
            il colore reale. Senza, il colore e' decorazione. */}
        {estremi && (
          <div className="mappa-scala" aria-label={`Scala di colore da ${estremi.min.indice.toFixed(1)} a ${estremi.max.indice.toFixed(1)} infortuni ogni 1.000 occupati`}>
            <span className="mappa-scala-estremo">{estremi.min.indice.toFixed(1).replace(".", ",")}</span>
            <span className="mappa-scala-barra" aria-hidden="true">
              {RISK_SCALE.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            <span className="mappa-scala-estremo">{estremi.max.indice.toFixed(1).replace(".", ",")}</span>
          </div>
        )}
      </div>

      <div className="region-ranking">
        {dettaglio ? (
          <>
            <div className="region-dettaglio">
              <div className="region-dettaglio-nome">{regioneName(dettaglio.regione)}</div>
              <div className="region-dettaglio-valore">
                {dettaglio.indice.toFixed(2).replace(".", ",")}
                <span> per 1.000 occupati</span>
              </div>
              <div className="region-dettaglio-nota">
                {mille(dettaglio.casi)} denunce &middot; {mille(dettaglio.mortali)} mortali
              </div>
            </div>
            <button type="button" className="region-torna" onClick={() => setSelezionata(null)}>
              &larr; Torna alla classifica
            </button>
          </>
        ) : (
          <>
            <div className="region-ranking-titolo">Incidenza più alta</div>
            {ranking.map((r) => (
              <button
                type="button"
                key={r.regione}
                className="region-riga"
                onClick={() => setSelezionata(r.regione)}
              >
                <span>{regioneName(r.regione)}</span>
                <b>{r.indice.toFixed(2).replace(".", ",")}</b>
              </button>
            ))}
            <a href="/temi/territori">Esplora la mappa &rarr;</a>
          </>
        )}
      </div>
    </div>
  );
}
