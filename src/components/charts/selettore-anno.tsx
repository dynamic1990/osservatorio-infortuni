"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevronDown, IconCheck } from "@/components/ui/icone";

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
  multiplo?: false;
  /** Colore associato all'anno: nei grafici a più serie il colore è legenda. */
  colore?: (anno: string) => string;
}

interface PropsMulti {
  anni: string[];
  valori: string[];
  onChangeMulti: (anni: string[]) => void;
  label?: string;
  decrescente?: boolean;
  multiplo: true;
  colore?: (anno: string) => string;
}

export function SelettoreAnno(props: Props | PropsMulti) {
  const { anni, label = "Anno", decrescente = true, colore } = props;
  const multiplo = props.multiplo === true;
  const selezionati = multiplo ? props.valori : [props.valore];

  const [aperto, setAperto] = useState(false);
  const [evidenziato, setEvidenziato] = useState<string>(selezionati[0] ?? "");
  // Su schermi bassi il menu sotto il bottone finisce fuori dal viewport:
  // in quel caso si apre verso l'alto. Il calcolo si fa all'apertura, in un
  // gestore di evento, non in un effetto che provocherebbe un render a cascata.
  const [versoAlto, setVersoAlto] = useState(false);
  const contenitore = useRef<HTMLDivElement | null>(null);
  const bottone = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLUListElement | null>(null);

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
    if (multiplo) {
      // In multi-selezione il menu resta aperto: chi sceglie tre anni non deve
      // riaprirlo tre volte. L'ultimo anno non si puo' togliere, altrimenti
      // la lista resterebbe senza perimetro.
      const ha = props.valori.includes(anno);
      if (ha && props.valori.length === 1) return;
      const nuovi = (ha ? props.valori.filter((a) => a !== anno) : [...props.valori, anno]).sort(
        (a, b) => Number(a) - Number(b)
      );
      props.onChangeMulti(nuovi);
      setEvidenziato(anno);
      return;
    }
    props.onChange(anno);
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
    setEvidenziato(selezionati[0] ?? "");
    setAperto(true);
    // Il fuoco entra nella lista: senza, frecce e Invio restano sul bottone e
    // il menu si apre ma non si puo' usare da tastiera.
    requestAnimationFrame(() => menu.current?.focus());
  };

  // Etichetta del bottone: con piu' anni si dice quanti e quali, non l'elenco
  // intero: "3 anni: 2023-2025" si legge, "2023, 2024, 2025" allunga il bottone.
  const etichetta = (() => {
    if (!multiplo) return props.valore;
    if (props.valori.length === 1) return props.valori[0];
    const ordinati = [...props.valori].sort((a, b) => Number(a) - Number(b));
    if (ordinati.length === elenco.length) return "Tutti gli anni";
    return `${ordinati[0]}\u2013${ordinati[ordinati.length - 1]}`;
  })();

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
            else scorri(e.key === "ArrowDown" ? 1 : -1);
          } else if ((e.key === "Enter" || e.key === " ") && !aperto) {
            e.preventDefault();
            apri();
          }
        }}
      >
        <span>{etichetta}</span>
        <IconChevronDown size={16} strokeWidth={1.8} aria-hidden className={aperto ? "is-open" : undefined} />
      </button>

      {aperto && (
        <ul
          ref={menu}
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
            <li key={a} role="option" aria-selected={selezionati.includes(a)}>
              <button
                type="button"
                className={`anno-select-option${selezionati.includes(a) ? " is-selected" : ""}${
                  a === evidenziato ? " is-highlighted" : ""
                }`}
                onClick={() => scegli(a)}
                onMouseEnter={() => setEvidenziato(a)}
              >
                {colore && (
                  <span
                    className="anno-select-swatch"
                    style={{ background: colore(a) }}
                    aria-hidden
                  />
                )}
                <span>{a}</span>
                {selezionati.includes(a) && <IconCheck size={15} strokeWidth={2} aria-hidden />}
              </button>
            </li>
          ))}
          {/* In multi-selezione il menu non si chiude a ogni scelta: serve
              un'uscita esplicita. Un click fuori funziona, ma non si vede. */}
          {multiplo && (
            <li className="anno-select-done-row">
              <button
                type="button"
                className="anno-select-done"
                onClick={() => {
                  setAperto(false);
                  bottone.current?.focus();
                }}
              >
                Fatto{props.valori.length > 1 ? ` (${props.valori.length} anni)` : ""}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}