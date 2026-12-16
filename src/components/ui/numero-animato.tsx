"use client";

import NumberFlow from "@number-flow/react";
import { useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { exactNumber } from "@/lib/format";

/* Un numero che cambia per effetto di un'azione dell'utente (filtro
   modalità, periodo) può scorrere da un valore all'altro invece di
   sostituirsi di colpo. Il primo render resta testo semplice: il server e il
   client devono produrre lo stesso HTML, altrimenti torna l'errore di
   idratazione #418. L'animazione parte solo dopo il mount e solo per chi non
   ha chiesto di ridurre il movimento. */

function nonIscritto() {
  return () => {};
}

function sulClient() {
  return true;
}

function sulServer() {
  return false;
}

function movimentoRidotto() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function nessunMovimentoRidotto() {
  return false;
}

export function NumeroAnimato({
  valore,
  className,
  style,
}: {
  valore: number | string | null | undefined;
  className?: string;
  style?: CSSProperties;
}) {
  const montato = useSyncExternalStore(nonIscritto, sulClient, sulServer);
  const ridotto = useSyncExternalStore(nonIscritto, movimentoRidotto, nessunMovimentoRidotto);
  const numero = Number(valore);

  if (!montato || ridotto || !Number.isFinite(numero)) {
    return (
      <span className={className} style={style}>
        {exactNumber(valore)}
      </span>
    );
  }

  return (
    <NumberFlow
      value={numero}
      locales="it-IT"
      format={{ useGrouping: true }}
      className={className}
      style={style}
    />
  );
}
