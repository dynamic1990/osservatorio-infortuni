"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevronDown, IconCheck } from "@tabler/icons-react";

// Selettore dell'anno: un menu, non una fila di pastiglie.
// Con sei anni la fila di pillole occupa mezza riga e cresce a ogni vintage;
// qui l'anno selezionato resta uno solo e il resto compare su richiesta.
//
// Accessibilità: bottone con aria-haspopup, lista con role="listbox",
// frecce per muoversi, Invio per scegliere, Esc per chiudere, click fuori
// per chiudere. Niente trappole: il fuoco torna al bottone alla chiusura.

interface Props {
  anni: string[];
  valore: string;
  onChange: (anno: string) => void;
  label?: string;
  /** Anni ordinati dal più recente: default true, come ci si aspetta da un cruscotto. */
  decrescente?: boolean;
}

export function SelettoreAnno({ anni, valore, onChange, label = "Anno", decrescente = true }: Props) {
  const [aperto, setAperto] = useState(false);
  const [evidenziato, setEvidenziato] = useState(valore);
  // Su schermi bassi il menu sotto il bottone finisce fuori dal viewport:
  // in quel caso si apre verso l'alto. Il calcolo si fa all'apertura, in un
  // gestore di evento, non in un effetto che provocherebbe un render a cascata.
  const [versoAlto, setVersoAlto] = useState(false);
  const contenitore = useRef<HTMLDivElement | null>(null);
  const bottone = useRef<HTMLButtonElement | null>(null);

  const elenco = decrescente ? [...anni].sort((a, b) => Number(b) - Number(a)) : anni;

  useEffect(() => {
    if (!aperto) return;

    const fuori = (e: MouseEvent) => {
      if (contenitore.current && !contenitore.current.contains(e.target as Node)) setAperto(false);
    };
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("mousedown", fuori);
    document.addEventListener("keydown", tasti);
    return () => {
      document.removeEventListener("mousedown", fuori);
      document.removeEventListener("keydown", tasti);
    };
  }, [aperto]);

  const scegli = (anno: string) => {
    onChange(anno);
    setAperto(false);
    bottone.current?.focus();
  };

  const apri = () => {
    const r = bottone.current?.getBoundingClientRect();
    if (r) {
      // Altezza stimata: sei voci da 44px su mobile, 30px su desktop, piu' il padding.
      const riga = window.innerWidth <= 640 ? 44 : 30;
      const altezza = Math.min(232, elenco.length * riga + 8);
      const spazioSotto = window.innerHeight - r.bottom;
      setVersoAlto(spazioSotto < altezza + 12 && r.top > spazioSotto);
    }
    setEvidenziato(valore);
    setAperto(true);
  };

  const scorri = (delta: number) => {
    const i = elenco.indexOf(evidenziato);
    const prossimo = elenco[Math.min(elenco.length - 1, Math.max(0, i + delta))];
    if (prossimo) setEvidenziato(prossimo);
  };

  return (
    <div className="anno-select" ref={contenitore}>
      <span className="anno-select-label">{label}</span>
      <button
        ref={bottone}
        type="button"
        className="anno-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={aperto}
        onClick={() => (aperto ? setAperto(false) : apri())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!aperto) apri();
            scorri(e.key === "ArrowDown" ? 1 : -1);
          }
        }}
      >
        <span>{valore}</span>
        <IconChevronDown size={16} strokeWidth={1.8} aria-hidden className={aperto ? "is-open" : undefined} />
      </button>

      {aperto && (
        <ul
          className={`anno-select-menu${versoAlto ? " is-up" : ""}`}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              scorri(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              scorri(-1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              scegli(evidenziato);
            }
          }}
        >
          {elenco.map((a) => (
            <li key={a} role="option" aria-selected={a === valore}>
              <button
                type="button"
                className={`anno-select-option${a === valore ? " is-selected" : ""}${
                  a === evidenziato ? " is-highlighted" : ""
                }`}
                onClick={() => scegli(a)}
                onMouseEnter={() => setEvidenziato(a)}
              >
                <span>{a}</span>
                {a === valore && <IconCheck size={15} strokeWidth={2} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}