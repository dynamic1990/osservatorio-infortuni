"use client";

import { useState, type ReactNode } from "react";
import { IconChevronDown } from "@/components/ui/icone";

// Blocco approfondimenti: raccoglie le analisi estese della dashboard.
// La homepage resta composta come il concept (quattro sezioni); chi vuole
// scendere nei dati apre questo blocco. Tutti i widget restano montati
// solo quando aperti, per non caricare dodici grafici a chi non li guarda.

interface DeepDiveProps {
  children: ReactNode;
  numero: number;
}

export function HomeDeepDive({ children, numero }: DeepDiveProps) {
  const [aperto, setAperto] = useState(false);

  return (
    <section className="deep-dive" id="approfondimenti">
      <button
        type="button"
        className="deep-dive-toggle"
        aria-expanded={aperto}
        aria-controls="approfondimenti-contenuto"
        onClick={() => setAperto((a) => !a)}
      >
        <span className="deep-dive-label">
          <span className="deep-dive-eyebrow">Analisi estese</span>
          <span className="deep-dive-title">
            {numero} approfondimenti sui dati INAIL
          </span>
          <span className="deep-dive-desc">
            Serie storica, settori ATECO, demografia, stagionalità, gravità delle lesioni,
            benchmark europeo e mappa territoriale completa.
          </span>
        </span>
        <span className={`deep-dive-chevron${aperto ? " is-open" : ""}`}>
          <IconChevronDown size={20} strokeWidth={2} aria-hidden />
        </span>
      </button>

      {aperto && (
        <div id="approfondimenti-contenuto" className="deep-dive-body">
          {children}
        </div>
      )}
    </section>
  );
}
