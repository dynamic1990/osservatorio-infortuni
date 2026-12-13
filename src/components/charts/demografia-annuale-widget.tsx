"use client";

import { NotaGrafico } from "./nota-grafico";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { compactNumber, exactNumber, decimale } from "@/lib/format";
import { GRID, PALETTE } from "@/lib/palette";

// Tinta unica delle barre per fascia d'eta': e' una serie sola, non cinque.
const BARRA_ETA = "#9fb3bb";
// La fascia con piu' casi e' in tinta piena, non in rosso: il rosso in questo
// sito significa "peggioramento" e "guarda qui". Una fascia d'eta' piu'
// numerosa non e' nessuna delle due cose, e' solo la conseguenza della
// struttura della forza lavoro.
const BARRA_ETA_MAX = "#3d5a66";
import { FiltroModalita, type ModalitaState } from "./filtro-modalita";
import { SelettoreAnno } from "./selettore-anno";

export function DemografiaAnnualeWidget() {
  const multidim = useMemo(() => getMultidimensionaleData(), []);
  // Anno predefinito: l'ultimo pubblicato, non il 2025 scritto a mano.
  // Un anno cablato invecchia in silenzio: quando arriveranno i dati 2026
  // il grafico avrebbe continuato a mostrare il 2025 senza errori.
  const [anno, setAnno] = useState<string>(
    () => multidim.anniDisponibili[multidim.anniDisponibili.length - 1]
  );
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });

  const annoData = useMemo(() => {
    return multidim.perAnno[anno] || multidim.consolidatoTotale;
  }, [multidim, anno]);

  // Dati Genere (split per modalità: generiLavoro + generiItinere)
  const genereData = useMemo(() => {
    const casiM =
      (modalita.lavoro ? annoData.generiLavoro?.["M"] || 0 : 0) +
      (modalita.itinere ? annoData.generiItinere?.["M"] || 0 : 0);
    const casiF =
      (modalita.lavoro ? annoData.generiLavoro?.["F"] || 0 : 0) +
      (modalita.itinere ? annoData.generiItinere?.["F"] || 0 : 0);
    const totalGen = casiM + casiF;
    // Nota: gli esiti mortali non sono splittati per modalità nel dataset multidimensionale
    const mortaliM = annoData.generiMortali?.["M"] || 0;
    const mortaliF = annoData.generiMortali?.["F"] || 0;

    return [
      {
        key: "M",
        name: "Uomini",
        casi: casiM,
        mortali: mortaliM,
        quota: totalGen > 0 ? (casiM / totalGen) * 100 : 0,
        fill: PALETTE[1],
      },
      {
        key: "F",
        name: "Donne",
        casi: casiF,
        mortali: mortaliF,
        quota: totalGen > 0 ? (casiF / totalGen) * 100 : 0,
        fill: PALETTE[7],
      },
    ];
  }, [annoData, modalita]);

  // Dati Fasce d'Età (fasce ETA reali: 0-14, 15-24, 25-34, 35-44, 45-54, 55-64, 65+)
  const etaData = useMemo(() => {
    const order = ["0-14", "15-24", "25-34", "35-44", "45-54", "55-64", "65+"];
    const casiFascia = (f: string) =>
      (modalita.lavoro ? annoData.fasceEtaLavoro?.[f] || 0 : 0) +
      (modalita.itinere ? annoData.fasceEtaItinere?.[f] || 0 : 0);
    // Nota: gli esiti mortali per fascia non sono splittati per modalità
    const totalEta = order.reduce((a, f) => a + casiFascia(f), 0);

    // Una sola misura, una sola tinta. Prima ogni fascia aveva un colore
    // diverso preso a rotazione dalla palette: sette colori per una serie
    // sola, che non codificavano niente (la fascia e' gia' scritta sull'asse)
    // e facevano sembrare il grafico un campionario. L'unica eccezione e' la
    // fascia con piu' casi, in accento, che e' quella di cui si parla.
    const maxCasi = Math.max(...order.map(casiFascia), 1);
    return order.map((f) => {
      const casi = casiFascia(f);
      const mort = annoData.fasceEtaMortali?.[f] || 0;
      return {
        fascia: f,
        casi,
        mortali: mort,
        quota: totalEta > 0 ? (casi / totalEta) * 100 : 0,
        fill: casi === maxCasi ? BARRA_ETA_MAX : BARRA_ETA,
      };
    });
  }, [modalita, annoData]);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* Selettore Anno e Modalità */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
          borderBottom: "1px solid var(--color-divider)",
          paddingBottom: "var(--space-3)",
        }}
      >
        <div className="chart-title">
          Distribuzione per Genere e Classi Anagrafiche ({anno})
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <SelettoreAnno anni={multidim.anniDisponibili} valore={anno} onChange={setAnno} label="Anno" />
          <FiltroModalita value={modalita} onChange={setModalita} size="sm" />
        </div>
      </div>

      {/* Griglia a 2 colonne per Genere e Fasce d'età */}
      <div className="grid-split">
        {/* Blocco Genere */}
        <div>
          <div className="demo-blocco-titolo">Genere dell&apos;infortunato ({anno})</div>

          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={genereData}
                layout="vertical"
                margin={{ top: 8, right: 24, bottom: 4, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => compactNumber(v)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fontWeight: 600 }} width={65} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="custom-chart-tooltip">
                        <div className="tooltip-title">{p.name} ({anno})</div>
                        <div className="tooltip-row">
                          <span>Infortuni:</span>
                          <strong>{exactNumber(p.casi)} ({decimale(p.quota, 1)}%)</strong>
                        </div>
                        <div className="tooltip-row">
                          <span>Esiti mortali:</span>
                          <strong style={{ color: "var(--color-accent)" }}>{exactNumber(p.mortali)}</strong>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="casi" name="Infortuni" isAnimationActive={false} radius={[0, 4, 4, 0]}>
                  {genereData.map((entry, index) => (
                    <Cell key={`cell-gen-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Dettaglio quote */}
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-2)", fontSize: "0.875rem" }}>
            {genereData.map((g) => (
              <div key={g.key} className="demo-quota">
                <div className="demo-quota-nome">
                  <span className="demo-quota-punto" style={{ background: g.fill }} aria-hidden="true" />
                  {g.name}
                </div>
                <div className="demo-quota-valore">
                  {exactNumber(g.casi)} <span>({decimale(g.quota, 1)}%)</span>
                </div>
                <div className="demo-quota-nota">{g.mortali} decessi</div>
              </div>
            ))}
          </div>
        </div>

        {/* Blocco Fasce d'Età */}
        <div>
          <div className="demo-blocco-titolo">Fasce d&apos;età all&apos;accadimento ({anno})</div>

          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={etaData}
                margin={{ top: 8, right: 12, bottom: 4, left: -10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                <XAxis dataKey="fascia" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => compactNumber(v)} width={45} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload || !payload.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="custom-chart-tooltip">
                        <div className="tooltip-title">Età {label} anni ({anno})</div>
                        <div className="tooltip-row">
                          <span>Infortuni:</span>
                          <strong>{exactNumber(p.casi)} ({decimale(p.quota, 1)}%)</strong>
                        </div>
                        <div className="tooltip-row">
                          <span>Esiti mortali:</span>
                          <strong style={{ color: "var(--color-accent)" }}>{exactNumber(p.mortali)}</strong>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="casi" name="Infortuni" isAnimationActive={false} radius={[0, 0, 0, 0]} maxBarSize={56}>
                  {etaData.map((d) => (
                    <Cell key={`cell-eta-${d.fascia}`} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="chart-sub" style={{ marginTop: 10, marginBottom: 0 }}>
            Le fasce centrali (35-44, 45-54, 55-64) concentrano più casi: è la composizione
            anagrafica della forza lavoro, non un rischio più alto per quell&apos;età. Per dirlo
            servirebbe il denominatore degli occupati per classe d&apos;età, che questa fonte non ha.
          </p>
        </div>
      </div>

      {/*
        TODO: Incidenza per 1.000 occupati per genere/età non disponibile.
        Non esiste un file `occupati-demografia.json` (né una fonte ISTAT/Eurostat
        per occupati per genere × fascia d'età importata nel progetto). Non
        inventare denominatori: se serve l'incidenza, va prima aggiunta una fonte
        dati approvata (nessuna chiamata API senza consenso).
      */}
      <NotaGrafico titolo="Come si compone il dato demografico">
        Dati demografici consolidati INAIL anno {anno} (sono la somma delle modalità lavoro e itinere selezionate). Gli esiti mortali non sono splittati per modalità nel dataset multidimensionale. La lettura corretta della frequenza infortunistica richiederebbe il confronto con la popolazione occupata per genere ed età censita da ISTAT.
      </NotaGrafico>
    </div>
  );
}
