import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import { PageHero } from "@/components/ui/page-hero";
import { mille, decimale } from "@/components/home/format-home";
import { PALETTE } from "@/lib/palette";
import {
  esitiPerModalita,
  esitiPerRegione,
  serieNazionale,
  totaleUfficiale,
  ultimoAnno,
} from "@/lib/riconoscimento";

// BOZZA. Il testo e' del CCO: qui ci sono solo i numeri, la struttura e i
// grafici. Ogni blocco di prosa e' marcato [TESTO CCO] e i numeri non vanno
// copiati a mano nel testo: vengono da src/lib/riconoscimento.ts.
//
// Prima di pubblicare: la pagina va aggiunta all'elenco REPORT di
// src/app/report/page.tsx e il CCO deve aver scritto la prosa.

export const metadata: Metadata = metaPagina({
  percorso: "/report/il-riconoscimento",
  titolo: "Denunce e riconoscimenti INAIL",
  descrizione:
    "Cosa succede a una denuncia di infortunio: casi riconosciuti, respinti, in franchigia e ancora in istruttoria, dal 2021 al 2025, con i dati INAIL.",
  tipo: "article",
});

const SERIE = serieNazionale();
const ULTIMO = ultimoAnno();
const MODALITA = esitiPerModalita(ULTIMO.anno);
const REGIONI = esitiPerRegione(ULTIMO.anno);

const ESITI = [
  { chiave: "positivi", nome: "Riconosciuti", colore: PALETTE[0] },
  { chiave: "franchigia", nome: "Franchigia (≤ 3 giorni)", colore: PALETTE[1] },
  { chiave: "negativi", nome: "Respinti", colore: PALETTE[4] },
  { chiave: "istruttoria", nome: "In istruttoria", colore: PALETTE[2] },
] as const;

function quota(valore: number, totale: number) {
  return totale > 0 ? (valore / totale) * 100 : 0;
}

function Sezione({
  titolo,
  children,
}: {
  titolo: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ display: "grid", gap: "var(--space-2)" }}>
      <h2 style={{ fontSize: "1.375rem", fontWeight: 700, margin: 0 }}>{titolo}</h2>
      {children}
    </section>
  );
}

function Segnaposto({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        padding: "var(--space-3)",
        borderLeft: "3px solid var(--color-accent)",
        background: "var(--color-surface)",
        color: "var(--color-text-soft)",
        fontSize: "0.9375rem",
      }}
    >
      {children}
    </p>
  );
}

export default function RiconoscimentoPage() {
  const ufficiale = totaleUfficiale(ULTIMO.anno);

  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articoloReport({
              titolo: "Denunce e riconoscimenti INAIL",
              percorso: "/report/il-riconoscimento",
              descrizione:
                "Cosa succede a una denuncia di infortunio: riconosciuti, respinti, franchigia e istruttoria, dal 2021 al 2025.",
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/report/il-riconoscimento", "Il riconoscimento")) }}
      />

      <PageHero
        eyebrow="Report · esiti delle denunce"
        titolo="La denuncia non è un risarcimento"
        lede={<Segnaposto>[TESTO CCO — apertura, tre frasi]</Segnaposto>}
        meta={
          <span>
            {SERIE.length} anni di dati · INAIL open data · aggiornato al {ULTIMO.anno}
          </span>
        }
      />

      <Sezione titolo="In breve">
        <Segnaposto>
          [TESTO CCO — quattro o cinque righe con i numeri dell&apos;anno: riconosciuti, respinti,
          franchigia, aperte, con anno, fonte e limite]
        </Segnaposto>
        <div className="kpi-grid" style={{ marginTop: "var(--space-2)" }}>
          {[
            { etichetta: "Denunce", valore: mille(ULTIMO.totale), nota: `come la home: ${mille(ufficiale ?? 0)} ufficiale` },
            { etichetta: "Riconosciute", valore: `${decimale(quota(ULTIMO.positivi, ULTIMO.totale), 1)}%`, nota: `${decimale(ULTIMO.rigetto, 1)}% respinte sui definiti` },
            { etichetta: "Franchigia", valore: `${decimale(quota(ULTIMO.franchigia, ULTIMO.totale), 1)}%`, nota: `chiusa, senza indennizzo per costruzione` },
            { etichetta: "In istruttoria", valore: `${decimale(ULTIMO.quotaAperte, 1)}%`, nota: `pratica ancora aperta a fine anno` },
          ].map((k) => (
            <article className="kpi-card" key={k.etichetta}>
              <span className="kpi-label">{k.etichetta}</span>
              <strong>{k.valore}</strong>
              <span className="kpi-note">{k.nota}</span>
            </article>
          ))}
        </div>
      </Sezione>

      {/* Grafico portante: una sola immagine, leggibile da sola, riusabile
          come immagine nella pipeline LinkedIn. Barra a 100%, nessun asse,
          nessuna animazione. */}
      <Sezione titolo={`Che fine fanno le ${mille(ULTIMO.totale)} denunce del ${ULTIMO.anno}`}>
        <figure style={{ margin: 0, display: "grid", gap: "var(--space-3)" }}>
          <div
            role="img"
            aria-label={`Composizione degli esiti ${ULTIMO.anno}: ${ESITI.map(
              (e) => `${e.nome} ${decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%`,
            ).join(", ")}`}
            style={{
              display: "flex",
              width: "100%",
              height: 64,
              borderRadius: 4,
              overflow: "hidden",
              border: "1px solid var(--color-divider)",
            }}
          >
            {ESITI.map((e) => (
              <div
                key={e.chiave}
                style={{
                  width: `${quota(ULTIMO[e.chiave], ULTIMO.totale)}%`,
                  background: e.colore,
                }}
              />
            ))}
          </div>
          <figcaption style={{ display: "grid", gap: 4 }}>
            {ESITI.map((e) => (
              <div key={e.chiave} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span
                  aria-hidden="true"
                  style={{ width: 10, height: 10, background: e.colore, display: "inline-block" }}
                />
                <span style={{ fontSize: "0.875rem" }}>{e.nome}</span>
                <strong style={{ fontSize: "0.875rem", marginLeft: "auto" }}>
                  {mille(ULTIMO[e.chiave])} · {decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%
                </strong>
              </div>
            ))}
            <p className="source-note" style={{ marginTop: 4 }}>
              Totale {mille(ULTIMO.totale)} denunce, {ULTIMO.anno}. La franchigia è dentro il totale: è una
              pratica chiusa e riconosciuta, senza indennizzo per costruzione. Fonte: INAIL open data,
              estrazione novembre 2026.
            </p>
          </figcaption>
        </figure>
        <Segnaposto>[TESTO CCO — cosa mostra il grafico in tre righe]</Segnaposto>
      </Sezione>

      <Sezione titolo="Quanto pesa il rigetto">
        <Segnaposto>[TESTO CCO — la definizione: N sui definiti, e perché]</Segnaposto>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
          <caption className="source-note" style={{ textAlign: "left", paddingBottom: 6 }}>
            Rigetto = negativi sui casi definiti (positivi + negativi + franchigia).
          </caption>
          <thead>
            <tr>
              {["Anno", "Definiti", "Rigetto", "Franchigia", "Aperte sul totale"].map((h) => (
                <th key={h} scope="col" style={{ textAlign: "left", padding: "6px 8px", borderBottom: "1px solid var(--color-divider)" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SERIE.map((r) => (
              <tr key={r.anno}>
                <th scope="row" style={{ textAlign: "left", padding: "6px 8px", fontWeight: 600 }}>{r.anno}</th>
                <td style={{ padding: "6px 8px" }}>{mille(r.definiti)}</td>
                <td style={{ padding: "6px 8px" }}>{decimale(r.rigetto, 1)}%</td>
                <td style={{ padding: "6px 8px" }}>{decimale(r.quotaFranchigia, 1)}%</td>
                <td style={{ padding: "6px 8px" }}>{decimale(r.quotaAperte, 1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Sezione>

      <Sezione titolo="La franchigia: gli infortuni che non indennizzano">
        <Segnaposto>[TESTO CCO — franchigia legale, art. 54, non è un rigetto]</Segnaposto>
        {MODALITA && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
            <caption className="source-note" style={{ textAlign: "left", paddingBottom: 6 }}>
              {ULTIMO.anno}, per modalità. Quote sui casi definiti di ciascuna modalità.
            </caption>
            <thead>
              <tr>
                {["Modalità", "Franchigia", "Rigetto", "Aperte sul totale"].map((h) => (
                  <th key={h} scope="col" style={{ textAlign: "left", padding: "6px 8px", borderBottom: "1px solid var(--color-divider)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Occasione di lavoro", MODALITA.lavoro],
                  ["In itinere", MODALITA.itinere],
                ] as const
              ).map(([nome, r]) => (
                <tr key={nome}>
                  <th scope="row" style={{ textAlign: "left", padding: "6px 8px", fontWeight: 600 }}>{nome}</th>
                  <td style={{ padding: "6px 8px" }}>{decimale(r.quotaFranchigia, 1)}%</td>
                  <td style={{ padding: "6px 8px" }}>{decimale(r.rigetto, 1)}%</td>
                  <td style={{ padding: "6px 8px" }}>{decimale(r.quotaAperte, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Segnaposto>[TESTO CCO — il divario lavoro/itinere: dati, non interpretazione]</Segnaposto>
      </Sezione>

      <Sezione titolo="Chi aspetta: l'istruttoria">
        <Segnaposto>[TESTO CCO — l&apos;arretrato abbassa il tasso senza cambiare il merito]</Segnaposto>
        <p style={{ margin: 0, fontSize: "0.9375rem" }}>
          {ULTIMO.anno}: {mille(ULTIMO.istruttoria)} pratiche ancora aperte a fine anno, il{" "}
          {decimale(ULTIMO.quotaAperte, 1)}% del totale. Il riconoscimento sui casi definiti è{" "}
          {decimale(quota(ULTIMO.positivi, ULTIMO.definiti), 1)}%, sul totale{" "}
          {decimale(quota(ULTIMO.positivi, ULTIMO.totale), 1)}%. La differenza è il tempo, non il merito.
        </p>
      </Sezione>

      <Sezione titolo="Dove si respinge di più">
        <Segnaposto>[TESTO CCO — cautela sui numeri piccoli, e il legame con la franchigia]</Segnaposto>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
          <caption className="source-note" style={{ textAlign: "left", paddingBottom: 6 }}>
            {ULTIMO.anno}, regioni ordinate per rigetto sui casi definiti. Tra parentesi le denunce dell&apos;anno.
          </caption>
          <thead>
            <tr>
              {["Regione", "Rigetto", "Franchigia", "Aperte", "Denunce"].map((h) => (
                <th key={h} scope="col" style={{ textAlign: "left", padding: "6px 8px", borderBottom: "1px solid var(--color-divider)" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {REGIONI.map((r) => (
              <tr key={r.codice}>
                <th scope="row" style={{ textAlign: "left", padding: "6px 8px", fontWeight: 600 }}>{r.nome}</th>
                <td style={{ padding: "6px 8px" }}>{decimale(r.rigetto, 1)}%</td>
                <td style={{ padding: "6px 8px" }}>{decimale(r.quotaFranchigia, 1)}%</td>
                <td style={{ padding: "6px 8px" }}>{decimale(r.quotaAperte, 1)}%</td>
                <td style={{ padding: "6px 8px" }}>{mille(r.totale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Segnaposto>[TESTO CCO — cosa si può e non si può dire leggendo questa tabella]</Segnaposto>
      </Sezione>

      <Sezione titolo="Riconosciuto non significa pagato">
        <Segnaposto>[TESTO CCO — esito amministrativo contro denaro]</Segnaposto>
      </Sezione>

      <Sezione titolo="Cosa non dice">
        <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: 6, fontSize: "0.9375rem" }}>
          <li>La denuncia è un atto amministrativo, non una misura epidemiologica: riflette chi denuncia, non solo chi si infortuna.</li>
          <li>L&apos;esito non misura la gravità clinica: un caso riconosciuto può chiudersi senza indennizzo.</li>
          <li>La franchigia è una soglia legale, non un rigetto mascherato.</li>
          <li>L&apos;istruttoria è tempo, non merito: una quota alta di pratiche aperte abbassa il tasso di riconoscimento.</li>
          <li>La fonte non pubblica il tempo di definizione della pratica, né il motivo del rigetto: il codice N non è motivato.</li>
          <li>La franchigia è dentro il totale delle denunce: i numeri di questa pagina si sommano con quelli della home.</li>
        </ul>
      </Sezione>

      <p className="source-note">
        Fonte: INAIL open data, denunce di infortunio (DefinizioneAmministrativa P/N/F/I), estrazione novembre
        2026; serie storica 2014-2025 e microdati 2020-2026. Periodo di questa pagina: {SERIE[0].anno}-
        {ULTIMO.anno}.
      </p>
    </div>
  );
}
