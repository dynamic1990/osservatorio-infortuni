"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { GRAVITA_LABEL, DURATA_LABEL, labelOf } from "@/lib/approfondimenti";
import { GRID } from "@/lib/palette";
import { FiltroModalita, type ModalitaState } from "./filtro-modalita";
import { ChartTooltip } from "./chart-tooltip";

type Dim = "gravita" | "durata";

// Dal quasi-bianco al rosso: quattro gradini per la menomazione, cinque per
// la durata. Sono le stesse tinte della scala di rischio delle mappe, cosi'
// "piu' scuro = piu' grave" vale in tutto il sito.
const GRAVITA_SCALA = ["#d9d3cc", "#c79a8e", "#b4614e", "#8f1b0f"];
const DURATA_SCALA = ["#d9d3cc", "#c9b49a", "#c08b62", "#b4614e", "#8f1b0f"];

const DIM_LABEL: Record<Dim, string> = {
  gravita: "Gravità del danno (grado di menomazione)",
  durata: "Durata dell'assenza (giorni indennizzati)",
};

// Chiavi presenti nei dati multidimensionali (perAnno[anno].gravita* / .durata*)
const ORDINE_GRAVITA = ["nessuna", "franchigia", "capitale", "rendita"];
const ORDINE_DURATA = ["zero", "breve", "media", "lunga", "grave90"];

export function GravitaDurataWidget() {
  const d = useMemo(() => getMultidimensionaleData(), []);
  const [dim, setDim] = useState<Dim>("gravita");
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });

  const ordine = dim === "gravita" ? ORDINE_GRAVITA : ORDINE_DURATA;
  const labelMap = dim === "gravita" ? GRAVITA_LABEL : DURATA_LABEL;

  const data = useMemo(() => {
    return d.anniDisponibili.map((anno) => {
      const row = d.perAnno[anno];
      const serieLavoro = dim === "gravita" ? row.gravitaLavoro : row.durataLavoro;
      const serieItinere = dim === "gravita" ? row.gravitaItinere : row.durataItinere;
      const out: Record<string, number | string> = { anno };
      for (const k of ordine) {
        out[k] =
          (modalita.lavoro ? serieLavoro[k] ?? 0 : 0) +
          (modalita.itinere ? serieItinere[k] ?? 0 : 0);
      }
      return out;
    });
  }, [d, dim, modalita, ordine]);

  // totale per anno (per la linea di contesto) = somma delle modalità selezionate
  const conTotale = useMemo(
    () =>
      data.map((r) => {
        let tot = 0;
        for (const k of ordine) tot += Number(r[k] ?? 0);
        return { ...r, totale: tot };
      }),
    [data, ordine]
  );

  // Scala ordinale, non categoriale. Gravita' e durata sono classi ordinate:
  // il colore deve crescere con la conseguenza, altrimenti "nessuna
  // menomazione" prende il rosso dell'allarme e la rendita prende il verde.
  // Prima la gravita' usava PALETTE.slice(0,4): rosso sulla classe piu'
  // numerosa e innocua, verde sulla coda grave.
  //
  // Da chiaro a scuro: la classe piu' lieve e' quasi carta, l'ultima e' il
  // rosso del sistema. Il rosso resta dove significa qualcosa.
  const palette =
    dim === "gravita"
      ? [GRAVITA_SCALA[0], GRAVITA_SCALA[1], GRAVITA_SCALA[2], GRAVITA_SCALA[3]]
      : [DURATA_SCALA[0], DURATA_SCALA[1], DURATA_SCALA[2], DURATA_SCALA[3], DURATA_SCALA[4]];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
          {(["gravita", "durata"] as Dim[]).map((k) => (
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

      <div style={{ width: "100%", height: 360 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={conTotale} margin={{ top: 8, right: 16, bottom: 16, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} width={64} tickFormatter={(v) => (Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : v)} />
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
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
            {ordine.map((k, i) => (
              <Bar
                key={k}
                dataKey={k}
                name={labelOf(labelMap, k)}
                fill={palette[i]}
                stackId="a"
                isAnimationActive={false}
              />
            ))}
            {/* Niente linea "Totale": era la somma esatta dell'altezza delle
                barre, cioe' la stessa informazione letta due volte. Una
                linea che ricalca il bordo superiore dello stack non aggiunge
                niente e suggerisce un secondo fenomeno che non esiste. */}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <NotaGrafico titolo="Come si leggono durata e gravità">
        {dim === "gravita"
          ? "Grado di menomazione accertato a fine pratica (fonte: campo GradoMenomazione, cadenza semestrale). Le soglie seguono la normativa INAIL: franchigia 0-5%, indennizzo in capitale 6-15%, rendita oltre il 15%. La quota 'nessuna menomazione' comprende i casi senza danno biologico permanente."
          : "Giorni di inabilità indennizzati (fonte: campo GiorniIndennizzati, cadenza semestrale). Classi di durata costruite per la lettura del rischio: oltre 90 giorni indica infortuni con impatto produttivo e sanitario prolungato."}
      </NotaGrafico>
    </div>
  );
}
