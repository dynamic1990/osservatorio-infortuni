import type { CSSProperties } from "react";
import { MODAL_COLORS } from "@/lib/palette";

export interface ModalitaState {
  lavoro: boolean;
  itinere: boolean;
}

interface Props {
  value: ModalitaState;
  onChange: (next: ModalitaState) => void;
  size?: "sm" | "md";
}

// Il colore del pulsante attivo è lo stesso della serie che controlla (RULES.md Regola 4).
// "In occasione di lavoro" usa MODAL_COLORS.lavoro, "In itinere" MODAL_COLORS.itinere.
export function FiltroModalita({ value, onChange, size = "md" }: Props) {
  const fontsize = size === "sm" ? "0.78rem" : "0.85rem";
  const padding = size === "sm" ? "4px 10px" : "6px 14px";
  const nienteAttivo = !value.lavoro && !value.itinere;

  const toggle = (k: "lavoro" | "itinere") => {
    if (value.lavoro && value.itinere) {
      onChange({ ...value, [k]: false });
    } else if (value[k]) {
      const altro = k === "lavoro" ? "itinere" : "lavoro";
      onChange({ ...value, [k]: false, [altro]: true });
    } else {
      onChange({ ...value, [k]: true });
    }
  };

  const base: CSSProperties = {
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    cursor: "pointer",
    transition: "all 0.15s ease",
    fontWeight: 600,
    fontSize: fontsize,
    padding,
    background: "var(--color-raised)",
  };

  // Il canale attivo resta riconoscibile dal colore del bordo e del testo,
  // ma senza riempimento pieno: due pillole saturi accanto ai filtri tenui
  // sbilanciavano la riga. La mappa colore -> canale resta quella di prima.
  const stile = (attivo: boolean, colore: string): CSSProperties => ({
    ...base,
    // Qui il colore attivo NON si neutralizza: RULES.md impone che il colore
    // del filtro coincida con quello della serie, altrimenti il lettore non
    // sa piu' quale linea sta guardando. Cambia solo lo stato inattivo, che
    // passa sulla pietra come gli altri filtri.
    background: attivo
      ? colore === MODAL_COLORS.itinere
        ? "var(--color-secondary-light)"
        : "var(--color-accent-soft)"
      : "var(--color-surface-2)",
    color: attivo ? colore : "var(--color-text-soft)",
    borderColor: attivo ? colore : "transparent",
    fontWeight: attivo ? 700 : 500,
  });

  return (
    <div className={size === "sm" ? "filtro-pills" : "filtro-pills filtro-pills-lg"}>
      <button
        type="button"
        onClick={() => toggle("lavoro")}
        style={stile(value.lavoro, MODAL_COLORS.lavoro)}
        aria-pressed={value.lavoro}
      >
        {value.lavoro ? "✓ " : ""}In occasione di lavoro
      </button>
      <button
        type="button"
        onClick={() => toggle("itinere")}
        style={stile(value.itinere, MODAL_COLORS.itinere)}
        aria-pressed={value.itinere}
      >
        {value.itinere ? "✓ " : ""}In itinere
      </button>
      {nienteAttivo ? (
        <span style={{ fontSize: "0.8125rem", color: "var(--color-accent)" }}>
          seleziona almeno una modalità
        </span>
      ) : null}
    </div>
  );
}
