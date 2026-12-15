"use client";

import { useMemo } from "react";
import { NotaGrafico } from "./nota-grafico";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { GRID, AXIS } from "@/lib/palette";

// Il mezzo di trasporto NON come serie di volumi.
//
// La tentazione era un grafico "denunce con mezzo, 2020-2025" accanto a quello
// dell'itinere. Ma i due dati sono quasi la stessa curva: l'80,9% dei casi
// con un veicolo coinvolto e' gia' un caso in itinere, quindi la serie dei volumi
// ripeterebbe quella che sta tre sezioni sopra, con un altro nome sull'asse.
//
// Quello che aggiunge informazione e' un'altra domanda: dentro l'itinere,
// quanta parte coinvolge un veicolo? Quella quota scende dal 70,6% al 68,2%
// in sei anni, ed e' un fatto che nessun altro grafico del sito mostra. Qui
// non ci sono volumi da confrontare ma una composizione, quindi barre
// percentuali al 100%: il totale di ogni anno e' 100 per costruzione, e le
// due parti si leggono come quote, non come grandezze.
export function MezzoItinereWidget() {
  const d = useMemo(() => getMultidimensionaleData(), []);

  const data = useMemo(
    () =>
      d.anniDisponibili.map((anno) => {
        const r = d.perAnno[anno];
        const con = r?.mezzoItinere?.["CON_MEZZO"] ?? 0;
        const senza = r?.mezzoItinere?.["SENZA_MEZZO"] ?? 0;
        const tot = con + senza;
        const pct = (v: number) => (tot ? +((v / tot) * 100).toFixed(1) : 0);
        return {
          anno,
          "Con veicolo": pct(con),
          "Senza veicolo": pct(senza),
          _casi: tot,
        };
      }),
    [d]
  );

  return (
    <div>
      <div className="demo-blocco-titolo">
        Dentro l&apos;itinere: quanta parte coinvolge un veicolo
      </div>
      <div className="grafico-misura" style={{ width: "100%", height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            stackOffset="expand"
            margin={{ top: 8, right: 8, bottom: 4, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} />
            <YAxis
              tick={{ fontSize: 11, fill: AXIS }}
              width={46}
              tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`}
            />
            <Tooltip
              cursor={{ fill: "rgba(27,49,57,0.05)" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const riga = payload[0]?.payload as { _casi?: number } | undefined;
                return (
                  <div className="custom-chart-tooltip">
                    <div className="tooltip-title">Anno {String(label ?? "")}</div>
                    {payload.map((p, i) => (
                      <div className="tooltip-row" key={`${String(p.name)}-${i}`}>
                        <span
                          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                        >
                          <i
                            aria-hidden="true"
                            style={{
                              width: 8,
                              height: 8,
                              display: "inline-block",
                              background:
                                typeof p.color === "string" ? p.color : undefined,
                              flexShrink: 0,
                            }}
                          />
                          {String(p.name ?? "")}
                        </span>
                        <strong>
                          {Number(p.value).toFixed(1).replace(".", ",")}%
                        </strong>
                      </div>
                    ))}
                    {riga?._casi ? (
                      <div
                        className="tooltip-row"
                        style={{
                          marginTop: 4,
                          borderTop: "1px solid var(--color-divider)",
                          paddingTop: 4,
                        }}
                      >
                        <span>Casi in itinere</span>
                        <strong>{riga._casi.toLocaleString("it-IT", { useGrouping: "always" })}</strong>
                      </div>
                    ) : null}
                  </div>
                );
              }}
            />
            <Bar
              dataKey="Con veicolo"
              stackId="m"
              fill="#1b5162"
              maxBarSize={54}
              isAnimationActive={false}
            />
            <Bar
              dataKey="Senza veicolo"
              stackId="m"
              fill="#bccfd6"
              maxBarSize={54}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="legenda-grafici">
        <li><span className="legenda-swatch" style={{ background: "#1b5162" }} aria-hidden />Con veicolo</li>
        <li><span className="legenda-swatch" style={{ background: "#bccfd6" }} aria-hidden />Senza veicolo</li>
      </ul>
      <NotaGrafico titolo="Il veicolo, dentro e fuori dal tragitto">
        <p>
          Il 68,2% degli infortuni in itinere del 2025 ha coinvolto un veicolo, contro il 70,6%
          del 2020. La discesa è lenta ma costante. In occasione di lavoro il veicolo compare
          solo nel 3,5% dei casi: quasi tutto il rischio da circolazione nel dato INAIL sta nel
          tragitto casa-lavoro, non nel lavoro.
        </p>
      </NotaGrafico>
    </div>
  );
}
