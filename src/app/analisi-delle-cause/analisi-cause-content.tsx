"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { InformoVociLista } from "@/components/charts/informo-voci-lista";
import { InformoEsploratore } from "@/components/charts/informo-esploratore";
import { FiltroDimensioneAziendale } from "@/components/charts/filtro-dimensione-aziendale";
import { FiltroSettoreAteco, type AtecoDataset } from "@/components/charts/filtro-settore-ateco";
import { InformoPerimetro } from "@/components/charts/informo-perimetro";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import { InfoModalButton } from "@/components/ui/info-modal";
import { PageHero } from "@/components/ui/page-hero";
import { PageIndex } from "@/components/ui/page-index";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import { mille } from "@/components/home/format-home";
import {
  getInformoAnalisi,
  getInformoGraviAnalisi,
  INFORM_COLORS,
  PERIMETRI_INFORMO,
  perimetroDaQuery,
  type PerimetroInformo,
  type PerimetroQuery,
  type AnnoVoci,
  type InformoAnalisi,
} from "@/lib/informo-casi";

// Dataset Ateco (per sezione attività economica): un sottoinsieme dei casi
// con le viste principali ricalcolate (serie, incidenti, settori, territorio,
// profilo, fattori). Il filtro per sezione agisce a monte dei toggle
// mortali/gravi: quando una sezione è selezionata, tutte le viste a valle
// mostrano i casi di quella sezione.
const FILE_ATECO = {
  mortali: "/data/informo-ateco-analisi.json",
  gravi: "/data/informo-ateco-analisi-gravi.json",
} as const;

// Trasforma la vista di un dataset Ateco nel formato AnnoVoci[].
function vistaAteco(
  dati: AtecoDataset | null,
  sezione: string,
  campo: "incidenti" | "settori" | "territori" | "fattoriTipo" | "problemiSicurezza"
): AnnoVoci[] {
  if (!dati) return [];
  const sez = dati.sezioni.find((s) => s.sezione === sezione);
  if (!sez) return [];
  return sez.perAnno.map((p) => ({
    anno: p.anno,
    voci: p.viste[campo].map((v) => ({ nome: v.nome, count: v.count })),
  }));
}

// Serie per anno dal dataset Ateco (casi per anno della sezione).
function serieAteco(
  dati: AtecoDataset | null,
  sezione: string
): { anno: number; casiAnalizzati: number; totaleFiltri?: number }[] {
  if (!dati) return [];
  const sez = dati.sezioni.find((s) => s.sezione === sezione);
  if (!sez) return [];
  return sez.perAnno.map((p) => ({ anno: p.anno, casiAnalizzati: p.casi }));
}

// Unisce due serie "anno -> voci" sommando i conteggi per nome (per la
// modalità "entrambi": mortali + gravi).
function unisciSerie(a: AnnoVoci[], b: AnnoVoci[]): AnnoVoci[] {
  const perAnno = new Map<number, Map<string, number>>();
  for (const s of [a, b]) {
    for (const anno of s) {
      const mappa = perAnno.get(anno.anno) ?? new Map<string, number>();
      for (const v of anno.voci) mappa.set(v.nome, (mappa.get(v.nome) ?? 0) + v.count);
      perAnno.set(anno.anno, mappa);
    }
  }
  return Array.from(perAnno.entries())
    .sort((x, y) => x[0] - y[0])
    .map(([anno, mappa]) => ({
      anno,
      voci: Array.from(mappa.entries())
        .map(([nome, count]) => ({ nome, count }))
        .sort((x, y) => y.count - x.count),
    }));
}

// Somma due serie profili (record "chiave -> AnnoVoci[]").
function unisciProfili(
  a: Record<string, AnnoVoci[]>,
  b: Record<string, AnnoVoci[]>
): Record<string, AnnoVoci[]> {
  const chiavi = new Set([...Object.keys(a), ...Object.keys(b)]);
  const out: Record<string, AnnoVoci[]> = {};
  for (const k of chiavi) {
    out[k] = unisciSerie(a[k] ?? [], b[k] ?? []);
  }
  return out;
}

// Somma due serie per la voce di conteggio (es. fattori).
function unisciSerieInformo(
  a: InformoAnalisi,
  b: InformoAnalisi
): Pick<
  InformoAnalisi,
  "serie" | "incidenti" | "settori" | "territori" | "popolazioni" | "mansioni" | "profili" | "fattori"
> {
  const serie = [...a.serie, ...b.serie].reduce<Map<number, { casiAnalizzati: number; totaleFiltri?: number }>>(
    (acc, s) => {
      const cur = acc.get(s.anno) ?? { casiAnalizzati: 0 };
      cur.casiAnalizzati += s.casiAnalizzati;
      if (s.totaleFiltri !== undefined) {
        cur.totaleFiltri = (cur.totaleFiltri ?? 0) + (s.totaleFiltri ?? 0);
      }
      acc.set(s.anno, cur);
      return acc;
    },
    new Map()
  );
  const serieUnite = Array.from(serie.entries())
    .sort((x, y) => x[0] - y[0])
    .map(([anno, v]) => ({
      anno,
      casiAnalizzati: v.casiAnalizzati,
      totaleFiltri: v.totaleFiltri,
    }));
  return {
    serie: serieUnite,
    incidenti: unisciSerie(a.incidenti, b.incidenti),
    settori: unisciSerie(a.settori, b.settori),
    territori: unisciSerie(a.territori, b.territori),
    popolazioni: unisciSerie(a.popolazioni, b.popolazioni),
    mansioni: unisciSerie(a.mansioni, b.mansioni),
    profili: unisciProfili(a.profili, b.profili),
    fattori: {
      perTipo: unisciSerie(a.fattori.perTipo, b.fattori.perTipo),
      perRuolo: unisciSerie(a.fattori.perRuolo, b.fattori.perRuolo),
      perModulazione: unisciSerie(a.fattori.perModulazione, b.fattori.perModulazione),
      perProblemaSicurezza: unisciSerie(a.fattori.perProblemaSicurezza, b.fattori.perProblemaSicurezza),
      perStandard: unisciSerie(a.fattori.perStandard, b.fattori.perStandard),
      perValutazione: unisciSerie(a.fattori.perValutazione, b.fattori.perValutazione),
    },
  };
}

const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);

// Sezione con intestazione e contenuto, per uniformità con le altre pagine.
function Sezione({
  titolo,
  occhiello,
  id,
  children,
}: {
  titolo: string;
  occhiello?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section
      className="doc-section"
      id={id}
      style={{ display: "grid", gap: "var(--space-4)", minWidth: 0, maxWidth: "100%" }}
    >
      <div className="doc-section-head" style={{ marginBottom: 0 }}>
        {occhiello && <p className="eyebrow" style={{ marginBottom: 4 }}>{occhiello}</p>}
        <h2>{titolo}</h2>
      </div>
      {children}
    </section>
  );
}

const DESCRIZIONI: Record<PerimetroInformo, string> = {
  mortali:
    "Ogni caso mortale documentato nell'archivio Infor.MO di INAIL diventa qui un dato analizzabile: la dinamica dell'evento, il settore e il territorio, il profilo di chi è morto e dell'azienda. Non un elenco di numeri: una lettura dei pattern che si ripetono, per capire dove intervenire.",
  gravi:
    "Ogni caso grave documentato nell'archivio Infor.MO di INAIL diventa qui un dato analizzabile: la dinamica dell'evento, il settore e il territorio, il profilo di chi è rimasto ferito e dell'azienda. Un bacino più ampio dei mortali, che mostra i pattern ricorrenti prima che l'esito diventi fatale.",
  entrambi:
    "Mortali e gravi documentati nell'archivio Infor.MO di INAIL diventano qui dati analizzabili: la dinamica dell'evento, il settore e il territorio, il profilo dei lavoratori coinvolti e dell'azienda. Il confronto tra i due archivi mostra i pattern che si ripetono prima e dopo la soglia dell'esito fatale.",
};

const SOTTO_TITOLI = {
  incidenti: {
    mortali: "Classificazione INAIL della dinamica: casi per anno o somma di periodo",
    gravi: "Classificazione INAIL della dinamica nei casi gravi: casi per anno o somma di periodo",
    entrambi: "Classificazione INAIL della dinamica, mortali e gravi: casi per anno o somma di periodo",
  },
  settori: {
    mortali: "Classificazione INAIL per attività economica: casi per anno o somma di periodo",
    gravi: "Classificazione INAIL per attività economica nei casi gravi: casi per anno o somma di periodo",
    entrambi: "Classificazione INAIL per attività economica, mortali e gravi: casi per anno o somma di periodo",
  },
  territori: {
    mortali: "Localizzazione INAIL: Nord-Ovest, Nord-Est, Centro, Sud e Isole (per anno o somma di periodo)",
    gravi: "Localizzazione INAIL nei casi gravi: Nord-Ovest, Nord-Est, Centro, Sud e Isole (per anno o somma di periodo)",
    entrambi: "Localizzazione INAIL, mortali e gravi: Nord-Ovest, Nord-Est, Centro, Sud e Isole (per anno o somma di periodo)",
  },
  popolazioni: {
    mortali: "Segnalazioni demografiche INAIL (anziani, stranieri, irregolari, giovani...)",
    gravi: "Segnalazioni demografiche INAIL nei casi gravi (anziani, stranieri, irregolari, giovani...)",
    entrambi: "Segnalazioni demografiche INAIL, mortali e gravi (anziani, stranieri, irregolari, giovani...)",
  },
  mansioni: {
    mortali: "Le prime mansioni per numero di casi",
    gravi: "Le prime mansioni per numero di casi nei casi gravi",
    entrambi: "Le prime mansioni per numero di casi, mortali e gravi",
  },
} as const;

export function AnalisiCauseContent() {
  // Due toggle indipendenti: mortali e gravi, selezionabili insieme o da soli.
  const [perimetroQuery, setPerimetroQuery] = useState<PerimetroQuery>({ mortali: true, gravi: false });
  const perimetro = perimetroDaQuery(perimetroQuery);

  // Filtro per attività economica (settore): vuoto = tutte le attività.
  // Quando selezionato, le viste a valle mostrano solo i casi di quella
  // sezione Ateco (leggenda nel header). La lettura caso per caso non è
  // toccata: ha filtri propri.
  const [sezioneAteco, setSezioneAteco] = useState<string>("");
  const [datiAteco, setDatiAteco] = useState<{
    mortali: AtecoDataset | null;
    gravi: AtecoDataset | null;
  }>({ mortali: null, gravi: null });

  // Carica i dataset Ateco al mount (una sola volta, sono file statici).
  useEffect(() => {
    if (datiAteco.mortali || datiAteco.gravi) return;
    const load = async () => {
      const [m, g] = await Promise.all([
        fetch(FILE_ATECO.mortali).then((r) => r.json()),
        fetch(FILE_ATECO.gravi).then((r) => r.json()),
      ]);
      setDatiAteco({ mortali: m as AtecoDataset, gravi: g as AtecoDataset });
    };
    void load();
  }, [datiAteco.mortali, datiAteco.gravi]);

  // Dataset Ateco attivo secondo il perimetro (mortali/gravi/entrambi):
  // quando sono attivi entrambi, le viste si sommano sezione per sezione.
  const datasetAtecoAttivo = useMemo<AtecoDataset | null>(() => {
    const { mortali: m, gravi: g } = datiAteco;
    if (!m && !g) return null;
    if (perimetro === "mortali") return m;
    if (perimetro === "gravi") return g;
    if (!m || !g) return m ?? g;
    // entrambi: fondi le sezioni (stessa struttura, voci sommate).
    const sezioni = m.sezioni.map((sm) => {
      const sg = g.sezioni.find((s) => s.sezione === sm.sezione);
      if (!sg) return sm;
      const perAnno = sm.perAnno.map((pm) => {
        const pg = sg.perAnno.find((p) => p.anno === pm.anno);
        if (!pg) return pm;
        const somma = (vs: { nome: string; count: number; quota: number }[]) => {
          const mappa = new Map<string, number>();
          for (const v of vs) mappa.set(v.nome, (mappa.get(v.nome) ?? 0) + v.count);
          return Array.from(mappa.entries()).map(([nome, count]) => ({ nome, count, quota: 0 }));
        };
        const viste = {
          incidenti: somma([...pm.viste.incidenti, ...pg.viste.incidenti]),
          settori: somma([...pm.viste.settori, ...pg.viste.settori]),
          territori: somma([...pm.viste.territori, ...pg.viste.territori]),
          fattoriTipo: somma([...pm.viste.fattoriTipo, ...pg.viste.fattoriTipo]),
          problemiSicurezza: somma([...pm.viste.problemiSicurezza, ...pg.viste.problemiSicurezza]),
        };
        return { anno: pm.anno, casi: pm.casi + pg.casi, viste };
      });
      const casi = sm.casi + sg.casi;
      return { sezione: sm.sezione, casi, perAnno };
    });
    return { meta: m.meta, sezioni } as AtecoDataset;
  }, [datiAteco, perimetro]);

  // Dataset base (perimetro senza filtro settore): invariato.
  const analisi = useMemo<InformoAnalisi>(() => {
    const mortali = getInformoAnalisi();
    if (perimetro === "gravi") return getInformoGraviAnalisi();
    if (perimetro === "mortali") return mortali;
    return {
      ...mortali,
      ...unisciSerieInformo(mortali, getInformoGraviAnalisi()),
    } as InformoAnalisi;
  }, [perimetro]);

  // Dataset effettivo mostrato: se una sezione Ateco è selezionata e i dati
  // sono carichi, usa il sottoinsieme della sezione (filtro a monte).
  const analisiEffettiva = useMemo<InformoAnalisi>(() => {
    if (!sezioneAteco || !datasetAtecoAttivo) return analisi;
    const dati = datasetAtecoAttivo;
    const serie = serieAteco(dati, sezioneAteco);
    return {
      serie: serie.map((s) => ({ ...s, totaleFiltri: undefined })),
      incidenti: vistaAteco(dati, sezioneAteco, "incidenti"),
      settori: vistaAteco(dati, sezioneAteco, "settori"),
      territori: vistaAteco(dati, sezioneAteco, "territori"),
      popolazioni: [],
      mansioni: [],
      profili: {},
      fattori: {
        perTipo: vistaAteco(dati, sezioneAteco, "fattoriTipo"),
        perRuolo: [],
        perModulazione: [],
        perProblemaSicurezza: vistaAteco(dati, sezioneAteco, "problemiSicurezza"),
        perStandard: [],
        perValutazione: [],
      },
      totFattori: 0,
      casiConFattori: 0,
      casiPeriodo: sum(serie.map((s) => s.casiAnalizzati)),
    } as InformoAnalisi;
  }, [sezioneAteco, datasetAtecoAttivo, analisi]);

  // Casi reali per anno (dalla serie dell'archivio): servono all'etichetta
  // del totale di periodo, distinta dalle voci classificate.
  const casiAnno = analisiEffettiva.serie.map((s) => ({ anno: s.anno, casi: s.casiAnalizzati }));
  const casiTotaliPeriodo = casiAnno.reduce((acc, c) => acc + c.casi, 0);
  // Prime due modalità dell'ultimo anno, dalla serie che alimenta il grafico:
  // ordinarle qui evita di scrivere a mano una classifica che cambia.
  const ultimeModalita = analisiEffettiva.incidenti[analisiEffettiva.incidenti.length - 1]?.voci ?? [];
  const ordinate = [...ultimeModalita].sort((a, b) => b.count - a.count);
  // "Caduta di persona dall'alto" e "Caduta dall'alto di gravi" sono due voci
  // distinte nello stesso fenomeno: sommarle da' la misura vera della prima
  // causa, che altrimenti sembra due cose diverse e piu' piccole.
  const caduteAlto = ordinate
    .filter((v) => v.nome.toLowerCase().includes("caduta") && v.nome.toLowerCase().includes("alto"))
    .reduce((acc, v) => acc + v.count, 0);
  const primoAnno = casiAnno[0]?.anno ?? 2010;
  const ultimoAnno = casiAnno[casiAnno.length - 1]?.anno ?? 2024;

  const labelPerimetro =
    PERIMETRI_INFORMO.find((p) => p.id === perimetro)?.label ?? "Mortali e gravi";

  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)", display: "grid", gap: "var(--space-6)" }}>
      {/* Header */}
      <PageHero
        eyebrow="Analisi delle cause · Archivio Infor.MO · INAIL 2010-2024"
        titolo="Analisi delle cause degli infortuni"
        lede={DESCRIZIONI[perimetro]}
        meta={
          <>
            <span>Casi analizzati dalle ASL, non censimento INAIL</span>
            <span>Dinamica, settore, territorio, profilo</span>
          </>
        }
        azioni={<InfoModalButton />}
      />

      <RispostaBreve id="risposta-cause">
        <p>
          L&apos;archivio Infor.MO dell&apos;INAIL raccoglie i casi di infortunio sul lavoro analizzati in
          profondità dalle ASL: {mille(casiTotaliPeriodo)} casi fra il {primoAnno} e il {ultimoAnno}, di cui{" "}
          {mille(casiAnno.length > 0 ? casiAnno[casiAnno.length - 1].casi : 0)} nell&apos;ultimo anno. Nel{" "}
          {ultimoAnno} le cadute dall&apos;alto, nelle due varianti che l&apos;archivio distingue, sono{" "}
          {mille(caduteAlto)} casi su {mille(casiAnno[casiAnno.length - 1]?.casi ?? 0)}: quasi uno su due. Non è
          un censimento dei morti sul lavoro: è il sottoinsieme che le ASL hanno analizzato, e la copertura
          varia per anno.
        </p>
      </RispostaBreve>

      {/* I due filtri che governano tutta la pagina. Stanno subito sotto la
          testata, non dentro una card: sono controlli del documento. */}
      <section
        className="doc-section"
        aria-label="Filtri della pagina"
        id="filtri"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "var(--space-4)" }}
      >
        <div style={{ display: "grid", gap: 4 }}>
          <span className="page-kpi-label">Attività economica</span>
          <FiltroSettoreAteco value={sezioneAteco} onChange={setSezioneAteco} perimetro={perimetroQuery} />
        </div>
        <div style={{ display: "grid", gap: 4 }}>
          <span className="page-kpi-label">Perimetro dei casi</span>
          <InformoPerimetro value={perimetroQuery} onChange={setPerimetroQuery} />
        </div>
      </section>

      {/* La pagina e' lunga sette schermate: l'indice dichiara cosa c'e'
          dentro prima che il lettore lo scopra scorrendo. */}
      <PageIndex
        etichetta="In questa pagina"
        voci={[
          { id: "tipologie-incidente", label: "Modalità di accadimento" },
          { id: "settori-casi", label: "Settori e dimensione aziendale" },
          { id: "territorio-casi", label: "Territorio" },
          { id: "profilo-vittime", label: "Profilo dei lavoratori" },
          { id: "fattori-causali", label: "Fattori causali" },
          { id: "problemi-sicurezza", label: "Problemi di sicurezza" },
          { id: "cerca-dinamica", label: "Cerca nella dinamica" },
        ]}
      />

      {/* 3. Approfondimenti: cause, settori, territorio */}
      <Sezione occhiello="Le cause" titolo={`Perché si verificano: modalità di accadimento (${labelPerimetro.toLowerCase()})`} id="tipologie-incidente">
        <InformoVociLista
          titolo="Incidente (modalità di accadimento)"
          sottotitolo={SOTTO_TITOLI.incidenti[perimetro]}
          serie={analisiEffettiva.incidenti}
          limite={8}
          colore={INFORM_COLORS.corrente}
          multiAnno
          casiAnno={casiAnno}
        />
      </Sezione>

      <Sezione occhiello="I settori" titolo="In quali attività economiche" id="settori-casi">
        <InformoVociLista
          titolo="Settore di attività"
          sottotitolo={SOTTO_TITOLI.settori[perimetro]}
          serie={analisiEffettiva.settori}
          limite={8}
          colore={INFORM_COLORS.secondario}
          multiAnno
          casiAnno={casiAnno}
        />
        <div
          id="dimensione-aziendale"
          style={{
            display: "grid",
            gap: "var(--space-3)",
            borderTop: "1px solid var(--color-divider)",
            paddingTop: "var(--space-4)",
          }}
        >
          <div>
            <div style={{ color: "var(--color-accent)", fontSize: "0.875rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 4 }}>
              La dimensione aziendale
            </div>
            <h3 style={{ margin: 0, fontSize: "1.2rem" }}>Analisi per dimensione aziendale</h3>
            <p style={{ fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--color-text-soft)", margin: "var(--space-2) 0 0" }}>
              Microimprese, piccole, medie e grandi aziende hanno profili di rischio diversi.
              Consulta dinamiche e settori per anno, con la variazione rispetto all&apos;anno precedente.
            </p>
          </div>
          <FiltroDimensioneAziendale perimetro={perimetroQuery} settore={sezioneAteco} />
        </div>
      </Sezione>

      <Sezione occhiello="Il territorio" titolo="In quali macro-aree" id="territorio-casi">
        <InformoVociLista
          titolo="Macro-aree"
          sottotitolo={SOTTO_TITOLI.territori[perimetro]}
          serie={analisiEffettiva.territori}
          limite={4}
          colore={INFORM_COLORS.corrente}
          multiAnno
          casiAnno={casiAnno}
        />
      </Sezione>

      <Sezione occhiello="I lavoratori e le aziende" titolo="Profilo dei lavoratori coinvolti" id="profilo-vittime">
        <InformoVociLista
          titolo="Popolazioni a rischio"
          sottotitolo={SOTTO_TITOLI.popolazioni[perimetro]}
          serie={analisiEffettiva.popolazioni}
          limite={8}
          colore={INFORM_COLORS.secondario}
          multiAnno
          casiAnno={casiAnno}
        />
        <InformoVociLista
          titolo="Mansioni coinvolte"
          sottotitolo={SOTTO_TITOLI.mansioni[perimetro]}
          serie={analisiEffettiva.mansioni}
          limite={8}
          colore={INFORM_COLORS.corrente}
          multiAnno
          casiAnno={casiAnno}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-3)",
          }}
        >
          <div style={{ fontSize: "0.9375rem", lineHeight: 1.5 }}>
            <strong style={{ display: "block", marginBottom: 4 }}>Sesso</strong>
            <InformoCondensed serie={analisiEffettiva.profili.sesso} labelAnno={casiAnno[casiAnno.length - 1]?.anno ?? 2024} />
          </div>
          <div style={{ fontSize: "0.9375rem", lineHeight: 1.5 }}>
            <strong style={{ display: "block", marginBottom: 4 }}>Rapporto di lavoro</strong>
            <InformoCondensed serie={analisiEffettiva.profili.rapportoLavoro} limite={4} labelAnno={casiAnno[casiAnno.length - 1]?.anno ?? 2024} />
          </div>
          <div style={{ fontSize: "0.9375rem", lineHeight: 1.5 }}>
            <strong style={{ display: "block", marginBottom: 4 }}>Sede della lesione</strong>
            <InformoCondensed serie={analisiEffettiva.profili.sedeLesione} limite={4} labelAnno={casiAnno[casiAnno.length - 1]?.anno ?? 2024} />
          </div>
        </div>
      </Sezione>

      {/* 4. Fattori causali e problemi di sicurezza: classificazione INAIL dei
          motivi, distinta per perimetro (mortali/gravi/entrambi). Le serie
          sommano i fattori dei casi: un caso può avere più fattori. */}
      <Sezione occhiello="I fattori" titolo="I fattori causali" id="fattori-causali">
        <InformoVociLista
          titolo="Tipologie di fattori"
          sottotitolo="Classificazione INAIL del fattore: attività dell'infortunato, attività di terzi, utensili/macchine/impianti, ambiente, DPI, materiali (per anno o somma di periodo)"
          serie={analisiEffettiva.fattori.perTipo}
          limite={8}
          colore={INFORM_COLORS.corrente}
          multiAnno
          casiAnno={casiAnno}
          unita="fattori"
        />
      </Sezione>

      <Sezione occhiello="I problemi" titolo={"I problemi di sicurezza più frequenti"} id="problemi-sicurezza">
        <InformoVociLista
          titolo="Problema di sicurezza"
          sottotitolo={"Classificazione INAIL del problema di sicurezza associato ai fattori (es. Azione estemporanea, Formazione/Informazione/Addestramento, Protezioni). Un caso può avere più fattori, ognuno con il proprio problema."}
          serie={analisiEffettiva.fattori.perProblemaSicurezza}
          limite={10}
          colore={INFORM_COLORS.secondario}
          multiAnno
          casiAnno={casiAnno}
          unita="problemi"
        />
      </Sezione>

      {/* 5. Esploratore: la lettura caso per caso ha un filtro locale di
          provenienza (solo mortali / solo gravi / tutti), indipendente dal
          perimetro scelto sopra. */}
      <Sezione occhiello="La lettura caso per caso" titolo="Cerca nella dinamica" id="cerca-dinamica">
        <InformoEsploratore />
      </Sezione>

      <LinkCorrelati pagina="analisi" />
    </div>
  );
}

// Sotto-helper: mostra poche voci di una serie profili in modo compatto
// (senza filtro anno: serve solo come riepilogo dell'anno più recente).
function InformoCondensed({
  serie,
  limite = 3,
  labelAnno,
}: {
  serie?: { anno: number; voci: { nome: string; count: number }[] }[];
  limite?: number;
  labelAnno?: number;
}) {
  if (!serie) return null;
  const anno = serie.find((s) => s.anno === labelAnno);
  if (!anno) return null;
  const voci = anno.voci.slice(0, limite);
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
      {voci.map((v) => (
        <li key={v.nome} style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", fontSize: "0.875rem" }}>
          <span style={{ color: "var(--color-text-soft)" }}>{v.nome}</span>
          <strong>{v.count}</strong>
        </li>
      ))}
    </ul>
  );
}
