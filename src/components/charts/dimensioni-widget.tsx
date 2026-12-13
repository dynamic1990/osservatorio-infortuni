"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import {
  GESTIONE_LABEL,
  ESITO_LABEL,
  INDENNIZZO_LABEL,
  NASCITA_LABEL,
  MEZZO_LABEL,
  labelOf,
} from "@/lib/approfondimenti";
import { GRID, PALETTE } from "@/lib/palette";
import { FiltroModalita, type ModalitaState } from "./filtro-modalita";
import { ChartTooltip } from "./chart-tooltip";

type Dim = "gestione" | "esito" | "indennizzo" | "nascita" | "mezzo";

const DIM_LABEL: Record<Dim, string> = {
  gestione: "Gestione assicurativa",
  esito: "Esito amministrativo",
  indennizzo: "Tipo di indennizzo",
  nascita: "Luogo di nascita",
  mezzo: "Mezzo di trasporto",
};

// Chiavi presenti nei dati multidimensionali (perAnno[anno].{gestione,esito,indennizzo,nascita,mezzo}*)
const DIM_MAP: Record<Dim, { label: Record<string, string>; ordine: string[] }> = {
  gestione: { label: GESTIONE_LABEL, ordine: ["I", "S", "A"] },
  esito: { label: ESITO_LABEL, ordine: ["P", "N", "F", "I"] },
  indennizzo: { label: INDENNIZZO_LABEL, ordine: ["TE", "NE", "CA", "RD", "RS"] },
  nascita: { label: NASCITA_LABEL, ordine: ["ITAL", "ESTERO"] },
  mezzo: { label: MEZZO_LABEL, ordine: ["CON_MEZZO", "SENZA_MEZZO"] },
};

export function DimensioniWidget() {
  const d = useMemo(() => getMultidimensionaleData(), []);
  const [dim, setDim] = useState<Dim>("gestione");
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });

  const { label, ordine } = DIM_MAP[dim];

  const data = useMemo(() => {
    return d.anniDisponibili.map((anno) => {
      const row = d.perAnno[anno];
      const serieLavoro = row[`${dim}Lavoro` as const] ?? {};
      const serieItinere = row[`${dim}Itinere` as const] ?? {};
      const out: Record<string, number | string> = { anno };
      for (const k of ordine) {
        out[k] =
          (modalita.lavoro ? (serieLavoro as Record<string, number>)[k] ?? 0 : 0) +
          (modalita.itinere ? (serieItinere as Record<string, number>)[k] ?? 0 : 0);
      }
      return out;
    });
  }, [d, dim, modalita, ordine]);

  const conTotale = data.map((r) => {
    let tot = 0;
    for (const k of ordine) tot += Number(r[k] ?? 0);
    return { ...r, totale: tot };
  });

  // Due riquadri affiancati invece di uno solo a tutta larghezza.
  // Su 1200px con sei anni le barre erano larghe 150px l'una: leggibili come
  // numero, illeggibili come forma (il lettore non confronta due rettangoli
  // cosi' larghi, guarda la tabella sotto). Spezzando la serie in due
  // periodi ogni barra dimezza e i due riquadri si confrontano a colpo
  // d'occhio. Il taglio e' a meta' serie, non a un anno scelto a caso: la
  // riga verticale resta sull'anno centrale.
  const meta = Math.ceil(conTotale.length / 2);

  // Stesso dominio Y sui due riquadri. Con assi indipendenti la barra del
  // 2023 sembrerebbe piu' alta di quella del 2021 anche se vale meno: e' lo
  // stesso errore di due scale nello stesso riquadro, solo spostato di lato.
  const massimoY = Math.max(...conTotale.map((r) => r.totale));
  const passoY = massimoY > 400000 ? 200000 : 100000;
  const dominioY: [number, number] = [0, Math.ceil(massimoY / passoY) * passoY];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
          {(Object.keys(DIM_LABEL) as Dim[]).map((k) => (
            <button
              key={k}
              onClick={() => setDim(k)}
              className={`btn-pill ${dim === k ? "active" : ""}`}
            >
              {DIM_LABEL[k]}
            </button>
          ))}
        </div>
        <FiltroModalita value={modalita} onChange={setModalita} size="sm" />
      </div>

      <div className="due-grafici">
      {[conTotale.slice(0, meta), conTotale.slice(meta)].map((serie, idx) => (
      <div key={idx} style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={serie} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              width={46}
              domain={dominioY}
              ticks={Array.from({ length: dominioY[1] / passoY + 1 }, (_, i) => i * passoY)}
              tickFormatter={(v) => (Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : v)}
            />
            <Tooltip
              content={({ active, payload, label }) => (
                <ChartTooltip
                  active={active}
                  payload={payload}
                  label={label}
                  labelFormatter={(l) => `Anno ${l}`}
                  excludeKeys={["totale"]}
                />
              )}
            />
            {ordine.map((k, i) => (
              <Bar
                key={k}
                dataKey={k}
                name={labelOf(label, k)}
                fill={PALETTE[i % PALETTE.length]}
                stackId="a"
                isAnimationActive={false}
              />
            ))}
            <Line type="monotone" dataKey="totale" name="Totale" stroke={PALETTE[1]} dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      ))}
      </div>

      <ul className="legenda-grafici" aria-hidden="false">
        {ordine.map((k, i) => (
          <li key={k}>
            <span className="legenda-swatch" style={{ background: PALETTE[i % PALETTE.length] }} aria-hidden />
            {labelOf(label, k)}
          </li>
        ))}
      </ul>

      <p className="source-note">
        {dim === "gestione" && "Gestione assicurativa INAIL: Industria e servizi (dipendenti privati), Conto Stato (dipendenti pubblici), Agricoltura."}
        {dim === "esito" && "Esito della pratica amministrativa: positivo = infortunio riconosciuto; negativo = non riconosciuto; in fase di definizione = ancora aperto."}
        {dim === "indennizzo" && "Tipo di prestazione erogata: inabilità temporanea, nessun indennizzo, capitale (danno biologico 6-15%), rendita diretta, rendita ai superstiti."}
        {dim === "nascita" && "Luogo di nascita dell'infortunato (fonte: campo LuogoNascita). ITAL = nati in Italia; ESTERO = nati all'estero (aree ISTAT Z)."}
        {dim === "mezzo" && "Presenza di mezzo di trasporto nell'infortunio (fonte: campo ConSenzaMezzoTrasporto). Utile per leggere la componente stradale degli infortuni in itinere."}
      </p>
    </div>
  );
}
