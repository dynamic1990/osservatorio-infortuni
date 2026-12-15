"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { salvaConsenso } from "@/lib/consent";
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

/**
 * Banner di consenso, con due scelte alla pari.
 *
 * Non e' un dialogo modale: non blocca la lettura e non intrappola il focus.
 * Compare solo se non c'e' una scelta salvata; dopo la scelta non si riapre.
 * "sconosciuto" e' il valore del server: in quel caso non si rende nulla,
 * cosi' chi ha gia' scelto non vede un lampeggio.
 */
export function ConsentBanner() {
  const consenso = useConsenso();
  const [chiuso, setChiuso] = useState(false);

  if (consenso === "sconosciuto" || consenso !== null || chiuso) return null;

  const scegli = (valore: "granted" | "denied") => {
    salvaConsenso(valore);
    setChiuso(true);
  };

  return (
    <section
      role="region"
      aria-label="Consenso ai cookie analitici"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 60,
        background: "var(--color-surface)",
        borderTop: "1px solid var(--color-divider)",
        boxShadow: "0 -6px 24px rgba(0, 0, 0, 0.08)",
      }}
    >
      <div
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "var(--space-4) var(--space-5)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "var(--space-4)",
        }}
      >
        <p style={{ flex: "1 1 320px", margin: 0, fontSize: "0.875rem", lineHeight: 1.55 }}>
          Usiamo Google Analytics solo se accetti, per capire quali pagine sono utili. Con
          Google Analytics non attivo non parte nessuna richiesta verso Google. Vercel
          Analytics resta senza cookie.{" "}
          <Link href="/privacy" style={{ color: "var(--color-link)", fontWeight: 600 }}>
            Leggi l&apos;informativa
          </Link>
          .
        </p>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <button type="button" onClick={() => scegli("denied")} style={stileBottone}>
            Rifiuta
          </button>
          <button type="button" onClick={() => scegli("granted")} style={stileBottone}>
            Accetta
          </button>
        </div>
      </div>
    </section>
  );
}
