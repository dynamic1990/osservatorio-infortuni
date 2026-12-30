"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { IconExternalLink, IconFilter } from "@/components/ui/icone";
import newsRaw from "@/data/generated/news-infortuni.json";
import { etichettaGiorno, formatData, formatDataCompleta } from "@/lib/format-date";

interface FonteExtra {
  titolo: string;
  data: string;
  fonte: string;
  link: string;
  score?: number;
}

interface Notizia {
  titolo: string;
  fonte: string;
  link: string;
  data: string;
  categoria: string;
  tipo?: string;
  sintesi?: string;
  provincia?: string | null;
  regione?: string | null;
  workAccidentScore: number;
  scoreReasons?: string[];
  fonti?: FonteExtra[];
}

interface NewsPayload {
  schemaVersion: number;
  datasetId: string;
  generatedAt: string;
  fonte: string;
  periodo: string;
  copertura?: {
    dal: string | null;
    al: string | null;
    giorni: number;
    finestraMassima: number;
    nota: string;
  };
  notizie: Notizia[];
}

// Istante del client, letto una sola volta per caricamento della pagina.
// Serve solo a scegliere fra "oggi" e "ieri": sul server non esiste, e un
// valore che cambia a ogni lettura farebbe ri-renderizzare React senza fine.
// useSyncExternalStore è il modo previsto da React per leggere uno stato che
// esiste solo nel browser senza rompere l'idratazione.
let istanteClient: string | null = null;

const leggiIstante = (): string => istanteClient ?? "";

function ascoltaIstante(notifica: () => void): () => void {
  if (istanteClient === null && typeof window !== "undefined") {
    istanteClient = new Date().toISOString();
    notifica();
  }
  return () => {};
}

const istanteSulServer = (): string => "";

/* Sintesi che non dicono niente in più rispetto al tag: il tag dice già
   "mortale" o "grave", e la riga ripeteva lo stesso fatto con altre parole su
   434 voci su 977. Si mostrano solo le sintesi che aggiungono la dinamica
   ("Caduto dall'alto, vittima deceduta"). La regola è una lista chiusa perché
   il testo viene dall'ETL e non ha un campo che distingua generico e dinamica. */
const SINTESI_GENERICHE = new Set([
  "Infortunio sul lavoro",
  "Infortunio con vittima deceduta",
  "Infortunio con conseguenze gravi",
]);

function numFontiPerEvento(n: Notizia): number {
  return (n.fonti?.length ?? 0) + 1;
}

function badgeFor(categoria: string): { label: string; bg: string; border: string; fg: string } {
  if (categoria === "mortale") {
    return { label: "mortale", bg: "var(--color-accent-soft)", border: "var(--color-accent)", fg: "var(--color-accent-strong)" };
  }
  if (categoria === "grave") {
    return { label: "grave", bg: "var(--color-warning-soft)", border: "var(--color-warning)", fg: "var(--color-warning)" };
  }
  return { label: "analisi", bg: "var(--color-surface-2)", border: "var(--color-divider)", fg: "var(--color-text-muted)" };
}

export function CronacaInfortuniClient() {
  const dati = useMemo(() => newsRaw as unknown as NewsPayload, []);
  const copertura = dati.copertura;

  // Tutte le voci (eventi imminenti + analisi), ordinate per data desc
  const eventi = useMemo(() => {
    return (dati.notizie || [])
      .sort((a, b) => {
        const ta = new Date(a.data).getTime() || 0;
        const tb = new Date(b.data).getTime() || 0;
        if (tb !== ta) return tb - ta;
        return (b.workAccidentScore ?? 0) - (a.workAccidentScore ?? 0);
      });
  }, [dati]);

  // Lista regioni presenti (per il filtro a tendina)
  const regioniLista = useMemo(() => {
    const set = new Set<string>();
    for (const n of eventi) {
      if (n.regione) set.add(n.regione);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "it"));
  }, [eventi]);

  // Filtri
  const [categoria, setCategoria] = useState<string>("tutte");
  const [regione, setRegione] = useState<string>("tutte");
  const [periodo, setPeriodo] = useState<string>("tutto");
  const [ricerca, setRicerca] = useState<string>("");
  const [limite, setLimite] = useState<number>(40);
  const [popupFonti, setPopupFonti] = useState<Notizia | null>(null);
  const [listaRef] = useAutoAnimate<HTMLDivElement>();

  // Le etichette "oggi"/"ieri" dipendono dall'orologio e non possono stare
  // nell'HTML statico: la pagina è ISR e resta la stessa fino a 24 ore, quindi
  // un "oggi" cotto alla build diventa falso il giorno dopo, e il client che
  // lo ricalcola produce un errore di idratazione React #418. Sul server e
  // durante l'idratazione la stringa è vuota, quindi si mostra la data
  // assoluta, identica sui due lati.
  const oggiISO = useSyncExternalStore(ascoltaIstante, leggiIstante, istanteSulServer);

  // Timestamp deterministico: la data di generazione del dataset (identica su
  // server e client, cambia solo a ogni rebuild ETL). Con i filtri temporali
  // relativi confrontiamo la data della notizia con questa, non con l'orologio
  // del browser: evita Date.now() impuro nel render e l'errore React #185.
  const adesso = useMemo(() => new Date(dati.generatedAt).getTime(), [dati]);

  // Esc chiude il popup delle fonti
  useEffect(() => {
    if (!popupFonti) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopupFonti(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popupFonti]);

  const filtroPeriodo = (dataStr: string): boolean => {
    const t = new Date(dataStr).getTime();
    if (!Number.isFinite(t)) return true;
    if (!Number.isFinite(adesso)) return true;
    if (periodo === "7") return adesso - t <= 7 * 86400_000;
    if (periodo === "30") return adesso - t <= 30 * 86400_000;
    if (periodo === "90") return adesso - t <= 90 * 86400_000;
    if (periodo === "180") return adesso - t <= 180 * 86400_000;
    return true;
  };

  // Filtro per parole chiave (titolo, fonte, luogo, sintesi)
  const matchRicerca = (n: Notizia): boolean => {
    const q = ricerca.trim().toLowerCase();
    if (!q) return true;
    const testo = [
      n.titolo,
      n.fonte,
      n.provincia || "",
      n.regione || "",
      n.sintesi || "",
      ...(n.fonti || []).map((f) => f.titolo),
    ].join(" ").toLowerCase();
    // supporta più parole: tutte devono comparire (AND)
    return q.split(/\s+/).every((term) => testo.includes(term));
  };

  const filtrate = useMemo(() => {
    return eventi.filter((n) => {
      if (categoria !== "tutte" && n.categoria !== categoria) return false;
      if (regione !== "tutte" && n.regione !== regione) return false;
      if (!filtroPeriodo(n.data)) return false;
      if (!matchRicerca(n)) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventi, categoria, regione, periodo, ricerca]);

  const visibili = filtrate.slice(0, limite);

  // La copertura geografica va dichiarata: il luogo viene letto dal titolo
  // con un dizionario di comuni, non da un campo della fonte, quindi non è
  // completo. Un filtro per regione che tace su questo fa credere di vedere
  // tutta la cronaca di una regione.
  const conLuogo = eventi.filter((n) => n.regione).length;

  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      {/* Timeline con filtri */}
      <section className="doc-section" aria-label="Timeline della cronaca" id="cronaca-giorno">
        <div className="doc-section-head" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--space-3)", flexWrap: "wrap" }}>
          <h2>La cronaca giorno per giorno</h2>
          <span className="page-kpi-note">
            {filtrate.length} voci{regione !== "tutte" ? ` in ${regione}` : ""} · luogo noto per{" "}
            {conLuogo} su {eventi.length}
          </span>
        </div>

        {/* Filtri */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            marginBottom: "var(--space-4)",
            alignItems: "center",
          }}
        >
          <IconFilter strokeWidth={1.6} size={15} style={{ color: "var(--color-text-muted)" }} />
          <select
            aria-label="Filtra per categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="filter-select"
          >
            <option value="tutte">Tutte le categorie</option>
            <option value="mortale">Mortali</option>
            <option value="grave">Gravi</option>
            <option value="analisi">Analisi e approfondimenti</option>
          </select>
          <select
            aria-label="Filtra per regione"
            value={regione}
            onChange={(e) => setRegione(e.target.value)}
            className="filter-select"
          >
            <option value="tutte">Tutte le regioni</option>
            {regioniLista.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            aria-label="Filtra per periodo"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="filter-select"
          >
            <option value="tutto">
              Tutto l&apos;archivio ({copertura ? `${copertura.giorni} giorni` : "max 365 giorni"})
            </option>
            <option value="7">Ultimi 7 giorni</option>
            <option value="30">Ultimo mese</option>
            <option value="90">Ultimi 3 mesi</option>
            <option value="180">Ultimi 6 mesi</option>
          </select>
          <input
            type="search"
            aria-label="Cerca nelle notizie"
            placeholder="Cerca per parola chiave…"
            value={ricerca}
            onChange={(e) => {
              setRicerca(e.target.value);
              setLimite(40);
            }}
            className="filter-input"
            style={{ minWidth: 200, flex: "1 1 200px" }}
          />
        </div>

        {/* Timeline: le voci entrano ed escono invece di saltare quando cambia
            un filtro o si caricano le successive. AutoAnimate rispetta da sé
            prefers-reduced-motion. */}
        <div ref={listaRef} style={{ display: "grid", gap: "var(--space-2)" }}>
          {visibili.map((n, i) => {
            const badge = badgeFor(n.categoria);
            const numFonti = (n.fonti?.length ?? 0) + 1;
            return (
              <div className="cronaca-voce" key={`${n.link}-${i}`}>
                <div style={{ textAlign: "center", minWidth: 52 }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>
                    {etichettaGiorno(n.data, oggiISO, oggiISO !== "")}
                  </div>
                  <div
                    style={{
                      fontSize: "1.1rem",
                      fontWeight: 600,
                      color: n.categoria === "mortale" ? "var(--color-accent)" : "var(--color-text)",
                    }}
                  >
                    {formatData(n.data).split(" ")[0]}
                  </div>
                </div>
                <div>
                  <div className="cronaca-riga-titolo">
                    <a className="cronaca-titolo" href={n.link} target="_blank" rel="noreferrer">
                      {n.titolo}
                    </a>
                    <span
                      className="cronaca-tag"
                      style={{
                        background: badge.bg,
                        border: `1px solid ${badge.border}`,
                        color: badge.fg,
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  {n.sintesi && !SINTESI_GENERICHE.has(n.sintesi) && (
                    <span style={{ display: "block", fontSize: "0.875rem", color: "var(--color-text-soft)", fontStyle: "italic", marginTop: 4 }}>
                      {n.sintesi}
                    </span>
                  )}
                  <span style={{ display: "block", fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 2 }}>
                    {n.provincia ? <strong style={{ color: "var(--color-text-soft)" }}>{n.provincia}</strong> : null}
                    {n.provincia && n.regione ? " · " : ""}
                    {n.regione || ""}
                    <span style={{ color: "var(--color-text-muted)" }}> · {n.fonte} · {formatDataCompleta(n.data)}</span>
                  </span>
                  {numFonti > 1 && (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontSize: "0.8125rem",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                            color: "var(--color-text-soft)",
                            background: "var(--color-surface-2)",
                            border: "1px solid var(--color-divider)",
                            borderRadius: "var(--radius-md)",
                            padding: "2px 8px",
                          }}
                        >
                          {numFonti} testate raccontano questo evento
                        </span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setPopupFonti(n);
                          }}
                          aria-haspopup="dialog"
                          style={{
                            padding: "2px 10px",
                            borderRadius: "var(--radius-md)",
                            border: "1px solid var(--color-divider)",
                            background: "transparent",
                            color: "inherit",
                            fontSize: "0.8125rem",
                            cursor: "pointer",
                          }}
                        >
                          Vedi le {numFonti} testate →
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {visibili.length === 0 && (
            <div style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)" }}>
              Nessun evento corrisponde ai filtri selezionati.
            </div>
          )}
        </div>

        {filtrate.length > limite && (
          <div style={{ textAlign: "center", marginTop: "var(--space-4)" }}>
            <button
              onClick={() => setLimite((l) => l + 40)}
              className="btn-pill"
              style={{ cursor: "pointer" }}
            >
              Mostra altri ({Math.min(40, filtrate.length - limite)})
            </button>
          </div>
        )}
      </section>

      {/* 4. Distinzione cronaca vs dati ufficiali.
             Questa sezione ripeteva quasi parola per parola l'avvertenza gia'
             presente sopra la timeline. Due versioni dello stesso limite, in
             due punti della pagina, non rendono il limite piu' chiaro: lo
             fanno sembrare un'incertezza. Resta una riga con il rimando, che
             e' l'unica cosa che qui non c'e' altrove. */}
      <p className="cronaca-limite" id="cronaca-dati-ufficiali">
        Le voci sono raggruppate per evento: pi&ugrave; testate sullo stesso infortunio contano una
        volta sola. Per le statistiche certificate, con serie storiche e incidenze, vai a{" "}
        <a href="/analisi-delle-cause">Casi mortali e statistiche INAIL</a>.
      </p>

      {/* Popup fonti: tutte le testate sullo stesso evento */}
      {popupFonti && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fonti su ${popupFonti.titolo}`}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-6)",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPopupFonti(null);
          }}
        >
          <div
            role="document"
            style={{
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-divider)",
              borderRadius: "var(--radius-md)",
              maxWidth: 560,
              maxHeight: "80vh",
              overflowY: "auto",
              width: "100%",
              padding: "var(--space-5)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-3)" }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, margin: 0 }}>{popupFonti.titolo}</h3>
                <span style={{ display: "block", fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 4 }}>
                  {numFontiPerEvento(popupFonti)} testate raccontano questo evento · {formatDataCompleta(popupFonti.data)}
                </span>
              </div>
              <button
                onClick={() => setPopupFonti(null)}
                aria-label="Chiudi popup"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--color-text-muted)",
                  fontSize: "1.2rem",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "var(--space-1) var(--space-2)",
                }}
              >
                ×
              </button>
            </div>

            <ul style={{ display: "grid", gap: "var(--space-2)", margin: "var(--space-4) 0 0", padding: 0, listStyle: "none" }}>
              <li>
                <a
                  href={popupFonti.link}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    padding: "var(--space-2) var(--space-3)",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-surface-2)",
                    textDecoration: "none",
                    color: "var(--color-text)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--color-raised)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "var(--color-surface-2)";
                  }}
                >
                  <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-soft)", whiteSpace: "nowrap" }}>
                    {popupFonti.fonte}
                  </span>
                  <span style={{ flex: 1, fontSize: "0.875rem", lineHeight: 1.3 }}>{popupFonti.titolo}</span>
                  <IconExternalLink strokeWidth={1.6} size={14} style={{ color: "var(--color-text-muted)", flexShrink: 0 }} />
                </a>
              </li>
              {(popupFonti.fonti || []).map((f, j) => (
                <li key={`${f.link}-${j}`}>
                  <a
                    href={f.link}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      padding: "var(--space-2) var(--space-3)",
                      borderRadius: "var(--radius-md)",
                      background: "var(--color-surface-2)",
                      textDecoration: "none",
                      color: "var(--color-text)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--color-raised)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--color-surface-2)";
                    }}
                  >
                    <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-soft)", whiteSpace: "nowrap" }}>
                      {f.fonte}
                    </span>
                    <span style={{ flex: 1, fontSize: "0.875rem", lineHeight: 1.3 }}>{f.titolo}</span>
                    <IconExternalLink strokeWidth={1.6} size={14} style={{ color: "var(--color-text-muted)", flexShrink: 0 }} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}