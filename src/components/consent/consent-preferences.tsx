"use client";

import type { CSSProperties } from "react";
import { revocaConsenso, salvaConsenso, type ConsensoLetto } from "@/lib/consent";
import { useConsenso } from "./use-consenso";

const stileBottone: CSSProperties = {
  padding: "0.55rem 1.1rem",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--color-border)",
  background: "var(--color-surface)",
  color: "var(--color-text)",
  fontSize: "0.875rem",
  fontWeight: 600,
  cursor: "pointer",
};

const etichetta = (stato: ConsensoLetto) =>
  stato === "granted"
    ? "Accettato"
    : stato === "denied"
      ? "Rifiutato"
      : stato === "sconosciuto"
        ? "In lettura"
        : "Nessuna scelta";

/** Revoca o cambia la scelta dalla pagina privacy. */
export function ConsentPreferences() {
  const stato = useConsenso();

  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
        Stato attuale: <strong style={{ color: "var(--color-text)" }}>{etichetta(stato)}</strong>.
      </p>
      <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <button type="button" onClick={() => salvaConsenso("denied")} style={stileBottone}>
          Rifiuta Google Analytics
        </button>
        <button type="button" onClick={() => salvaConsenso("granted")} style={stileBottone}>
          Accetta Google Analytics
        </button>
        <button type="button" onClick={() => revocaConsenso()} style={stileBottone}>
          Revoca la scelta
        </button>
      </div>
    </div>
  );
}
