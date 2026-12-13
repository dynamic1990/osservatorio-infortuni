"use client";

import { useMemo, useState } from "react";
import italy from "@svg-maps/italy";
import { regioneName } from "@/lib/labels";
import { MAP_ID_REGIONE } from "@/lib/regioni-map";
import { MAP_EMPTY, MAP_EMPTY_PATTERN_STROKE, MAP_SCALE } from "@/lib/palette";

interface ItalyMapProps {
  // codice regione ("01".."20") -> valore
  regions: Record<string, number>;
  onSelect: (code: string | null) => void;
  selected: string | null;
  title?: string;
  /**
   * Come si scrive un valore: la mappa non sa se riceve un tasso o un
   * conteggio. Prima lo decideva da sola e scriveva sempre "casi", quindi
   * sulla home l'incidenza per 1.000 occupati diventava "49,7 casi".
   */
  formatValue: (valore: number) => string;
  /** Unità da mettere nell'aria-label: "infortuni ogni 1.000 occupati", "denunce". */
  ariaUnit: string;
  /**
   * Ancoraggio della scala. Con minValue a 0 il colore più chiaro è il
   * minimo assoluto; passando il minimo reale il gradino più chiaro
   * corrisponde alla regione meno colpita, come dice la legenda.
   */
  scaleMin?: number;
  scaleMax?: number;
}

export function ItalyMap({
  regions,
  onSelect,
  selected,
  title,
  formatValue,
  ariaUnit,
  scaleMin,
  scaleMax,
}: ItalyMapProps) {
  const [hover, setHover] = useState<string | null>(null); // map id

  // La scala deve descrivere la stessa trasformazione della legenda: stessi
  // estremi, stessi gradini. Prima normalizzava su 0..max mentre la legenda
  // mostrava min..max, così il primo gradino della legenda non compariva mai.
  const scala = useMemo(() => {
    let min = scaleMin;
    let max = scaleMax;
    if (min === undefined || max === undefined) {
      let calcMin = Infinity;
      let calcMax = -Infinity;
      for (const k in regions) {
        const v = regions[k];
        if (!Number.isFinite(v)) continue;
        if (v < calcMin) calcMin = v;
        if (v > calcMax) calcMax = v;
      }
      if (scaleMin === undefined) min = calcMin === Infinity ? 0 : calcMin;
      if (scaleMax === undefined) max = calcMax === -Infinity ? 1 : calcMax;
    }
    const minF = min ?? 0;
    const maxF = max ?? 1;
    return { min: minF, max: maxF === minF ? minF + 1 : maxF };
  }, [regions, scaleMin, scaleMax]);

  // Le regioni senza dato non prendono un colore: prendono un tratteggio.
  // Un valore assente non deve somigliare al valore piu' basso della scala,
  // soprattutto per chi distingue male i rossi.
  const nullo = (code?: string): boolean => {
    if (!code) return true;
    const v = regions[code];
    return v === undefined || !Number.isFinite(v);
  };

  const colorFor = (code?: string): string => {
    const v = code ? regions[code] : undefined;
    if (v === undefined || !Number.isFinite(v)) return MAP_EMPTY;
    const range = scala.max - scala.min;
    const ratio = range > 0 ? (v - scala.min) / range : 1;
    const idx = Math.min(
      MAP_SCALE.length - 1,
      Math.max(0, Math.round(ratio * (MAP_SCALE.length - 1)))
    );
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
        aria-label={`Mappa delle regioni italiane: ${ariaUnit}. Usa Tab per spostarti tra le regioni e Invio per selezionarne una.`}
        className="italy-map-svg"
        style={{ width: "100%", maxWidth: 460, height: "auto", display: "block", margin: "0 auto" }}
      >
        <defs>
          <pattern
            id="mappa-nessun-dato"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="6" fill={MAP_EMPTY} />
            <line x1="0" y1="0" x2="0" y2="6" stroke={MAP_EMPTY_PATTERN_STROKE} strokeWidth="1.4" />
          </pattern>
        </defs>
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
                  ? `${nome}: ${
                      valore !== undefined && Number.isFinite(valore)
                        ? `${formatValue(valore)} ${ariaUnit}`
                        : "nessun dato disponibile"
                    }`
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
              fill={nullo(code) ? "url(#mappa-nessun-dato)" : colorFor(code)}
              // Tre stati, tre segni diversi: hover = bordo sottile, selezione =
              // bordo pieno, focus = anello esterno. Prima erano lo stesso tratto
              // e `outline: none` toglieva anche quello del browser.
              stroke={isActive ? "#1a1a1a" : isHover ? "#5a6f77" : "#ffffff"}
              strokeWidth={isActive ? 2 : isHover ? 1.4 : 0.8}
              className={code ? "italy-map-region" : undefined}
              style={{
                cursor: code ? "pointer" : "default",
                transition: "fill 0.15s, stroke 0.15s, stroke-width 0.15s",
                opacity: isHover || isActive ? 1 : 0.92,
              }}
            />
          );
        })}
      </svg>
      <div
        style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", textAlign: "center", marginTop: "var(--space-2)" }}
        aria-live="polite"
      >
        {hoverCode ? (
          <>
            <strong>{regioneName(hoverCode)}</strong>
            {" · "}
            {hoverValue !== undefined && Number.isFinite(hoverValue)
              ? `${formatValue(hoverValue)} ${ariaUnit}`
              : "nessun dato"}
          </>
        ) : selected ? (
          <>
            <strong>{regioneName(selected)}</strong> selezionata (clicca o premi Invio per deselezionare)
          </>
        ) : (
          "Passa il mouse su una regione, toccala o raggiungila con Tab per selezionarla"
        )}
      </div>
    </div>
  );
}
