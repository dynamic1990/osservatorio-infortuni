import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import Link from "next/link";
import { InfoModalButton } from "@/components/ui/info-modal";
import { mille, decimale } from "@/components/home/format-home";
import { PALETTE } from "@/lib/palette";
import {
  esitiPerModalita,
  esitiPerRegione,
  serieNazionale,
  totaleUfficiale,
  ultimoAnno,
} from "@/lib/riconoscimento";

// BOZZA. Il testo e' del CCO: qui ci sono i numeri, la struttura e i grafici.
// Ogni blocco di prosa e' marcato [TESTO CCO].
// Prima di pubblicare: aggiungere la pagina all'elenco REPORT di
// src/app/report/page.tsx e avere il testo del CCO.

export const metadata: Metadata = metaPagina({
  percorso: "/report/il-riconoscimento",
  titolo: "Denunce e riconoscimenti INAIL: cosa succede dopo la denuncia",
  descrizione:
    "Cosa succede a una denuncia di infortunio: riconosciute, respinte, in franchigia e ancora in istruttoria, 2021-2025, con i dati INAIL per regione.",
  tipo: "article",
});

const SERIE = serieNazionale();
const ULTIMO = ultimoAnno();
const MODALITA = esitiPerModalita(ULTIMO.anno);
const REGIONI = esitiPerRegione(ULTIMO.anno);
const UFFICIALE = totaleUfficiale(ULTIMO.anno) ?? ULTIMO.totale;

const ESITI = [
  { chiave: "positivi", nome: "Riconosciute", colore: PALETTE[0] },
  { chiave: "franchigia", nome: "Franchigia (≤ 3 giorni)", colore: PALETTE[1] },
  { chiave: "negativi", nome: "Respinte", colore: PALETTE[4] },
  { chiave: "istruttoria", nome: "In istruttoria", colore: PALETTE[2] },
] as const;

const quota = (parte: number, intero: number) => (intero > 0 ? (parte / intero) * 100 : 0);

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "grid", gap: "var(--space-2)" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

function Bozza({ children }: { children: React.ReactNode }) {
  return <p className="source-note" style={{ borderLeft: "3px solid var(--color-accent)", paddingLeft: "var(--space-3)" }}>[TESTO CCO] {children}</p>;
}

export default function RiconoscimentoPage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <article style={{ display: "grid", gap: "var(--space-6)" }}>
        <header className="report-hero">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-3)" }}>
            <div>
              <p className="eyebrow" style={{ margin: 0 }}>REPORT · ESITI DELLE DENUNCE</p>
              <h1>Che fine fa una denuncia di infortunio</h1>
              <p className="report-meta">
                <strong style={{ color: "var(--color-text-soft)" }}>Ultimo aggiornamento:</strong>{" "}
                <time dateTime="2026-12-17">17 dicembre 2026</time>. Fonte: INAIL open data, denunce di
                infortunio con esito amministrativo, 2021-2025.
              </p>
            </div>
            <InfoModalButton>
              <section className="modal-section">
                <h3 className="modal-section-title">1. Fonti dei dati</h3>
                <p className="modal-text">
                  INAIL open data, denunce di infortunio con la colonna dell&apos;esito amministrativo
                  (positivo, negativo, franchigia, in istruttoria), periodo 2021-2025. La tabella per
                  regione viene dal dataset multidimensionale, stessa estrazione INAIL, perimetro diverso.
                </p>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">2. Metodo e perimetro</h3>
                <ul className="modal-list">
                  <li><strong>Rigetto:</strong> negativi sui casi definiti (positivi + negativi + franchigia). Le pratiche ancora aperte restano fuori, perché sono tempo e non merito.</li>
                  <li><strong>Franchigia:</strong> pratica chiusa e riconosciuta senza indennizzo per costruzione, assenza fino a 3 giorni (art. 54 D.Lgs. 81/2008). Sta dentro il totale delle denunce.</li>
                  <li><strong>Chiusura del conto:</strong> positivi + negativi + franchigia + istruttoria coincide, all&apos;unità, con il totale denunce della serie storica ufficiale in ognuno dei cinque anni.</li>
                </ul>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">3. Limitazioni</h3>
                <p className="modal-text">
                  L&apos;esito è amministrativo e non misura la gravità clinica; il codice del rigetto non
                  è motivato nella fonte; la quota di pratiche aperte nell&apos;anno in corso è più alta che
                  negli anni chiusi. Metodo completo in <Link href="/fonti">Fonti e metodo</Link>.
                </p>
              </section>
            </InfoModalButton>
          </div>
        </header>

        <section className="answer-box" aria-labelledby="risposta-diretta">
          <h2 id="risposta-diretta">Cosa succede a una denuncia di infortunio?</h2>
          <Bozza>risposta diretta in tre o quattro frasi, con il numero dell&apos;anno in apertura.</Bozza>
          <p style={{ margin: "var(--space-4) 0 0", fontSize: "1.12rem", lineHeight: 1.6 }}>
            Nel <strong>{ULTIMO.anno}</strong> le denunce sono state <strong>{mille(ULTIMO.totale)}</strong>:
            il <strong>{decimale(quota(ULTIMO.positivi, ULTIMO.totale), 1)}%</strong> riconosciute, il{" "}
            <strong>{decimale(quota(ULTIMO.franchigia, ULTIMO.totale), 1)}%</strong> chiuse in franchigia, il{" "}
            <strong>{decimale(quota(ULTIMO.negativi, ULTIMO.totale), 1)}%</strong> respinte e il{" "}
            <strong>{decimale(ULTIMO.quotaAperte, 1)}%</strong> ancora in istruttoria a fine anno.
          </p>
        </section>

        <section className="brief" aria-labelledby="in-breve">
          <h2 id="in-breve">In breve</h2>
          <ul>
            <li>{mille(ULTIMO.totale)} denunce nel {ULTIMO.anno}, {mille(UFFICIALE)} nella serie ufficiale: il conto chiude all&apos;unità</li>
            <li>Rigetto sui casi definiti: {decimale(ULTIMO.rigetto, 1)}% nel {ULTIMO.anno}</li>
            <li>Franchigia: {decimale(ULTIMO.quotaFranchigia, 1)}% dei casi definiti, dentro il totale</li>
            <li>Pratiche aperte: {mille(ULTIMO.istruttoria)} ({decimale(ULTIMO.quotaAperte, 1)}% del totale)</li>
            {MODALITA && (
              <li>
                Rigetto {decimale(MODALITA.itinere.rigetto, 1)}% in itinere contro{" "}
                {decimale(MODALITA.lavoro.rigetto, 1)}% in occasione di lavoro
              </li>
            )}
            <li>Periodo: {SERIE[0].anno}-{ULTIMO.anno}, cinque anni</li>
          </ul>
        </section>

        <Section title={`Che fine fanno le ${mille(ULTIMO.totale)} denunce del ${ULTIMO.anno}`}>
          <figure style={{ margin: 0, display: "grid", gap: "var(--space-3)" }}>
            <div
              role="img"
              aria-label={`Esiti ${ULTIMO.anno}: ${ESITI.map((e) => `${e.nome} ${decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%`).join(", ")}`}
              style={{ display: "flex", width: "100%", height: 64, borderRadius: 4, overflow: "hidden", border: "1px solid var(--color-divider)" }}
            >
              {ESITI.map((e) => (
                <div key={e.chiave} style={{ width: `${quota(ULTIMO[e.chiave], ULTIMO.totale)}%`, background: e.colore }} />
              ))}
            </div>
            <figcaption style={{ display: "grid", gap: 4 }}>
              {ESITI.map((e) => (
                <div key={e.chiave} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span aria-hidden="true" style={{ width: 10, height: 10, background: e.colore, display: "inline-block" }} />
                  <span style={{ fontSize: "0.875rem" }}>{e.nome}</span>
                  <strong style={{ fontSize: "0.875rem", marginLeft: "auto" }}>
                    {mille(ULTIMO[e.chiave])} · {decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%
                  </strong>
                </div>
              ))}
            </figcaption>
          </figure>
          <Bozza>cosa mostra il grafico, in tre righe.</Bozza>
        </Section>

        <Section title="Quanto pesa il rigetto">
          <Bozza>la definizione: negativi sui casi definiti, e perché le aperte restano fuori.</Bozza>
          <table className="report-table">
            <caption>Rigetto = negativi sui casi definiti (positivi + negativi + franchigia).</caption>
            <thead>
              <tr><th scope="col">Anno</th><th scope="col">Definiti</th><th scope="col">Rigetto</th><th scope="col">Franchigia</th><th scope="col">Aperte sul totale</th></tr>
            </thead>
            <tbody>
              {SERIE.map((r) => (
                <tr key={r.anno}>
                  <th scope="row">{r.anno}</th>
                  <td>{mille(r.definiti)}</td>
                  <td>{decimale(r.rigetto, 1)}%</td>
                  <td>{decimale(r.quotaFranchigia, 1)}%</td>
                  <td>{decimale(r.quotaAperte, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="La franchigia: gli infortuni che non indennizzano">
          <Bozza>franchigia legale (art. 54 D.Lgs. 81/2008), non è un rigetto.</Bozza>
          {MODALITA && (
            <table className="report-table">
              <caption>{ULTIMO.anno}, per modalità. Quote sui casi definiti di ciascuna modalità.</caption>
              <thead>
                <tr><th scope="col">Modalità</th><th scope="col">Franchigia</th><th scope="col">Rigetto</th><th scope="col">Aperte sul totale</th></tr>
              </thead>
              <tbody>
                {([["Occasione di lavoro", MODALITA.lavoro], ["In itinere", MODALITA.itinere]] as const).map(([nome, r]) => (
                  <tr key={nome}>
                    <th scope="row">{nome}</th>
                    <td>{decimale(r.quotaFranchigia, 1)}%</td>
                    <td>{decimale(r.rigetto, 1)}%</td>
                    <td>{decimale(r.quotaAperte, 1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Bozza>il divario tra lavoro e itinere: dati, non interpretazione.</Bozza>
        </Section>

        <Section title="Chi aspetta: l&#39;istruttoria">
          <Bozza>l&apos;arretrato abbassa il tasso senza cambiare il merito.</Bozza>
          <p style={{ margin: 0 }}>
            {ULTIMO.anno}: {mille(ULTIMO.istruttoria)} pratiche ancora aperte a fine anno, il{" "}
            {decimale(ULTIMO.quotaAperte, 1)}% del totale. Il riconoscimento sui casi definiti è{" "}
            {decimale(quota(ULTIMO.positivi, ULTIMO.definiti), 1)}%, sul totale{" "}
            {decimale(quota(ULTIMO.positivi, ULTIMO.totale), 1)}%. La differenza è il tempo, non il merito.
          </p>
        </Section>

        <Section title="Dove si respinge di più">
          <Bozza>cautela sui numeri piccoli, e il legame con la franchigia.</Bozza>
          <table className="report-table">
            <caption>
              {ULTIMO.anno}, regioni ordinate per rigetto sui casi definiti. Questa tabella viene dal dataset
              multidimensionale, seconda fonte rispetto al resto della pagina: stessa estrazione INAIL,
              perimetro diverso, quindi i totali regionali si leggono qui e non si sommano alle cifre nazionali.
            </caption>
            <thead>
              <tr><th scope="col">Regione</th><th scope="col">Rigetto</th><th scope="col">Franchigia</th><th scope="col">Aperte</th><th scope="col">Denunce</th></tr>
            </thead>
            <tbody>
              {REGIONI.map((r) => (
                <tr key={r.codice}>
                  <th scope="row">{r.nome}</th>
                  <td>{decimale(r.rigetto, 1)}%</td>
                  <td>{decimale(r.quotaFranchigia, 1)}%</td>
                  <td>{decimale(r.quotaAperte, 1)}%</td>
                  <td>{mille(r.totale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Bozza>cosa si può e non si può dire leggendo questa tabella.</Bozza>
        </Section>

        <Section title="Riconosciuto non significa pagato">
          <Bozza>esito amministrativo contro denaro.</Bozza>
        </Section>

        <Section title="Cosa non dice">
          <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: 6 }}>
            <li>La denuncia è un atto amministrativo, non una misura epidemiologica: riflette chi denuncia, non solo chi si infortuna.</li>
            <li>L&apos;esito non misura la gravità clinica: un caso riconosciuto può chiudersi senza indennizzo.</li>
            <li>La franchigia è una soglia legale, non un rigetto mascherato.</li>
            <li>L&apos;istruttoria è tempo, non merito: una quota alta di pratiche aperte abbassa il tasso di riconoscimento.</li>
            <li>La fonte non pubblica il motivo del rigetto: il codice non è motivato.</li>
          </ul>
        </Section>

        <p className="source-note">
          Fonte: INAIL open data, denunce di infortunio con esito amministrativo, estrazione novembre 2026.
          Periodo di questa pagina: {SERIE[0].anno}-{ULTIMO.anno} dagli approfondimenti, che è la fonte di tutti
          i numeri nazionali e delle quote; la tabella per regione viene dal dataset multidimensionale, stesso
          periodo letto per regione. La serie storica 2014-2025 serve solo al controllo che il conto chiuda sul
          totale ufficiale. Metodo completo nella pagina <Link href="/fonti">Fonti e metodo</Link>.
        </p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articoloReport({
              percorso: "/report/il-riconoscimento",
              titolo: "Che fine fa una denuncia di infortunio",
              descrizione:
                "Esiti amministrativi delle denunce INAIL 2021-2025: riconosciute, respinte, franchigia e istruttoria, con tabella per regione.",
              dataModifica: "2026-12-17",
            }),
            briciole("/report/il-riconoscimento", "Che fine fa una denuncia di infortunio"),
          ]),
        }}
      />
    </div>
  );
}
