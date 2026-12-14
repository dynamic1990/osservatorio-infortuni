"use client";

import { ACCENT } from "@/lib/palette";

// Barre orizzontali per i report.
//
// Perche' un componente e non una tabella: in un report sui settori la
// domanda del lettore e' "quanto pesa il primo rispetto al secondo", e una
// tabella di numeri la lascia fare a mente. Una barra risponde in un colpo.
// La tabella resta sotto, per chi vuole la cifra esatta.
//
// Perche' non Recharts: qui non servono assi, tooltip o responsive
// container. Un elenco di righe con una barra e' piu' leggero, stampa bene
// e non richiede JavaScript per essere letto (i valori sono testo).

export interface VoceBarra {
  nome: string;
  valore: number;
  quota?: string;
  nota?: string;
}

interface Props {
  voci: VoceBarra[];
  unita?: string;
  colore?: string;
  massimo?: number;
}

export function BarreOrizzontali({ voci, unita = "casi", colore = ACCENT, massimo }: Props) {
  const max = massimo ?? Math.max(...voci.map((v) => v.valore), 1);

  return (
    <div className="barre-report" role="list">
      {voci.map((v) => {
        const pct = Math.max(1.5, (v.valore / max) * 100);
        return (
          <div className="barra-report" key={v.nome} role="listitem">
            <div className="barra-report-testa">
              <span className="barra-report-nome">{v.nome}</span>
              <span className="barra-report-cifra">
                {v.valore.toLocaleString("it-IT", { useGrouping: "always" })}
                {v.quota ? <span className="barra-report-quota"> · {v.quota}</span> : null}
              </span>
            </div>
            <div className="barra-report-binario" aria-hidden="true">
              <span style={{ width: `${pct}%`, background: colore }} />
            </div>
            {v.nota ? <span className="barra-report-nota">{v.nota}</span> : null}
          </div>
        );
      })}
      <p className="barra-report-unita">Valori in {unita}.</p>
    </div>
  );
}
