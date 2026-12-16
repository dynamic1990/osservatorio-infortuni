"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { GRID, AXIS, ACCENT, INK, PALETTE } from "@/lib/palette";
import type { ModalitaState } from "./filtro-modalita";
// Tooltip dedicato: i valori di questi grafici sono gia' percentuali. Il
// ChartTooltip condiviso ricalcola la quota sul totale delle serie mostrate,
// e qui produrrebbe percentuali di percentuali.
function tooltipQuote({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: unknown; value?: unknown; color?: unknown }>;
  label?: unknown;
}) {
  if (!active || !payload?.length) return null;
  const haFranchigia = payload.some((p) => String(p.name ?? "").startsWith("Franchigia"));
  return (
    <div className="custom-chart-tooltip">
      <div className="tooltip-title">Anno {String(label ?? "")}</div>
      {payload.map((p, i) => (
        <div className="tooltip-row" key={`${String(p.name)}-${i}`}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <i
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                display: "inline-block",
                background: typeof p.color === "string" ? p.color : undefined,
                flexShrink: 0,
              }}
            />
            {String(p.name ?? "")}
          </span>
          <strong>{Number(p.value).toFixed(1).replace(".", ",")}%</strong>
        </div>
      ))}
      {haFranchigia && (
        <div
          style={{
            marginTop: 6,
            maxWidth: 240,
            fontSize: "0.7rem",
            lineHeight: 1.35,
            color: "var(--color-text-muted)",
          }}
        >
          Franchigia: pratica chiusa e riconosciuta, senza indennizzo per costruzione
          (assenza fino a 3 giorni). Resta dentro il totale.
        </div>
      )}
    </div>
  );
}

interface Props {
  modalita: ModalitaState;
  anni: (string | number)[];
}

// Due letture della stessa pratica, sullo stesso asse degli anni: cosa
// succede alla denuncia (esito) e cosa viene pagato (indennizzo). Sono due
// domande diverse e due grafici diversi, non cinque filtri sullo stesso
// riquadro: chi guarda l'esito non sta cercando il tipo di indennizzo.
// Percentuali, non valori assoluti: il totale delle pratiche cambia di anno
// in anno, e una quota rende confrontabili le due letture senza normalizzare
// a mente.
export function SeriePratiche({ modalita, anni }: Props) {
  const d = useMemo(() => getMultidimensionaleData(), []);

  const esito = useMemo(
    () =>
      anni.map((anno) => {
        const r = d.perAnno[String(anno)];
        const q = (chiave: "esitoLavoro" | "esitoItinere") => {
          const src = r?.[chiave] as Record<string, number> | undefined;
          return src ?? {};
        };
        const somma = (k: string) =>
          (modalita.lavoro ? q("esitoLavoro")[k] ?? 0 : 0) +
          (modalita.itinere ? q("esitoItinere")[k] ?? 0 : 0);
        const pos = somma("P");
        const neg = somma("N");
        // Decodifica INAIL: F e' la franchigia legale (assenza fino a 3
        // giorni, art. 54 D.Lgs. 81/2008), una pratica chiusa e riconosciuta
        // senza indennizzo per costruzione. I e' l'istruttoria, cioe' una
        // pratica ancora aperta. Prima questa funzione chiamava "istruttoria"
        // la franchigia e non disegnava mai I.
        const franchigia = somma("F");
        const istruttoria = somma("I");
        const tot = pos + neg + franchigia + istruttoria;
        const pct = (v: number) => (tot ? (v / tot) * 100 : 0);
        return {
          anno,
          Riconosciuti: +pct(pos).toFixed(1),
          Respinti: +pct(neg).toFixed(1),
          "Franchigia (≤ 3 giorni)": +pct(franchigia).toFixed(1),
          "In istruttoria": +pct(istruttoria).toFixed(1),
          _Totale: tot,
        };
      }),
    [d, anni, modalita]
  );

  const indennizzo = useMemo(
    () =>
      anni.map((anno) => {
        const r = d.perAnno[String(anno)];
        const somma = (k: string) =>
          (modalita.lavoro ? (r?.indennizzoLavoro as Record<string, number>)?.[k] ?? 0 : 0) +
          (modalita.itinere ? (r?.indennizzoItinere as Record<string, number>)?.[k] ?? 0 : 0);
        const te = somma("TE");
        const ne = somma("NE");
        const ca = somma("CA");
        const rd = somma("RD");
        const rs = somma("RS");
        const tot = te + ne + ca + rd + rs;
        const pct = (v: number) => (tot ? (v / tot) * 100 : 0);
        return {
          anno,
          "Inabilità temporanea": +pct(te).toFixed(1),
          "Nessun indennizzo": +pct(ne).toFixed(1),
          Capitale: +pct(ca).toFixed(1),
          Rendita: +pct(rd + rs).toFixed(1),
        };
      }),
    [d, anni, modalita]
  );

  return (
    <div className="due-grafici">
      <div>
        <div className="demo-blocco-titolo">Esito della pratica, quota % sul totale</div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={esito} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} />
              <YAxis
                tick={{ fontSize: 11, fill: AXIS }}
                width={40}
                domain={[0, 80]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={tooltipQuote} />
              <Line type="monotone" dataKey="Riconosciuti" stroke={INK} strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="Respinti" stroke={ACCENT} strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Line
                type="monotone"
                dataKey="Franchigia (≤ 3 giorni)"
                stroke={PALETTE[1]}
                strokeWidth={2}
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="In istruttoria"
                stroke={PALETTE[4]}
                strokeWidth={1.6}
                strokeDasharray="4 3"
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
              <Legend wrapperStyle={{ fontSize: "0.75rem", paddingTop: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="demo-blocco-titolo">Tipo di indennizzo, quota % sul totale</div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={indennizzo} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="anno" tick={{ fontSize: 12, fill: AXIS }} />
              <YAxis
                tick={{ fontSize: 11, fill: AXIS }}
                width={40}
                domain={[0, 60]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={tooltipQuote} />
              <Line type="monotone" dataKey="Inabilità temporanea" stroke={INK} strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="Nessun indennizzo" stroke={ACCENT} strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="Capitale" stroke="#9ab5be" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="Rendita" stroke="#5b4b8a" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
              <Legend wrapperStyle={{ fontSize: "0.75rem", paddingTop: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
