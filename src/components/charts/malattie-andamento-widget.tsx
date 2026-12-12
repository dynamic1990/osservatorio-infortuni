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
import { exactNumber, decimale } from "@/lib/format";
import { ACCENT, AXIS, GRID, PALETTE } from "@/lib/palette";

const formatEtichetta = (v: unknown): string => {
  const n = Number(v ?? 0);
  if (Number.isNaN(n)) return "";
  // Asse del grafico: anche qui la virgola, non "1.5k".
  return n >= 1000 ? `${decimale(n / 1000, 1)}k` : String(n);
};

type Vista = "totale" | "maschi" | "femmine";

export function MalattieAndamentoWidget() {
  const dati = useMemo(() => getMalattieProfessionaliData(), []);
  const [vista, setVista] = useState<Vista>("totale");

  const chartData = useMemo(() => {
    const serie = dati.nazionale.serieMensile;

    // L'ordine veniva da un array di soli sei mesi e non conteneva luglio,
    // agosto, settembre e ottobre: indexOf restituiva -1 per tutti e quattro,
    // quindi il sort li lasciava nell'ordine di inserimento e le barre
    // finivano fuori sequenza. Ora si ordina sul numero del mese, che c'e'
    // sempre, e l'etichetta si compone da li'.
    const perMese = new Map<number, { anno2025: number | null; anno2026: number | null; nome: string }>();
    for (const m of serie) {
      const voce = perMese.get(m.mese) ?? { anno2025: null, anno2026: null, nome: m.meseNome };
      const val = vista === "maschi" ? m.maschi : vista === "femmine" ? m.femmine : m.casi;
      if (m.anno === "2025") voce.anno2025 = val;
      else voce.anno2026 = val;
      perMese.set(m.mese, voce);
    }

    return [...perMese.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, v]) => ({
        mese: v.nome.charAt(0).toUpperCase() + v.nome.slice(1),
        anno2025: v.anno2025,
        anno2026: v.anno2026,
      }));
  }, [dati, vista]);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <div className="chart-title">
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
            <Bar dataKey="anno2025" name="2025 (gen-ott)" fill={PALETTE[5]} radius={[3, 3, 0, 0]} maxBarSize={38} isAnimationActive={false}>
              <LabelList dataKey="anno2025" position="top" formatter={formatEtichetta} style={{ fontSize: 11, fill: AXIS }} />
            </Bar>
            <Bar dataKey="anno2026" name="2026 (gen-ott)" fill={ACCENT} radius={[3, 3, 0, 0]} maxBarSize={38} isAnimationActive={false}>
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