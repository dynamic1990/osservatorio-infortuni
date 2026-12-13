"use client";

import { useEffect, useRef } from "react";

/**
 * Comportamento da finestra modale, in un posto solo.
 *
 * Prima la gestione del focus era scritta a mano nel menu di navigazione e
 * assente altrove: il modale della metodologia si apriva col focus rimasto
 * sul pulsante dietro la tendina, quindi Tab attraversava la pagina sotto.
 * Il dialog della ricerca aveva il focus iniziale ma non il ritorno.
 *
 * Cosa fa, in ordine:
 * 1. salva l'elemento che aveva il focus (il trigger) e porta il focus nel
 *    pannello;
 * 2. tiene Tab dentro il pannello, in entrambe le direzioni;
 * 3. su Escape chiude e restituisce il focus al trigger;
 * 4. blocca lo scroll del body mentre e' aperto.
 *
 * `attivo` a false non fa nulla: cosi' l'hook si puo' chiamare sempre, senza
 * mettere un componente condizionale nel JSX.
 */
export function useModale(attivo: boolean, onChiudi: () => void) {
  const pannelloRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // onChiudi cambia identita' a ogni render in molti chiamanti: tenerlo in un
  // ref evita di rimontare i listener e, soprattutto, di perdere il trigger
  // salvato al primo effetto. L'aggiornamento va in un effetto, non nel corpo
  // del componente: scrivere un ref durante il render non e' sicuro in React
  // 19 e la regola lint lo segnala.
  const chiudiRef = useRef(onChiudi);
  useEffect(() => {
    chiudiRef.current = onChiudi;
  }, [onChiudi]);

  useEffect(() => {
    if (!attivo) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    const pannello = pannelloRef.current;
    const focusabili = () =>
      pannello
        ? Array.from(
            pannello.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => el.offsetParent !== null || el === document.activeElement)
        : [];

    // Focus iniziale: il primo controllo, o il pannello stesso se non ce ne
    // sono. Senza, il focus resta dietro e lo screen reader annuncia la pagina.
    const primo = focusabili()[0];
    if (primo) primo.focus();
    else pannello?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        chiudiRef.current();
        return;
      }
      if (e.key !== "Tab" || !pannello) return;
      const lista = focusabili();
      if (lista.length === 0) {
        e.preventDefault();
        return;
      }
      const primoEl = lista[0];
      const ultimoEl = lista[lista.length - 1];
      const dentro = pannello.contains(document.activeElement);
      if (!dentro) {
        e.preventDefault();
        primoEl.focus();
        return;
      }
      if (e.shiftKey && document.activeElement === primoEl) {
        e.preventDefault();
        ultimoEl.focus();
      } else if (!e.shiftKey && document.activeElement === ultimoEl) {
        e.preventDefault();
        primoEl.focus();
      }
    };

    const overflowPrecedente = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowPrecedente;
      // Il trigger puo' essere stato smontato (navigazione): in quel caso
      // non c'e' dove tornare, e chiamare focus() su un nodo staccato non fa
      // nulla ma non rompe.
      triggerRef.current?.focus?.();
      triggerRef.current = null;
    };
  }, [attivo]);

  return pannelloRef;
}
