"use client";

import { useMemo, useState } from "react";
import { SelettoreAnno } from "./selettore-anno";
import { NotaGrafico } from "./nota-grafico";
import {
  ANNI_INFORMO,
  ANNO_DEFAULT,
  annoPrecedente,
  vociAnno,
  sommaVociPerNome,
  totalePeriodo,
  type AnnoVoci,
} from "@/lib/informo-casi";

interface Props {
  titolo: string;
  sottotitolo?: string;
  serie: AnnoVoci[]; // una voce per ogni anno
  limite?: number; // top N voci da mostrare
  unita?: string; // etichetta del conteggio (es. "casi")
  colore?: string; // colore della barra (token)
  mostraSolo?: (nome: string) => boolean; // filtro voci
  anni?: readonly number[]; // anni da mostrare nel filtro
  multiAnno?: boolean; // selezione multipla: somma per periodo (Regola 1: etichetta perimetro)
  casiAnno?: { anno: number; casi: number }[]; // casi reali per anno (per etichetta corretta del periodo)
}

// Riga unificata: i campi delta/quota/nuovo sono opzionali perché la vista
// singolo anno e la vista aggregata hanno forme diverse (si escludono a vicenda).
interface Riga {
  nome: string;
  count: number;
  delta?: number | null;
  deltaPerc?: number | null;
  quota?: number;
  nuovo?: boolean;
}

// Lista "barre + delta" per una dimensione di conteggio, per singolo anno con
// delta vs anno precedente (RULES.md regola 1 e 2). Con multiAnno l'utente può
// selezionare più anni e la lista mostra la somma di periodo, con quote sul
// totale del periodo e perimetro dichiarato (eccezione ammessa dalla Regola 1:
// totale di periodo solo con selezione esplicita ed etichetta chiara).
// Selezione di un solo anno = vista classica con delta (nessuna regressione).
export function InformoVociLista({
  titolo,
  sottotitolo,
  serie,
  limite = 10,
  unita = "casi",
  colore = "var(--color-accent)",
  mostraSolo,
  anni = ANNI_INFORMO,
  multiAnno = false,
  casiAnno,
}: Props) {
  const [anno, setAnno] = useState<number>(ANNO_DEFAULT);
  const [selezionati, setSelezionati] = useState<readonly number[]>([ANNO_DEFAULT]);

  // Riferimento stabile per useMemo: in vista singola è [anno], in multi è la selezione.
  const attivi = useMemo(
    () => (multiAnno ? selezionati : ([anno] as const)),
    [multiAnno, selezionati, anno]
  );
  const aggregato = attivi.length > 1;

  const dati = useMemo(() => {
    if (!aggregato) {
      const a = attivi[0];
      const correnti = vociAnno(serie, a);
      const prevAnno = annoPrecedente(a);
      const prev = prevAnno !== undefined ? vociAnno(serie, prevAnno) : [];
      const prevMap = new Map(prev.map((v) => [v.nome, v.count]));
      let righe: Riga[] = correnti.map((v) => {
        const pc = prevMap.get(v.nome);
        const delta = pc !== undefined ? v.count - pc : null;
        const deltaPerc =
          delta !== null && pc !== undefined && pc > 0 ? (delta / pc) * 100 : null;
        return { ...v, delta, deltaPerc, nuovo: pc === undefined };
      });
      if (mostraSolo) {
        righe = righe.filter((r) => mostraSolo(r.nome));
      }
      return righe.sort((a, b) => b.count - a.count).slice(0, limite);
    }
    const tot = totalePeriodo(serie, attivi);
    let righe: Riga[] = sommaVociPerNome(serie, attivi).map((v) => ({
      ...v,
      quota: tot > 0 ? (v.count / tot) * 100 : 0,
    }));
    if (mostraSolo) {
      righe = righe.filter((r) => mostraSolo(r.nome));
    }
    return righe.sort((a, b) => b.count - a.count).slice(0, limite);
  }, [serie, attivi, aggregato, limite, mostraSolo]);

  const max = useMemo(() => Math.max(...dati.map((d) => d.count), 1), [dati]);

  const totalePeriodoVisibile = useMemo(
    () => (aggregato ? totalePeriodo(serie, attivi) : null),
    [aggregato, serie, attivi]
  );

  const casiPeriodoVisibili = useMemo(() => {
    if (!aggregato || !casiAnno) return null;
    const mappa = new Map(casiAnno.map((c) => [c.anno, c.casi]));
    return attivi.reduce((acc, a) => acc + (mappa.get(a) ?? 0), 0);
  }, [aggregato, casiAnno, attivi]);

  const etichettaPeriodo = aggregato
    ? `${attivi[0]}-${attivi[attivi.length - 1]} · ${attivi.length} anni · ${totalePeriodoVisibile?.toLocaleString("it-IT", { useGrouping: "always" }) ?? "—"} ${unita}`
    : null;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <div>
          <div className="chart-title">{titolo}</div>
          {sottotitolo && (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)" }}>{sottotitolo}</div>
          )}
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap", alignItems: "center" }}>
          {multiAnno ? (
            <SelettoreAnno
              multiplo
              anni={anni.map(String)}
              valori={selezionati.map(String)}
              onChangeMulti={(nuovi) => setSelezionati(nuovi.map(Number))}
              label="Anni"
            />
          ) : (
            <SelettoreAnno
              anni={anni.map(String)}
              valore={String(anno)}
              onChange={(a) => setAnno(Number(a))}
              label="Anno"
            />
          )}
        </div>
      </div>

      {etichettaPeriodo && (
        <div
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--color-accent)",
            background: "var(--color-surface)",
            border: "1px solid var(--color-divider)",
            borderRadius: "6px",
            padding: "6px 10px",
            width: "fit-content",
          }}
        >
          Totale di periodo: {etichettaPeriodo}
          {casiPeriodoVisibili !== null && (
            <span style={{ fontWeight: 400, marginLeft: 8 }}>
              {casiPeriodoVisibili.toLocaleString("it-IT", { useGrouping: "always" })} casi analizzati
              {totalePeriodoVisibile !== null &&
                totalePeriodoVisibile > casiPeriodoVisibili && (
                  <> · {totalePeriodoVisibile.toLocaleString("it-IT", { useGrouping: "always" })} voci classificate</>
                )}
            </span>
          )}
        </div>
      )}

      <div style={{ display: "grid", gap: "var(--space-2)" }}>
        {dati.map((v, i) => {
          const larghezza = Math.max(2, (v.count / max) * 100);
          return (
            /* Riga in due colonne: a sinistra l'etichetta e la barra, a destra
               il conteggio e il delta. Prima il delta era in linea col nome e
               andava a capo a metà parola, e le barre erano tutte dello stesso
               colore, quindi la loro lunghezza era l'unica informazione: a
               quel punto il grafico non aggiungeva nulla alla lista.
               Ora la barra è grigia e il colore resta al delta, che è la cosa
               che cambia davvero da un anno all'altro. */
            <div key={v.nome} className="voci-riga">
              <div className="voci-principale">
                <div className="voci-etichetta" title={v.nome}>
                  <span className="voci-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="voci-nome">{v.nome}</span>
                </div>
                <div className="voci-barra" aria-hidden="true">
                  <div style={{ width: `${larghezza}%`, background: colore }} />
                </div>
              </div>
              <div className="voci-valori">
                <span className="voci-count">{v.count.toLocaleString("it-IT", { useGrouping: "always" })}</span>
                {aggregato ? (
                  <span className="voci-delta neutro">
                    {(v.quota ?? 0).toFixed(1).replace(".", ",")}%
                  </span>
                ) : (
                  <span
                    className={`voci-delta ${
                      v.nuovo === true
                        ? "neutro"
                        : v.delta === null || v.delta === undefined
                          ? "neutro"
                          : v.delta > 0
                            ? "su"
                            : v.delta < 0
                              ? "giu"
                              : "neutro"
                    }`}
                    /* Il delta assoluto sotto quello percentuale: da solo
                       "+9 (+900,0%)" su una base di 1 non dice niente. Chi
                       vuole il dettaglio lo trova qui, chi legge di fretta
                       legge la percentuale. */
                    title={
                      v.delta === null || v.delta === undefined
                        ? undefined
                        : `${v.delta > 0 ? "+" : ""}${v.delta} casi rispetto all'anno precedente`
                    }
                  >
                    {v.nuovo === true
                      ? "nuovo"
                      : v.delta === null || v.delta === undefined
                        ? "\u2014"
                        : `${v.delta > 0 ? "+" : ""}${(v.deltaPerc ?? 0).toFixed(0)}%`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {dati.length === 0 && (
          <div style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)" }}>
            Nessuna voce per gli anni selezionati.
          </div>
        )}
      </div>

      <NotaGrafico
        titolo={aggregato ? "Come si sommano più anni" : "Come leggere i delta di questa lista"}
      >
        {aggregato ? (
          <p>
            Somma dei conteggi sugli anni selezionati, con quota sul totale delle voci del periodo. Un caso
            può avere più voci classificate, quindi il numero di voci può superare quello dei casi. Unità:{" "}
            {unita}.
          </p>
        ) : (
          <p>
            Il delta è la variazione dell&apos;anno selezionato rispetto all&apos;anno precedente, in valore
            assoluto e in percentuale; &ldquo;nuovo&rdquo; segnala una voce assente dalla serie precedente.
            Unità: {unita}.
          </p>
        )}
      </NotaGrafico>
    </div>
  );
}