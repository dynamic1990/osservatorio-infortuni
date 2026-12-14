"use client";

import { NotaGrafico } from "./nota-grafico";
import { useCallback, useMemo, useState } from "react";
import italy from "@svg-maps/italy";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { getMultidimensionaleData, RegioneAnnualData } from "@/lib/multidimensionale";
import { regioneName } from "@/lib/labels";
import { getTemporale } from "@/lib/temporale";
import { MAP_ID_REGIONE } from "@/lib/regioni-map";
import { compactNumber, exactNumber, tasso, decimale } from "@/lib/format";
import { ACCENT, GRID, MAP_EMPTY, MAP_EMPTY_PATTERN_STROKE, PALETTE, RISK_SCALE, AXIS } from "@/lib/palette";
import { FiltroModalita, type ModalitaState } from "@/components/charts/filtro-modalita";
import { FiltroPerimetroDenuncia, type PerimetroDenunciaState } from "@/components/charts/filtro-perimetro-denuncia";
import { SelettoreAnno } from "./selettore-anno";

type Metrica = "incidenza" | "letalita" | "durataMedia" | "giornatePerse" | "mortaliInc" | "totale";

interface RigaMetrica {
  totale: number;
  lavoro: number;
  itinere: number;
  mortali: number;
  occupati: number;
  giorni: number;
  durataMedia?: number;
  indiceGravita?: number;
  indiceMortali: number;
  /** Perimetro franchigia legale (assenza <=3 gg), se presente nell'artifact. */
  franchigia?: { totale: number; mortali?: number; lavoro: number; itinere: number };
}

// Etichette delle metriche. "giornatePerse" era l'ex «Indice di Gravità»:
// giornate perse / occupati e' un indice di impatto, non di gravita' per evento.
const METRICA_LABEL: Record<Metrica, string> = {
  incidenza: "Incidenza (infortuni / 1.000 occ.)",
  letalita: "Letalità (mortali / 100 infortuni)",
  durataMedia: "Durata media (gg / caso)",
  giornatePerse: "Giornate perse / 1.000 occ.",
  mortaliInc: "Tasso mortali (‰ occupati)",
  totale: "Volume casi",
};

const METRICA_TITOLO: Record<Metrica, string> = {
  incidenza: "Tasso di Incidenza (infortuni / 1.000 occupati)",
  letalita: "Letalità (infortuni mortali / 100 infortuni denunciati)",
  durataMedia: "Durata media dell'inabilità (giorni per caso)",
  giornatePerse: "Giornate perse / 1.000 occupati (impatto complessivo)",
  mortaliInc: "Tasso Infortuni Mortali (per 1.000 occupati)",
  totale: "Volume casi",
};

// Ripartizioni per la decomposizione: Nord (tutte le regioni del Nord) contro
// Sud e Isole. Servono a mostrare che il divario nei morti per occupato nasce
// da due fattori che vanno in direzioni opposte, non da un unico "rischio".
const NORD = ["01", "02", "03", "04", "05", "06", "07", "08"];
const SUD_ISOLE = ["13", "14", "15", "16", "17", "18", "19", "20"];

function unitaMetrica(m: Metrica): string {
  if (m === "incidenza" || m === "mortaliInc") return "‰";
  if (m === "letalita") return "%";
  if (m === "durataMedia" || m === "giornatePerse") return " gg";
  return "";
}

/**
 * Unita' scritta a parole, per chi ascolta invece di guardare.
 * "‰" non si legge ad alta voce, e uno screen reader lo salta o lo storpia:
 * nell'aria-label va "ogni 1.000 occupati". A video resta il simbolo, che
 * occupa meno spazio e lo conosce chi legge questi dati.
 */
function unitaParlata(m: Metrica): string {
  if (m === "incidenza") return "infortuni ogni 1.000 occupati";
  if (m === "mortaliInc") return "casi mortali ogni 1.000 occupati";
  if (m === "letalita") return "per cento delle denunce";
  if (m === "durataMedia") return "giorni di inabilità per caso";
  if (m === "giornatePerse") return "giornate perse ogni 1.000 occupati";
  return "casi";
}

function decimaliMetrica(m: Metrica): number {
  if (m === "letalita" || m === "mortaliInc") return 3;
  if (m === "durataMedia" || m === "giornatePerse") return 1;
  if (m === "incidenza") return 2;
  return 0;
}

function formattaMetrica(m: Metrica, v: number): string {
  const dec = decimaliMetrica(m);
  return v.toLocaleString("it-IT", { useGrouping: "always", minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function RegioniIncidenzaSection() {
  const multidim = useMemo(() => getMultidimensionaleData(), []);
  // Anno predefinito: l'ultimo pubblicato, non il 2025 scritto a mano.
  // Un anno cablato invecchia in silenzio: quando arriveranno i dati 2026
  // il grafico avrebbe continuato a mostrare il 2025 senza errori.
  const [anno, setAnno] = useState<string>(
    () => multidim.anniDisponibili[multidim.anniDisponibili.length - 1]
  );
  const [metrica, setMetrica] = useState<Metrica>("incidenza");
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });
  const [perimetro, setPerimetro] = useState<PerimetroDenunciaState>({ denunce: true, comunicazioni: true });
  const [selectedReg, setSelectedReg] = useState<string | null>(null);
  const [hoverMapId, setHoverMapId] = useState<string | null>(null);
  const [mostraProvincePA, setMostraProvincePA] = useState<boolean>(true);
  const temporale = useMemo(() => getTemporale(), []);

  const ambito: "totale" | "lavoro" | "itinere" =
    modalita.lavoro && modalita.itinere ? "totale" : modalita.lavoro ? "lavoro" : "itinere";

  // Casi in base all'ambito selezionato
  const casiAmbito = useCallback(
    (r: { totale: number; lavoro: number; itinere: number }) =>
      ambito === "lavoro" ? r.lavoro : ambito === "itinere" ? r.itinere : r.totale,
    [ambito],
  );

  // Perimetro selezionato: "denunce" = prognosi oltre 3 giorni (P/N/I),
  // "comunicazioni" = casi in franchigia legale (F, assenza fino a 3 giorni).
  // Il dato INAIL comprende entrambi: qui separiamo i due perimetri.
  // Nota: la franchigia ha 0 giornate indennizzate e 0 mortali in tutti gli anni
  // verificati (2020-2025), quindi durata media, giornate perse e tasso mortali
  // non cambiano al variare del perimetro. Cambiano incidenza, letalità e volumi.
  const soloDenunce = perimetro.denunce && !perimetro.comunicazioni;
  const soloComunicazioni = perimetro.comunicazioni && !perimetro.denunce;

  const casiPerimetro = useCallback(
    (r: RigaMetrica) => {
      const fr = r.franchigia;
      if (!fr) return casiAmbito(r);
      if (soloComunicazioni) {
        return ambito === "lavoro" ? fr.lavoro : ambito === "itinere" ? fr.itinere : fr.totale;
      }
      if (soloDenunce) {
        const netto = {
          totale: r.totale - fr.totale,
          lavoro: r.lavoro - fr.lavoro,
          itinere: r.itinere - fr.itinere,
        };
        return ambito === "lavoro" ? netto.lavoro : ambito === "itinere" ? netto.itinere : netto.totale;
      }
      return casiAmbito(r);
    },
    [ambito, casiAmbito, soloDenunce, soloComunicazioni],
  );

  // Incidenza per 1.000 occupati ricalcolata sull'ambito e sul perimetro
  const incidenzaAmbito = useCallback(
    (r: RigaMetrica) =>
      r.occupati > 0 ? Number(((casiPerimetro(r) / r.occupati) * 1000).toFixed(2)) : 0,
    [casiPerimetro],
  );

  // Mortali del perimetro selezionato.
  // La franchigia legale (assenza <=3 gg) non contiene infortuni mortali: 0 in tutti
  // gli anni 2020-2025, verificato sui microdati. Quindi selezionando le sole
  // comunicazioni il numeratore della letalita' deve essere 0, non il totale dei morti.
  const mortiPerimetro = useCallback(
    (r: RigaMetrica): number => {
      const mortiFr = r.franchigia?.mortali ?? 0;
      if (soloComunicazioni) return mortiFr;
      if (soloDenunce) return r.mortali - mortiFr;
      return r.mortali;
    },
    [soloDenunce, soloComunicazioni],
  );

  // Valore della metrica selezionata per una regione o provincia autonoma.
  // Letalità e durata media sono calcolate sull'insieme lavoro + itinere:
  // l'artifact espone i mortali e la durata solo a livello aggregato.
  const valoreMetrica = useCallback(
    (r: RigaMetrica): number => {
      switch (metrica) {
        case "incidenza":
          return incidenzaAmbito(r);
        case "letalita": {
          const denom = casiPerimetro(r);
          return denom > 0 ? Number(((mortiPerimetro(r) / denom) * 100).toFixed(3)) : 0;
        }
        case "durataMedia":
          return r.durataMedia ?? 0;
        case "giornatePerse":
          return r.indiceGravita ?? 0;
        case "mortaliInc":
          // mortali per 1.000 occupati: stesso numeratore della letalità
          return r.occupati > 0 ? Number(((mortiPerimetro(r) / r.occupati) * 1000).toFixed(3)) : 0;
        case "totale":
          return casiPerimetro(r);
      }
    },
    [metrica, incidenzaAmbito, casiPerimetro, mortiPerimetro],
  );

  // Dati dell'anno selezionato
  const annoData = useMemo(() => {
    return multidim.perAnno[anno] || multidim.consolidatoTotale;
  }, [multidim, anno]);

  // Mappa codice regione -> dati regione
  const regMap = useMemo(() => {
    const map: Record<string, RegioneAnnualData> = {};
    for (const r of annoData.regioni) {
      map[r.regione] = r;
    }
    return map;
  }, [annoData]);

  // Totale casi in franchigia legale nell'anno selezionato (per la nota metodologica)
  const franchigiaNazionale = useCallback(() => {
    const tot = annoData.regioni.reduce((acc, r) => acc + (r.franchigia?.totale ?? 0), 0);
    return tot.toLocaleString("it-IT", { useGrouping: "always" });
  }, [annoData]);

  // Totali nazionali per le quote nel tooltip (dall'anno selezionato)
  // Totali nazionali del perimetro selezionato, per le quote nel tooltip.
  // Se il perimetro e' la sola franchigia i mortali sono 0: la percentuale va
  // calcolata sul perimetro, non sul totale INAIL, altrimenti il tooltip mente.
  const totMortaliNazionali = useMemo(() => {
    const regs = annoData.regioni ?? [];
    let tot = 0;
    for (const r of regs) tot += mortiPerimetro(r);
    return tot;
  }, [annoData, mortiPerimetro]);

  // Calcolo valori min/max per la scala cromatica
  const { minVal, maxVal, mediaNazionale } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const r of annoData.regioni) {
      const val = valoreMetrica(r);
      if (val < min) min = val;
      if (val > max) max = val;
    }
    const media = metrica === "totale" ? Math.round(casiPerimetro(annoData) / 20) : valoreMetrica(annoData);
    return { minVal: min === Infinity ? 0 : min, maxVal: max === -Infinity ? 1 : max, mediaNazionale: media };
  }, [annoData, metrica, casiPerimetro, valoreMetrica]);

  // Colore per regione sulla mappa
  const colorForRegion = (code?: string): string => {
    if (!code || !regMap[code]) return MAP_EMPTY;
    const val = valoreMetrica(regMap[code]);

    const range = maxVal - minVal || 1;
    const ratio = Math.max(0, Math.min(1, (val - minVal) / range));
    const idx = Math.min(RISK_SCALE.length - 1, Math.floor(ratio * RISK_SCALE.length));
    return RISK_SCALE[idx];
  };

  // Dati ordinati per il barchart con eventuale dettaglio Province Autonome Bolzano/Trento
  const sortedChartData = useMemo(() => {
    const items: Array<{
      code: string;
      name: string;
      isProvincia?: boolean;
      valore: number;
      totale: number;
      mortali: number;
      lavoro: number;
      itinere: number;
      giorni: number;
      durataMedia?: number;
      indiceGravita?: number;
      occupati: number;
      indiceIncidenza: number;
      indiceMortali: number;
      /** Casi del perimetro selezionato (denunce / comunicazioni / tutti). */
      casiPerimetro: number;
      /** Mortali del perimetro selezionato. */
      mortiPerimetro: number;
      color?: string;
    }> = [];

    for (const r of annoData.regioni) {
      if (r.regione === "04" && mostraProvincePA && annoData.provinceAutonome) {
        // Mostra le 2 province autonome separate
        for (const pa of annoData.provinceAutonome) {
          const val = valoreMetrica(pa);
          items.push({
            code: pa.codice,
            name: pa.nome,
            isProvincia: true,
            valore: val,
            totale: pa.totale,
            mortali: pa.mortali,
            lavoro: pa.lavoro,
            itinere: pa.itinere,
            giorni: pa.giorni,
            durataMedia: pa.durataMedia,
            indiceGravita: pa.indiceGravita,
            occupati: pa.occupati,
            indiceIncidenza: pa.indiceIncidenza,
            indiceMortali: pa.indiceMortali,
            // Le province autonome non hanno il dettaglio franchigia: il perimetro
            // si applica al totale provincia (la nota in pagina lo dichiara).
            casiPerimetro: casiAmbito(pa),
            mortiPerimetro: pa.mortali,
          });
        }
      } else {
        const val = valoreMetrica(r);
        items.push({
          code: r.regione,
          name: regioneName(r.regione),
          valore: val,
          totale: r.totale,
          mortali: r.mortali,
          lavoro: r.lavoro,
          itinere: r.itinere,
          giorni: r.giorni,
          durataMedia: r.durataMedia,
          indiceGravita: r.indiceGravita,
          occupati: r.occupati,
          indiceIncidenza: incidenzaAmbito(r),
          indiceMortali: r.indiceMortali,
          casiPerimetro: casiPerimetro(r),
          mortiPerimetro: mortiPerimetro(r),
        });
      }
    }

    return items
      .sort((a, b) => b.valore - a.valore)
      .map((entry, i) => ({
        ...entry,
        color: PALETTE[i % PALETTE.length],
      }));
  }, [annoData, mostraProvincePA, valoreMetrica, casiPerimetro, mortiPerimetro, casiAmbito, incidenzaAmbito]);

  const hoverCode = hoverMapId ? MAP_ID_REGIONE[hoverMapId] : undefined;
  const activeRegData = selectedReg ? regMap[selectedReg] : hoverCode ? regMap[hoverCode] : null;

  // Dettagli Bolzano e Trento se selezionato Trentino
  const provDetails = useMemo(() => {
    if (!annoData.provinceAutonome) return null;
    return {
      bolzano: annoData.provinceAutonome.find((p) => p.codice === "021"),
      trento: annoData.provinceAutonome.find((p) => p.codice === "022"),
    };
  }, [annoData]);

  // Decomposizione del divario Nord / Sud e Isole:
  // morti per 100.000 occupati = (denunce / occupati) x (morti / denunce) x 100.000
  // Cosi' il confronto non costringe a scegliere una metrica sola.
  const decomposizione = useMemo(() => {
    const gruppo = (codici: string[]) => {
      let casi = 0;
      let morti = 0;
      let occupati = 0;
      for (const r of annoData.regioni) {
        if (!codici.includes(r.regione)) continue;
        casi += r.totale;
        morti += r.mortali;
        occupati += r.occupati;
      }
      return {
        denunce: occupati > 0 ? (casi / occupati) * 1000 : 0,
        letalita: casi > 0 ? (morti / casi) * 100 : 0,
        mortiPerOccupato: occupati > 0 ? (morti / occupati) * 100000 : 0,
      };
    };
    const nord = gruppo(NORD);
    const sud = gruppo(SUD_ISOLE);
    const rapporto = (a: number, b: number) => (b > 0 ? a / b : 0);
    return {
      nord,
      sud,
      ratioDenunce: rapporto(sud.denunce, nord.denunce),
      ratioLetalita: rapporto(sud.letalita, nord.letalita),
      ratioMorti: rapporto(sud.mortiPerOccupato, nord.mortiPerOccupato),
    };
  }, [annoData]);

  // Serie storica annuale 2021-2025 della regione attiva (per l'andamento nella scheda dettaglio)
  const serieRegione = useMemo(() => {
    if (!activeRegData) return [];
    const reg = activeRegData.regione;
    return temporale.serieAnnuale
      .filter((r) => r.regione === reg)
      .sort((a, b) => a.anno - b.anno);
  }, [temporale, activeRegData]);

  // Riga della serie dell'anno selezionato (per dettagli mortali per modalità)
  const rigaSerieAnno = useMemo(() => {
    if (!serieRegione.length) return null;
    return serieRegione.find((r) => r.anno === Number(anno)) || serieRegione[serieRegione.length - 1];
  }, [serieRegione, anno]);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* Controlli Filtro: Anno, Metrica e Toggle Province */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-3)",
          borderBottom: "1px solid var(--color-divider)",
          paddingBottom: "var(--space-3)",
        }}
      >
        {/* Selettore Anno */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <SelettoreAnno anni={multidim.anniDisponibili} valore={anno} onChange={setAnno} label="Anno" />
        </div>

        {/* Filtro multiselezione modalità */}
        <FiltroModalita value={modalita} onChange={setModalita} />

        {/* Perimetro: denunce obbligatorie vs comunicazioni in franchigia */}
        <FiltroPerimetroDenuncia value={perimetro} onChange={setPerimetro} />

        {/* Selettore Metrica Visualizzata */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", fontWeight: 600 }}>Visualizza per:</span>
          {(
            ["incidenza", "letalita", "durataMedia", "giornatePerse", "mortaliInc", "totale"] as Metrica[]
          ).map((m) => (
            <button
              key={m}
              onClick={() => setMetrica(m)}
              className={`btn-pill ${metrica === m ? "active" : ""}`}
            >
              {METRICA_LABEL[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Griglia a 2 colonne: Mappa a sinistra, Ranking a destra */}
      <div className="grid-map-panel">
        {/* Colonna Mappa */}
        <div
          style={{
            background: "var(--color-raised)",
            padding: "var(--space-4)",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-divider)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "var(--space-2)" }}>
            <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>
              {metrica === "totale"
                ? ambito === "lavoro"
                  ? "Volume infortuni in occasione di lavoro"
                  : ambito === "itinere"
                  ? "Volume infortuni in itinere"
                  : "Volume totale infortuni denunciati"
                : METRICA_TITOLO[metrica]}
            </div>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text)", background: "var(--color-raised)", padding: "2px 8px", borderRadius: "4px", border: "1px solid var(--color-divider)" }}>
              Media Nazionale: <strong>{metrica === "totale" ? compactNumber(casiPerimetro(annoData)) : `${formattaMetrica(metrica, mediaNazionale)}${unitaMetrica(metrica)}`}</strong>
            </div>
          </div>

          <svg
            viewBox={italy.viewBox}
            role="img"
            aria-label={`Mappa regionale, ${unitaParlata(metrica)}. Ogni regione è raggiungibile con Tab e selezionabile con Invio.`}
            style={{ width: "100%", maxWidth: 440, height: "auto", maxHeight: 460 }}
          >
            <defs>
              <pattern id="mappa-nessun-dato-sezione" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill={MAP_EMPTY} />
                <line x1="0" y1="0" x2="0" y2="6" stroke={MAP_EMPTY_PATTERN_STROKE} strokeWidth="1.4" />
              </pattern>
            </defs>
            {italy.locations.map((loc: { id: string; name: string; path: string }, i: number) => {
              const code = MAP_ID_REGIONE[loc.id];
              const isSelected = selectedReg === code;
              const isHovered = hoverMapId === loc.id;
              const nomeReg = code ? regioneName(code) : loc.name;
              const valoreReg = code && regMap[code] ? valoreMetrica(regMap[code]) : null;
              // Le regioni sono pulsanti: con Tab si attraversano, con Invio
              // si seleziona. Senza questo, l'unico modo di leggere una
              // regione era il mouse.
              return (
                <path
                  key={loc.id + i}
                  d={loc.path}
                  role={code ? "button" : undefined}
                  tabIndex={code ? 0 : undefined}
                  aria-label={
                    code
                      ? `${nomeReg}${valoreReg !== null ? `: ${valoreReg.toFixed(2).replace(".", ",")} ${unitaParlata(metrica)}` : ": nessun dato"}`
                      : undefined
                  }
                  aria-pressed={code ? isSelected : undefined}
                  onClick={() => code && setSelectedReg(isSelected ? null : code)}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && code) {
                      e.preventDefault();
                      setSelectedReg(isSelected ? null : code);
                    }
                  }}
                  onFocus={() => setHoverMapId(loc.id)}
                  onBlur={() => setHoverMapId(null)}
                  onMouseEnter={() => setHoverMapId(loc.id)}
                  onMouseLeave={() => setHoverMapId(null)}
                  fill={valoreReg === null ? "url(#mappa-nessun-dato-sezione)" : colorForRegion(code)}
                  stroke={isSelected || isHovered ? "#1a1a1a" : "#ffffff"}
                  strokeWidth={isSelected ? 2.5 : isHovered ? 1.8 : 0.7}
                  className={code ? "italy-map-region" : undefined}
                  style={{
                    cursor: code ? "pointer" : "default",
                    transition: "fill 0.2s ease, stroke 0.15s ease",
                    opacity: isHovered || isSelected ? 1 : 0.92,
                  }}
                />
              );
            })}
          </svg>

          {/* Scala Legenda Colori */}
          <div style={{ width: "100%", marginTop: "var(--space-3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem", color: "var(--color-text-soft)", marginBottom: 3 }}>
              <span>Min: {formattaMetrica(metrica, minVal)}{unitaMetrica(metrica)}</span>
              <span>Intensità crescente</span>
              <span>Max: {formattaMetrica(metrica, maxVal)}{unitaMetrica(metrica)}</span>
            </div>
            <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden" }}>
              {RISK_SCALE.map((c, i) => (
                <div key={i} style={{ flex: 1, background: c }} />
              ))}
            </div>
          </div>
        </div>

        {/* Colonna Ranking e Scheda Regione */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {/* Scheda di dettaglio regione attiva */}
          {activeRegData ? (
            <div
              style={{
                background: "var(--color-raised)",
                border: "1.5px solid var(--color-accent)",
                borderRadius: "var(--radius-md)",
                padding: "var(--space-3)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "1.05rem", fontWeight: 600 }}>
                  {regioneName(activeRegData.regione)} ({anno})
                </span>
                {selectedReg && (
                  <button
                    onClick={() => setSelectedReg(null)}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--color-text-soft)",
                      cursor: "pointer",
                      fontSize: "0.875rem",
                      textDecoration: "underline",
                    }}
                  >
                    Chiudi dettaglio
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "var(--space-2)",
                  marginTop: "var(--space-2)",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>Tasso Incidenza</div>
                  <div style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-accent)" }}>
                    {tasso(activeRegData.indiceIncidenza)}‰
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    {activeRegData.indiceIncidenza > annoData.indiceIncidenza
                      ? `+${decimale(activeRegData.indiceIncidenza - annoData.indiceIncidenza, 2)} vs media naz.`
                      : `${decimale(activeRegData.indiceIncidenza - annoData.indiceIncidenza, 2)} vs media naz.`}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>Infortuni Totali</div>
                  <div style={{ fontSize: "1.25rem", fontWeight: 600 }}>
                    {exactNumber(activeRegData.totale)}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    {exactNumber(activeRegData.lavoro)} lav &middot; {exactNumber(activeRegData.itinere)} iti
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>Giornate Perse</div>
                  <div style={{ fontSize: "1.25rem", fontWeight: 600 }}>
                    {compactNumber(activeRegData.giorni)}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    Media: {activeRegData.durataMedia || 0} gg / caso
                  </div>
                </div>
              </div>

              {/* Riga esiti: mortali e danno permanente (dettaglio per modalità se il filtro lo consente) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "var(--space-2)",
                  marginTop: "var(--space-2)",
                  paddingTop: "var(--space-2)",
                  borderTop: "1px dashed var(--color-divider)",
                  fontSize: "0.875rem",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>Esiti Mortali</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 600, color: "var(--color-accent)" }}>
                    {exactNumber(ambito === "lavoro" ? (rigaSerieAnno?.mortaliLavoro ?? activeRegData.mortali) : ambito === "itinere" ? (rigaSerieAnno?.mortaliItinere ?? activeRegData.mortali) : activeRegData.mortali)}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    {ambito === "totale" && rigaSerieAnno
                      ? `${exactNumber(rigaSerieAnno.mortaliLavoro)} lav · ${exactNumber(rigaSerieAnno.mortaliItinere)} iti`
                      : ambito === "lavoro" && rigaSerieAnno
                      ? `${exactNumber(rigaSerieAnno.mortaliLavoro)} in occasione di lavoro`
                      : ambito === "itinere" && rigaSerieAnno
                      ? `${exactNumber(rigaSerieAnno.mortaliItinere)} in itinere`
                      : "anno di riferimento"}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase" }}>Danno Permanente</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 600 }}>
                    {exactNumber(activeRegData.menomati)}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                    casi con menomazione ≥ 6%{ambito !== "totale" ? " (totale)" : ""}
                  </div>
                </div>
              </div>

              {/* Andamento annuale 2021-2025 della regione */}
              {serieRegione.length > 0 && (
                <div style={{ marginTop: "var(--space-2)", paddingTop: "var(--space-2)", borderTop: "1px dashed var(--color-divider)" }}>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", textTransform: "uppercase", marginBottom: 4 }}>
                    Andamento denunce {serieRegione[0].anno} – {serieRegione[serieRegione.length - 1].anno}
                  </div>
                  <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                    {serieRegione.map((r) => (
                      <div
                        key={r.anno}
                        style={{
                          background: r.anno === Number(anno) ? "var(--color-accent)" : "var(--color-surface)",
                          color: r.anno === Number(anno) ? "var(--color-raised)" : "inherit",
                          padding: "4px 8px",
                          borderRadius: 4,
                          fontSize: "0.875rem",
                          textAlign: "center",
                          minWidth: 58,
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{r.anno}</div>
                        <div>{compactNumber(r.totale)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dettaglio Province Autonome se è Trentino-Alto Adige */}
              {activeRegData.regione === "04" && provDetails && provDetails.bolzano && provDetails.trento && (
                <div style={{ marginTop: "var(--space-2)", paddingTop: "var(--space-2)", borderTop: "1px dashed var(--color-divider)" }}>
                  <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-soft)", marginBottom: 4 }}>
                    Dettaglio per Provincia Autonoma ({anno}):
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2)", fontSize: "0.875rem" }}>
                    <div style={{ background: "var(--color-surface)", padding: "4px 8px", borderRadius: "4px" }}>
                      <strong>P.A. Bolzano / Bozen:</strong><br />
                      Incidenza: <strong>{tasso(provDetails.bolzano.indiceIncidenza)}‰</strong> ({exactNumber(provDetails.bolzano.totale)} casi su {compactNumber(provDetails.bolzano.occupati)} occ.)<br />
                      Giornate perse: {compactNumber(provDetails.bolzano.giorni)} (media {provDetails.bolzano.durataMedia} gg)
                    </div>
                    <div style={{ background: "var(--color-surface)", padding: "4px 8px", borderRadius: "4px" }}>
                      <strong>P.A. Trento:</strong><br />
                      Incidenza: <strong>{tasso(provDetails.trento.indiceIncidenza)}‰</strong> ({exactNumber(provDetails.trento.totale)} casi su {compactNumber(provDetails.trento.occupati)} occ.)<br />
                      Giornate perse: {compactNumber(provDetails.trento.giorni)} (media {provDetails.trento.durataMedia} gg)
                    </div>
                  </div>
                </div>
              )}

              <div style={{ fontSize: "0.875rem", color: "var(--color-text-soft)", marginTop: "var(--space-2)", borderTop: "1px dashed var(--color-divider)", paddingTop: 4 }}>
                Lavoratori occupati di riferimento: <strong>{exactNumber(activeRegData.occupati)}</strong> (fonte ISTAT / Eurostat).
              </div>
            </div>
          ) : (
            <div
              style={{
                background: "var(--color-raised)",
                border: "1px solid var(--color-divider)",
                borderRadius: "var(--radius-md)",
                padding: "var(--space-3)",
                fontSize: "0.9375rem",
                color: "var(--color-text-soft)",
                textAlign: "center",
              }}
            >
              Passa il mouse sulla mappa o seleziona una regione per analizzare i dettagli territoriali e di gravità.
            </div>
          )}

          {/* Ranking scrollabile con slider e controlli */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-2)" }}>
              <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>
                Ranking Territoriale ({METRICA_LABEL[metrica]}
              </div>
              <label style={{ fontSize: "0.875rem", display: "flex", alignItems: "center", gap: 4, cursor: "pointer", color: "var(--color-text-soft)" }}>
                <input
                  type="checkbox"
                  checked={mostraProvincePA}
                  onChange={(e) => setMostraProvincePA(e.target.checked)}
                />
                Dettaglia Bolzano e Trento
              </label>
            </div>

            {/* Scroll Viewport con altezza fissa per garantire leggibilità asse Y */}
            <div className="chart-scroll-wrapper" style={{ height: 360 }}>
              <div style={{ width: "100%", height: sortedChartData.length * 25 + 40 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sortedChartData}
                    layout="vertical"
                    margin={{ top: 8, right: 24, bottom: 4, left: 20 }}
                    onClick={(nextState) => {
                      const activePayload = (
                        nextState as {
                          activePayload?: ReadonlyArray<{ payload?: { code?: string } | null }>;
                        } | null | undefined
                      )?.activePayload;
                      if (activePayload && activePayload.length) {
                        const code = activePayload[0]?.payload?.code;
                        if (code === undefined || code === null) return;
                        if (code === "021" || code === "022") {
                          setSelectedReg("04");
                        } else {
                          setSelectedReg(selectedReg === code ? null : code);
                        }
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12, fill: AXIS }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 12, fill: AXIS }}
                      width={150}
                      interval={0}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const p = payload[0].payload;
                        const totaleNazionale = Number(casiPerimetro(annoData) ?? 0);
                        const totaleMortali = totMortaliNazionali;
                        return (
                          <div className="custom-chart-tooltip">
                            <div className="tooltip-title">{p.name} ({anno})</div>
                            <div className="tooltip-row">
                              <span>Tasso di Incidenza:</span>
                              <strong>{tasso(p.indiceIncidenza)} per 1.000 occ.</strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Letalità:</span>
                              <strong>
                                {p.casiPerimetro > 0 ? ((Number(p.mortiPerimetro ?? 0) / Number(p.casiPerimetro)) * 100).toLocaleString("it-IT", { useGrouping: "always", minimumFractionDigits: 3, maximumFractionDigits: 3 }) : "0,000"}%
                              </strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Durata media per caso:</span>
                              <strong>{p.durataMedia || 0} gg</strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Giornate perse / 1.000 occ.:</span>
                              <strong>{compactNumber(p.indiceGravita || 0)} gg</strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Giornate di inabilità:</span>
                              <strong>{compactNumber(p.giorni)} gg</strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Casi nel perimetro:</span>
                              <strong>
                                {exactNumber(p.casiPerimetro)}
                                {totaleNazionale > 0 ? (
                                  <span style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>
                                    {" "}({Math.round((Number(p.casiPerimetro ?? 0) * 100) / totaleNazionale)}%)
                                  </span>
                                ) : null}
                              </strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Infortuni mortali:</span>
                              <strong>
                                {exactNumber(p.mortiPerimetro)}
                                {totaleMortali > 0 ? (
                                  <span style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>
                                    {" "}({Math.round((Number(p.mortiPerimetro ?? 0) * 100) / totaleMortali)}%)
                                  </span>
                                ) : null}
                              </strong>
                            </div>
                            <div className="tooltip-row">
                              <span>Occupati di riferimento:</span>
                              <strong>{exactNumber(p.occupati)}</strong>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <ReferenceLine
                      x={mediaNazionale}
                      stroke={ACCENT}
                      strokeDasharray="4 4"
                      strokeWidth={1.8}
                    />
                    <Bar dataKey="valore" name="Valore" isAnimationActive={false} radius={[0, 3, 3, 0]}>
                      {sortedChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={selectedReg === entry.code ? ACCENT : colorForRegion(entry.code === "021" || entry.code === "022" ? "04" : entry.code)}
                          stroke={selectedReg === entry.code ? "#1a1a1a" : "none"}
                          strokeWidth={selectedReg === entry.code ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decomposizione del divario territoriale: perché una metrica sola non basta */}
      <div
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-divider)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-3)",
        }}
      >
        <div className="chart-title" style={{ marginBottom: 4 }}>
          Perché il confronto Nord / Sud cambia a seconda della metrica
        </div>
        <p style={{ margin: "0 0 var(--space-2)", fontSize: "0.875rem", color: "var(--color-text-soft)", lineHeight: 1.55 }}>
          Morti per 100.000 occupati = denunce ogni 1.000 occupati &times; letalità. Il divario nasce da due
          fattori che vanno in direzioni opposte: al Sud e nelle Isole si denuncia meno, ma gli eventi
          denunciati sono più spesso letali. Dati {anno}, infortuni in occasione di lavoro e in itinere.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "var(--space-2)" }}>
          {[
            { etichetta: "Denunce / 1.000 occ.", nord: formattaMetrica("incidenza", decomposizione.nord.denunce), sud: formattaMetrica("incidenza", decomposizione.sud.denunce), ratio: decomposizione.ratioDenunce, },
            { etichetta: "Letalità (%)", nord: formattaMetrica("letalita", decomposizione.nord.letalita), sud: formattaMetrica("letalita", decomposizione.sud.letalita), ratio: decomposizione.ratioLetalita, },
            { etichetta: "Morti / 100.000 occ.", nord: decomposizione.nord.mortiPerOccupato.toLocaleString("it-IT", { useGrouping: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 }), sud: decomposizione.sud.mortiPerOccupato.toLocaleString("it-IT", { useGrouping: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 }), ratio: decomposizione.ratioMorti, },
          ].map((c) => (
            <div key={c.etichetta} style={{ background: "var(--color-raised)", border: "1px solid var(--color-divider)", borderRadius: 4, padding: 8 }}>
              <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--color-text-soft)", marginBottom: 4 }}>
                {c.etichetta}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span>Nord</span>
                <strong>{c.nord}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span>Sud e Isole</span>
                <strong>{c.sud}</strong>
              </div>
              <div style={{ marginTop: 4, fontSize: "0.8125rem", color: "var(--color-text-soft)" }}>
                Sud / Nord: <strong>{c.ratio.toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 2 })}x</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <NotaGrafico titolo="Come si calcolano incidenza, letalità e giornate perse">
        <p>
        Metodologia di calcolo: <strong>Tasso di Incidenza</strong> = (Infortuni / Occupati residenti) &times; 1.000. <strong>Letalità</strong> = (Infortuni mortali / Infortuni denunciati) &times; 100. <strong>Durata media per caso</strong> = Giornate di inabilità indennizzate / Casi con giornate indennizzate. <strong>Giornate perse / 1.000 occupati</strong> = (Giornate di inabilità indennizzate / Occupati residenti) &times; 1.000: misura l&apos;impatto complessivo sul territorio, non la gravità del singolo evento. Letalità e durata media sono calcolate su infortuni in occasione di lavoro e in itinere insieme, quindi non cambiano con il filtro di modalità. Denominatori occupazionali: ISTAT ed Eurostat NUTS2 (<code>lfst_r_lfe2emp</code>). La linea tratteggiata rossa indica il benchmark della media nazionale ponderata.
        </p>
      </NotaGrafico>

      <NotaGrafico titolo="Denunce e comunicazioni: cosa cambia nel perimetro">
        <p>
        <strong>Perimetro delle denunce.</strong> Il totale INAIL comprende due cose diverse. Le <em>denunce</em>
        sono gli infortuni con prognosi oltre 3 giorni (escluso quello dell&apos;evento): è l&apos;atto che apre la
        pratica assicurativa, obbligatorio per il datore. Le <em>comunicazioni</em> sono gli infortuni con
        assenza fino a 3 giorni: vanno comunicati a fini statistici al SINP ma non richiedono denuncia, e
        l&apos;INAIL li classifica in franchigia (art. 54 D.Lgs. 81/2008). Il filtro <em>Perimetro</em> permette di
        leggere i due insiemi separatamente o insieme. I casi in franchigia non contengono infortuni mortali
        (0 su {franchigiaNazionale()} nel {anno}) e hanno zero giornate indennizzate: durata media e giornate
        perse non cambiano con il perimetro, mentre incidenza, letalità e volumi sì.
        </p>
      </NotaGrafico>
    </div>
  );
}
