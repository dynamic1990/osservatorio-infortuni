"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { FiltroModalita, type ModalitaState } from "@/components/charts/filtro-modalita";
import { ACCENT, AXIS, GRID } from "@/lib/palette";
import { SelettoreAnno } from "./selettore-anno";

const MESI = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

export function StagionalitaWidget() {
  const multidim = useMemo(() => getMultidimensionaleData(), []);

  // Anni 2020-2025: disponibili con dettaglio mensile nel consolidato INAIL
  const anni = useMemo(() => {
    return multidim.anniDisponibili
      .filter((a) => Number(a) >= 2020 && Number(a) <= 2025 && multidim.perAnno[a]?.mensile)
      .sort((a, b) => Number(a) - Number(b));
  }, [multidim]);

  const [annoSel, setAnnoSel] = useState<string>(anni[anni.length - 1] || "2024");
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });

  const data = useMemo(() => {
    const anno = multidim.perAnno[annoSel];
    if (!anno?.mensile) return [];
    const soloLavoro = modalita.lavoro && !modalita.itinere;
    const soloItinere = modalita.itinere && !modalita.lavoro;
    return MESI.map((mese, i) => ({
      mese,
      casi:
        soloLavoro
          ? (anno.mensileLavoro?.[String(i + 1)] ?? 0)
          : soloItinere
          ? (anno.mensileItinere?.[String(i + 1)] ?? 0)
          : (anno.mensile[String(i + 1)] ?? 0),
    }));
  }, [multidim, annoSel, modalita]);

  const max = Math.max(...data.map((x) => x.casi), 0);
  const min = Math.min(...data.map((x) => x.casi), 0);
  const totAnno = data.reduce((acc, x) => acc + x.casi, 0);
  const media = totAnno / 12;
  const idxMax = data.findIndex((d) => d.casi === max);
  const meseMax = idxMax >= 0 ? MESI[idxMax] : "";

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* Intestazione e selettore anno */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div className="chart-title">
          Andamento mensile infortuni ({annoSel})
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)", flexWrap: "wrap" }}>
          <SelettoreAnno anni={anni} valore={annoSel} onChange={setAnnoSel} label="Anno" />
          <FiltroModalita value={modalita} onChange={setModalita} size="sm" />
        </div>
      </div>

      {/* Grafico a linee mensile */}
      <div style={{ width: "100%", height: 314 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 16, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} width={54} tickFormatter={(v) => (Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : v)} />
            <Tooltip formatter={(val) => [Number(val ?? 0).toLocaleString("it-IT", { useGrouping: "always" }), "Casi"]} />
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
            <ReferenceLine y={media} stroke={AXIS} strokeDasharray="4 4" label={{ value: "Media anno", position: "insideTopRight", fontSize: 11 }} />
            <Line type="monotone" dataKey="casi" name="Casi denunciati" stroke={ACCENT} strokeWidth={2.5} dot={{ r: 3, fill: ACCENT }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <NotaGrafico titolo="Come leggere la distribuzione mensile">
        Distribuzione per mese di accadimento nell&apos;anno selezionato, dato consolidato INAIL 2020-2025
        (tutte le regioni). Totale anno: <strong>{totAnno.toLocaleString("it-IT", { useGrouping: "always" })}</strong> casi, picco mensile{" "}
        <strong>{max.toLocaleString("it-IT", { useGrouping: "always" })}</strong> ({meseMax}), minimo <strong>{min.toLocaleString("it-IT", { useGrouping: "always" })}</strong>.
        La stagionalità produttiva (edilizia, agricoltura) spiega gli andamenti: utile per pianificare le
        campagne di prevenzione. Per gli anni 2014-2019 la disaggregazione mensile non è esposta dalle API
        INAIL; resta disponibile la serie annuale consolidata nella sezione dedicata.
      </NotaGrafico>
    </div>
  );
}
