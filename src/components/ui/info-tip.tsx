"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * Nota breve a comparsa, agganciata a una parola.
 *
 * Perche' un bottone e non un `title`: il `title` del browser non compare al
 * tocco, non si legge da tastiera in modo affidabile e non e' annunciato dagli
 * screen reader. Qui il termine e' un controllo vero: si raggiunge con Tab, si
 * apre con Invio o con un tocco, si chiude con Escape o toccando fuori.
 *
 * Cosa NON deve finire qui: un'informazione che serve per capire il dato.
 * Una nota a comparsa e' una scorciatoia per chi legge di fretta, non un
 * nascondiglio. Se il testo spiega un limite o un metodo, resta in pagina,
 * eventualmente dentro un <details>.
 */
export function InfoTip({ termine, children }: { termine: string; children: ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!aperto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAperto(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setAperto(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [aperto]);

  return (
    <span className="info-tip" ref={wrapRef}>
      <button
        type="button"
        className="info-tip-bottone"
        aria-expanded={aperto}
        aria-controls={id}
        aria-label={aperto ? `Chiudi la nota su ${termine}` : `Che cosa significa ${termine}`}
        onClick={() => setAperto((v) => !v)}
        onBlur={(e) => {
          // Chiudendo col Tab verso l'esterno la nota sparisce: lasciarla
          // aperta mentre il focus e' altrove la renderebbe un fantasma.
          if (!wrapRef.current?.contains(e.relatedTarget as Node)) setAperto(false);
        }}
      >
        <span aria-hidden="true">i</span>
      </button>
      <span id={id} role="note" className="info-tip-nota" hidden={!aperto}>
        {children}
      </span>
    </span>
  );
}

/**
 * Blocco di testo lungo che si apre su richiesta.
 *
 * Usa <details> nativo: nessun JavaScript, funziona anche senza idratazione,
 * e il contenuto resta nell'HTML servito, quindi un motore di ricerca o un
 * motore di risposta lo legge comunque. Serve a togliere di mezzo i paragrafi
 * metodologici che spingono il dato sotto la piega, non a nasconderli.
 */
export function Approfondimento({
  titolo,
  children,
  apertoIniziale = false,
}: {
  titolo: string;
  children: ReactNode;
  apertoIniziale?: boolean;
}) {
  return (
    <details className="approfondimento" open={apertoIniziale || undefined}>
      <summary>
        <span className="approfondimento-freccia" aria-hidden="true">
          ▸
        </span>
        {titolo}
      </summary>
      <div className="approfondimento-corpo">{children}</div>
    </details>
  );
}
