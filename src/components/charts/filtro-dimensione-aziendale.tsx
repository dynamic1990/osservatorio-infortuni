"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@/components/ui/icone";
import { SelettoreAnno } from "./selettore-anno";
import { NotaGrafico } from "./nota-grafico";

// Tipi del dataset precalcolato (informo-cluster-dimensionali.json)
interface VoceQuota {
  nome: string;
  count: number;
  quota: number;
}

interface ClusterAnno {
  anno: number;
  casi: number;
  viste: {
    incidenti: VoceQuota[];
    settori: VoceQuota[];
    territori: VoceQuota[];
    fattoriTipo: VoceQuota[];
    problemiSicurezza: VoceQuota[];
  };
}

interface ClusterDim {
  id: string;
  nome: string;
  casi: number;
  perAnno: ClusterAnno[];
}

interface ClusterDataset {
  meta?: { nota?: string; criteri?: Record<string, unknown> };
  cluster: ClusterDim[];
}

// Dataset per sezione Ateco: { sezione: "F", casi: N, cluster: ClusterDim[] }
interface ClusterAtecoSezione {
  sezione: string;
  casi: number;
  cluster: ClusterDim[];
}

interface ClusterAtecoDataset {
  meta?: { nota?: string; criteri?: Record<string, unknown> };
  sezioni: ClusterAtecoSezione[];
}

// Viste mostrate: solo dinamiche e settori
type Vista = "incidenti" | "settori";
const VISTE: { id: Vista; label: string }[] = [
  { id: "incidenti", label: "Dinamiche" },
  { id: "settori", label: "Settori" },
];

// Ordine delle card: micro, piccole, medie, grandi, non dichiarata
const ORDINE = ["micro", "piccola", "media", "grande", "nd"];

const GAP_CARD = 12;

const stilePulsanteNav = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  font: "inherit",
  fontSize: "0.875rem",
  fontWeight: 600,
  padding: "6px 14px",
  borderRadius: "6px",
  border: "1px solid var(--color-divider)",
  background: "var(--color-raised)",
  color: "var(--color-text)",
  cursor: "pointer",
} as const;

// Delta % tra due conteggi, con segno e colore (migliora = verde, peggiora = accent)
function Delta({ prev, curr }: { prev?: number; curr?: number }) {
  if (prev === undefined || curr === undefined || prev === 0) {
    return <span style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)" }}>n.d.</span>;
  }
  const pct = ((curr - prev) / prev) * 100;
  const segno = pct > 0 ? "+" : "";
  const colore = pct > 0 ? "var(--color-accent)" : "var(--color-success)";
  return (
    <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: colore, flexShrink: 0 }}>
      {segno}{pct.toFixed(1).replace(".", ",")}%
    </span>
  );
}

type PerimetroDim = { mortali: boolean; gravi: boolean };

interface Props {
  perimetro?: PerimetroDim;
  settore?: string; // codice sezione Ateco ("" = nazionale)
}

// Dataset per perimetro: mortali e gravi hanno un file cluster dedicato.
// Con entrambi attivi carichiamo i due e sommiamo i conteggi per cluster-anno-vista.
const FILE_DATASET = {
  mortali: "/data/informo-cluster-dimensionali.json",
  gravi: "/data/informo-cluster-dimensionali-gravi.json",
} as const;

// Dataset per sezione Ateco (questo componente ne carica i file solo quando
// un settore è selezionato: ~1.2MB ciascuno, non vogliamo scaricarli sempre).
const FILE_DATASET_ATECO = {
  mortali: "/data/informo-cluster-ateco.json",
  gravi: "/data/informo-cluster-ateco-gravi.json",
} as const;

export function FiltroDimensioneAziendale({ perimetro = { mortali: true, gravi: false }, settore = "" }: Props) {
  const [dati, setDati] = useState<ClusterDataset | null>(null);
  const [anno, setAnno] = useState(2024);
  const [vista, setVista] = useState<Vista>("incidenti");
  const [indice, setIndice] = useState(0);
  const refCarosello = useRef<HTMLDivElement | null>(null);

  // Ricarica al cambio del perimetro o del settore, mantenendo la selezione
  // anno/vista. Con settore valorizzato usa i cluster per sezione; con settore
  // vuoto usa i cluster nazionali.
  useEffect(() => {
    const urls: string[] = [];
    const base = settore ? FILE_DATASET_ATECO : FILE_DATASET;
    if (perimetro.mortali) urls.push(base.mortali);
    if (perimetro.gravi) urls.push(base.gravi);
    if (urls.length === 0) {
      Promise.resolve().then(() => setDati(null));
      return;
    }
    Promise.all(urls.map((u) => fetch(u).then((r) => r.json())))
      .then((ds) => {
        // Da un dataset per sezione estraiamo i cluster della sezione scelta.
        const estrai = (raw: ClusterAtecoDataset | ClusterDataset): ClusterDataset => {
          if (!settore || !("sezioni" in raw)) return raw as ClusterDataset;
          const sez = (raw as ClusterAtecoDataset).sezioni.find((s) => s.sezione === settore);
          return { meta: raw.meta, cluster: sez ? sez.cluster : [] } as ClusterDataset;
        };
        const lista: ClusterDataset[] = ds.map(estrai);
        if (lista.length === 1) {
          setDati(lista[0]);
          return;
        }
        // Somma dei due archivi: stesso cluster/anno/vista, conteggi additivi.
        const [a, b] = lista as [ClusterDataset, ClusterDataset];
        const somma = (va: VoceQuota[], vb: VoceQuota[]): VoceQuota[] => {
          const m = new Map<string, number>();
          for (const v of [...va, ...vb]) m.set(v.nome, (m.get(v.nome) ?? 0) + v.count);
          const tot = Array.from(m.values()).reduce((x, y) => x + y, 0);
          return Array.from(m.entries())
            .map(([nome, count]) => ({ nome, count, quota: tot ? Math.round((count / tot) * 1000) / 10 : 0 }))
            .sort((x, y) => y.count - x.count);
        };
        const cluster: ClusterDim[] = a.cluster.map((cA) => {
          const cB = b.cluster.find((c) => c.id === cA.id);
          if (!cB) return cA;
          const perAnno = cA.perAnno.map((pA) => {
            const pB = cB.perAnno.find((p) => p.anno === pA.anno);
            if (!pB) return pA;
            return {
              anno: pA.anno,
              casi: pA.casi + pB.casi,
              viste: {
                incidenti: somma(pA.viste.incidenti, pB.viste.incidenti),
                settori: somma(pA.viste.settori, pB.viste.settori),
                territori: somma(pA.viste.territori, pB.viste.territori),
                fattoriTipo: somma(pA.viste.fattoriTipo, pB.viste.fattoriTipo),
                problemiSicurezza: somma(pA.viste.problemiSicurezza, pB.viste.problemiSicurezza),
              },
            };
          });
          return { ...cA, casi: cA.casi + cB.casi, perAnno };
        });
        setDati({ meta: undefined, cluster } as ClusterDataset);
      })
      .catch(() => setDati(null));
  }, [perimetro.mortali, perimetro.gravi, settore]);

  const clusterOrdinati = useMemo(() => {
    const mappa = new Map((dati?.cluster ?? []).map((c) => [c.id, c]));
    return ORDINE.map((id) => mappa.get(id)).filter((c): c is ClusterDim => Boolean(c));
  }, [dati]);

  // Anni disponibili dal dataset (non hardcoded: il periodo può cambiare).
  const anniDisponibili = useMemo(
    () =>
      [...new Set((dati?.cluster ?? []).flatMap((c) => c.perAnno.map((p) => p.anno)))].sort(
        (a, b) => a - b
      ),
    [dati]
  );

  const passo = () => {
    const el = refCarosello.current;
    const prima = el?.firstElementChild as HTMLElement | null;
    return prima ? prima.offsetWidth + GAP_CARD : 1;
  };

  // Tiene traccia della card visibile durante lo scroll
  useEffect(() => {
    const el = refCarosello.current;
    if (!el || clusterOrdinati.length === 0) return;
    const onScroll = () => setIndice(Math.round(el.scrollLeft / passo()));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [dati, clusterOrdinati.length]);

  const vaiA = (i: number) => {
    const el = refCarosello.current;
    if (!el) return;
    el.scrollTo({ left: i * passo(), behavior: "smooth" });
    setIndice(i);
  };

  if (!dati) {
    return (
      <p className="source-note" aria-live="polite">
        Caricamento analisi per dimensione aziendale&hellip;
      </p>
    );
  }

  const clusterNondich = dati.cluster.find((c) => c.id === "nd");
  const clusterTutte = dati.cluster.find((c) => c.id === "tutte");
  const totaleCard = clusterOrdinati.length;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)", minWidth: 0, width: "100%", maxWidth: "100%" }}>
      {/* Filtri: anno a pulsanti + vista */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" }}>
        <div style={{ display: "grid", gap: 4, fontSize: "0.875rem", color: "var(--color-text-soft)" }}>
          <span>Anno</span>
          <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap" }}>
            <SelettoreAnno
              anni={anniDisponibili.map(String)}
              valore={String(anno)}
              onChange={(a) => setAnno(Number(a))}
              label="Anno"
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 4, fontSize: "0.875rem", color: "var(--color-text-soft)" }}>
          <span>Analisi</span>
          <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap" }}>
            {VISTE.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVista(v.id)}
                className={`btn-pill ${vista === v.id ? "active" : ""}`}
                aria-pressed={vista === v.id}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nota di copertura: stava sempre aperta sotto i filtri, 350 caratteri
          fra archivio, sezione ATECO, classi dimensionali e casi nel periodo.
          Chi sceglie un filtro ha gia' capito cosa filtra; la definizione delle
          classi serve quando si leggono le card. */}
      <NotaGrafico titolo="Copertura dei dati e classi dimensionali">
        {perimetro.gravi && perimetro.mortali
          ? "Archivio: mortali + gravi (somma dei due archivi). "
          : perimetro.gravi
            ? "Archivio: infortuni gravi. "
            : "Archivio: infortuni mortali. "}
        {settore
          ? `Filtro attività economica: sezione ${settore}. `
          : "Filtro attività economica: tutte le attività. "}
        Classi dimensionali (raccomandazione UE 2003/361): micro 0-9, piccole 10-49, medie 50-249,
        grandi 250+ addetti. Le quote sono sul totale del cluster e dell&apos;anno. Delta = variazione
        % dei casi rispetto all&apos;anno precedente. Casi nel periodo:{" "}
        {clusterTutte?.casi.toLocaleString("it-IT", { useGrouping: "always" }) ?? "n.d."} (di cui {clusterNondich?.casi ?? 0} con
        dimensione non dichiarata).
      </NotaGrafico>

      {/* Dimensioni: pulsanti che portano alla card corrispondente */}
      <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", marginRight: 4 }}>Dimensione</span>
        {clusterOrdinati.map((cluster, i) => (
          <button
            key={cluster.id}
            type="button"
            onClick={() => vaiA(i)}
            className="btn-pill"
          >
            {cluster.nome.split(" (")[0]}
          </button>
        ))}
      </div>

      {/* Carosello: card a larghezza piena su mobile, scroll a scatto */}
      <div style={{ minWidth: 0, width: "100%", maxWidth: "100%" }}>
        <div
          ref={refCarosello}
          className="carosello-cluster"
          style={{
            display: "flex",
            gap: GAP_CARD,
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            padding: "var(--space-1) 2px var(--space-2)",
            scrollbarWidth: "thin",
            overscrollBehaviorX: "contain",
          }}
        >
          {clusterOrdinati.map((cluster) => {
            const annoCorrente = cluster.perAnno.find((p) => p.anno === anno);
            const annoPrecedente = cluster.perAnno.find((p) => p.anno === anno - 1);
            const casi = annoCorrente?.casi ?? 0;
            const casiPrev = annoPrecedente?.casi ?? undefined;
            const voci = annoCorrente?.viste[vista] ?? [];
            const vociPrev = annoPrecedente?.viste[vista] ?? [];
            return (
              <div
                key={cluster.id}
                style={{
                  border: "1px solid var(--color-divider)",
                  borderRadius: "6px",
                  padding: "var(--space-3)",
                  background: "var(--color-raised)",
                  scrollSnapAlign: "start",
                  flex: "0 0 calc(100% - 12px)",
                  maxWidth: 420,
                  minWidth: 0,
                  boxSizing: "border-box",
                  display: "grid",
                  gap: "var(--space-2)",
                  alignContent: "start",
                }}
              >
                <div>
                  <strong style={{ fontSize: "0.9375rem", display: "block" }}>{cluster.nome}</strong>
                  <div style={{ marginTop: 6, display: "flex", gap: 8, alignItems: "baseline" }}>
                    <span style={{ fontSize: "1.35rem", lineHeight: 1, fontWeight: 600, color: "var(--color-accent)" }}>
                      {casi.toLocaleString("it-IT", { useGrouping: "always" })}
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-soft)" }}>casi nel {anno}</span>
                    <Delta prev={casiPrev} curr={casi} />
                  </div>
                </div>
                {voci.length === 0 ? (
                  <p className="source-note" style={{ margin: 0 }}>Nessun dato per questo anno.</p>
                ) : (
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 7 }}>
                    {voci.map((v) => {
                      const prev = vociPrev.find((p) => p.nome === v.nome)?.count;
                      return (
                        <li key={v.nome} style={{ display: "grid", gap: 3 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", fontSize: "0.875rem" }}>
                            <span style={{ color: "var(--color-text-soft)" }}>{v.nome}</span>
                            <span style={{ display: "flex", gap: 6, alignItems: "baseline", flexShrink: 0 }}>
                              <strong>{v.quota.toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })}%</strong>
                              <Delta prev={prev} curr={v.count} />
                            </span>
                          </div>
                          <div style={{ height: 4, borderRadius: 999, background: "var(--color-divider)", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${Math.min(v.quota, 100)}%`, background: "var(--color-accent)" }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Comandi alla base: precedente / indicatore / prossima */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
          <button
            type="button"
            onClick={() => vaiA(Math.max(0, indice - 1))}
            disabled={indice <= 0}
            aria-label="Card precedente"
            style={{ ...stilePulsanteNav, opacity: indice <= 0 ? 0.4 : 1, cursor: indice <= 0 ? "default" : "pointer" }}
          >
            <IconChevronLeft strokeWidth={1.6} size={16} /> Precedente
          </button>
          <button
            type="button"
            onClick={() => vaiA(Math.min(totaleCard - 1, indice + 1))}
            disabled={indice >= totaleCard - 1}
            aria-label="Card successiva"
            style={{ ...stilePulsanteNav, opacity: indice >= totaleCard - 1 ? 0.4 : 1, cursor: indice >= totaleCard - 1 ? "default" : "pointer" }}
          >
            Successiva <IconChevronRight strokeWidth={1.6} size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}