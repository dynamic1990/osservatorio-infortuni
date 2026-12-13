"use client";

import { useMemo, useState } from "react";
import italy from "@svg-maps/italy";
import { regioneName } from "@/lib/labels";
import { MAP_ID_REGIONE } from "@/lib/regioni-map";
import { MAP_EMPTY, MAP_SCALE } from "@/lib/palette";
import { compactNumber } from "@/lib/format";

interface ItalyMapProps {
  // codice regione ("01".."20") -> casi
  regions: Record<string, number>;
  onSelect: (code: string | null) => void;
  selected: string | null;
  title?: string;
}

export function ItalyMap({ regions, onSelect, selected, title }: ItalyMapProps) {
  const [hover, setHover] = useState<string | null>(null); // map id

  const max = useMemo(() => {
    let m = 0;
    for (const k in regions) if (regions[k] > m) m = regions[k];
    return m || 1;
  }, [regions]);

  const colorFor = (code?: string): string => {
    if (!code) return MAP_EMPTY;
    const v = code ? regions[code] : undefined;
    if (v === undefined) return MAP_EMPTY;
    const idx = Math.round((v / max) * (MAP_SCALE.length - 1));
    return MAP_SCALE[idx];
  };

  const hoverCode = hover ? MAP_ID_REGIONE[hover] : undefined;
  const hoverValue = hoverCode ? regions[hoverCode] : undefined;

  // Ogni regione è un pulsante, non un rettangolo colorato: con Tab si
  // attraversano le venti regioni, con Invio si seleziona. Prima l'unica via
  // era il mouse, quindi la mappa era invisibile a chi non lo usa.
  const attiva = (code: string | undefined) => {
    if (!code) return;
    onSelect(selected === code ? null : code);
  };

  return (
    <div>
      {title && <h3 style={{ fontSize: "1.0625rem", margin: "0 0 var(--space-2)" }}>{title}</h3>}
      <svg
        viewBox={italy.viewBox}
        role="group"
        aria-label="Mappa delle regioni italiane: infortuni ogni 1.000 occupati. Usa Tab per spostarti tra le regioni e Invio per selezionarne una."
        style={{ width: "100%", maxWidth: 460, height: "auto", display: "block", margin: "0 auto" }}
      >
        {italy.locations.map((loc: { id: string; name: string; path: string }, i: number) => {
          const code = MAP_ID_REGIONE[loc.id];
          const isActive = selected === code;
          const isHover = hover === loc.id;
          const nome = code ? regioneName(code) : loc.name;
          const valore = code ? regions[code] : undefined;
          return (
            <path
              key={loc.id + i}
              d={loc.path}
              role={code ? "button" : undefined}
              tabIndex={code ? 0 : undefined}
              aria-label={
                code
                  ? `${nome}: ${valore !== undefined ? `${valore.toFixed(2).replace(".", ",")} infortuni ogni 1.000 occupati` : "nessun dato disponibile"}`
                  : undefined
              }
              aria-pressed={code ? isActive : undefined}
              onClick={() => attiva(code)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  attiva(code);
                }
              }}
              onFocus={() => setHover(loc.id)}
              onBlur={() => setHover(null)}
              onMouseEnter={() => setHover(loc.id)}
              onMouseLeave={() => setHover(null)}
              fill={colorFor(code)}
              stroke={isHover || isActive ? "#1a1a1a" : "#ffffff"}
              strokeWidth={isHover || isActive ? 2 : 0.8}
              style={{
                cursor: code ? "pointer" : "default",
                transition: "fill 0.15s, stroke 0.15s",
                opacity: isHover || isActive ? 1 : 0.92,
                outline: "none",
              }}
            />
          );
        })}
      </svg>
      <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", textAlign: "center", marginTop: "var(--space-2)" }} aria-live="polite">
        {hoverCode ? (
          <>
            <strong>{regioneName(hoverCode)}</strong>
            {" · "}
            {hoverValue !== undefined ? `${compactNumber(hoverValue)} casi` : "nessun dato"}
          </>
        ) : selected ? (
          <>
            <strong>{regioneName(selected)}</strong> selezionata (clicca o premi Invio per deselezionare)
          </>
        ) : (
          "Passa il mouse su una regione o clicca per selezionarla"
        )}
      </div>
    </div>
  );
}
