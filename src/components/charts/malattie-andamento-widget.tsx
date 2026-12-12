"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";
import { getMalattieProfessionaliData } from "@/lib/malattie-professionali";
import { exactNumber } from "@/lib/format";
import { ACCENT, AXIS, GRID, PALETTE } from "@/lib/palette";

const formatEtichetta = (v: unknown): string => {
  const n = Number(v ?? 0);
  if (Number.isNaN(n)) return "";
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
};

type Vista = "totale" | "maschi" | "femmine";

export function MalattieAndamentoWidget() {
  const dati = useMemo(() => getMalattieProfessionaliData(), []);
  const [vista, setVista] = useState<Vista>("totale");

  const chartData = useMemo(() => {
    const serie = dati.nazionale.serieMensile;
    const perMese: Record<string, { anno2025: number; anno2026: number; mese: number }> = {};
    for (const m of serie) {
      if (!perMese[m.meseNome]) {
        perMese[m.meseNome] = { anno2025: 0, anno2026: 0, mese: m.mese };
      }
      const val = vista === "maschi" ? m.maschi : vista === "femmine" ? m.femmine : m.casi;
      perMese[m.meseNome][m.anno === "2025" ? "anno2025" : "anno2026"] = val;
    }
    return Object.entries(perMese)
      .map(([nome, v]) => ({
        mese: nome.charAt(0).toUpperCase() + nome.slice(1),
        anno2025: v.anno2025,
        anno2026: v.anno2026,
      }))
      .sort((a, b) => {
        const order = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu"];
        return order.indexOf(a.mese) - order.indexOf(b.mese);
      });
  }, [dati, vista]);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div style={{ fontSize: "1rem", fontWeight: 700 }}>
          Denunce di malattia professionale: gennaio-ottobre 2025 vs 2026
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)" }}>
          {(["totale", "maschi", "femmine"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVista(v)}
              className={`btn-pill ${vista === v ? "active" : ""}`}
            >
              {v === "totale" ? "Totale" : v === "maschi" ? "Maschi" : "Femmine"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 18, right: 8, bottom: 16, left: 4 }} barGap={3}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} width={52} tickFormatter={(v) => (Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : String(v))} />
            <Tooltip formatter={(val, name) => [exactNumber(Number(val ?? 0)), String(name)]} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
            <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 14, fontSize: "0.875rem" }} />
            <Bar dataKey="anno2025" name="I sem 2025" fill={PALETTE[5]} radius={[3, 3, 0, 0]} maxBarSize={38} isAnimationActive={false}>
              <LabelList dataKey="anno2025" position="top" formatter={formatEtichetta} style={{ fontSize: 11, fill: AXIS }} />
            </Bar>
            <Bar dataKey="anno2026" name="I sem 2026" fill={ACCENT} radius={[3, 3, 0, 0]} maxBarSize={38} isAnimationActive={false}>
              <LabelList dataKey="anno2026" position="top" formatter={formatEtichetta} style={{ fontSize: 11, fill: ACCENT, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <NotaGrafico titolo="Fonte della serie mensile">
        Fonte: INAIL Open Data, dataset <em>DatiMensiliMalattieProfessionaliDataProt</em> (denunce protocollate nel
        mese). I CSV ufficiali coprono gennaio-ottobre sia per il 2025 sia per il 2026. Il confronto
        è a pari periodo e non va esteso all&apos;intero anno. Il toggle consente di isolare la componente di genere.
      </NotaGrafico>
    </div>
  );
}