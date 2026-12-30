import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { IconExternalLink } from "@/components/ui/icone";
import { listSources } from "@/lib/sources";
import { getSourceStatus } from "@/lib/source-status";
import { PageHero } from "@/components/ui/page-hero";
import { ScaricaDati } from "@/components/ui/scarica-dati";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import { NotaGrafico } from "@/components/charts/nota-grafico";
import artifactRegistry from "../../../scripts/ci/generated-artifacts.json";

export const metadata: Metadata = metaPagina({
  percorso: "/fonti",
  titolo: "Fonti",
  descrizione:
    "Fonti, stato, freschezza e metodologia di Osservatorio Infortuni.",
  tipo: "website",
});

export default function FontiPage() {
  const fonti = listSources();
  const attive = fonti.filter((fonte) => fonte.status === "active").length;
  const pianificate = fonti.filter((fonte) => fonte.status === "planned").length;

  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/fonti", "Fonti e metodo")) }}
      />
      <PageHero
        eyebrow="Registro delle fonti · Open Data"
        titolo="Fonti"
        lede="Ogni cifra del sito viene da un file datato e verificato. Qui trovi l'elenco completo: chi pubblica il dato, con che cadenza, e a che punto è l'integrazione."
        meta={
          <>
            <span>INAIL · INL · ISTAT · Eurostat</span>
            <span>Snapshot verificati con SHA-256</span>
          </>
        }
        kpi={[
          { etichetta: "Fonti attive", valore: String(attive), nota: "con integrazione nel sito" },
          { etichetta: "In pianificazione", valore: String(pianificate), nota: "non ancora pubblicate" },
          {
            etichetta: "Artifact verificati",
            valore: String(artifactRegistry.artifacts.length),
            nota: "snapshot controllati",
          },
        ]}
      />

      {/* La distinzione che più spesso viene fraintesa: attiva non significa
          in tempo reale. Sta prima dell'elenco, perché è la chiave di lettura
          di tutto quello che segue. */}
      <aside
        className="doc-section"
        style={{ paddingTop: "20px" }}
        aria-label="Come leggere questo registro"
      >
        <p className="prose" style={{ margin: 0, color: "var(--color-text-soft)", fontSize: "0.9375rem" }}>
          <strong style={{ color: "var(--color-text)" }}>Come leggere questo registro.</strong>{" "}
          Una fonte attiva non significa che il dato sia aggiornato in tempo reale. Le pagine
          pubblicano snapshot verificati; data di riferimento, data di estrazione e limiti restano
          distinti. I controlli automatici bloccano la pubblicazione se gli artifact cambiano in modo
          inatteso.
        </p>
      </aside>

      {fonti.map((fonte) => {
        const status = getSourceStatus(fonte.id);
        const attiva = fonte.status === "active";
        return (
          <section className="doc-section" key={fonte.id} aria-label={fonte.area}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "var(--space-4)",
                flexWrap: "wrap",
                marginBottom: "var(--space-3)",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "1.0625rem",
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {fonte.area}
                </h2>
                <div style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                  {fonte.owner}
                </div>
              </div>
              {/* Stato: testo colorato, non una pastiglia. Il colore da solo
                  non basta, quindi l'etichetta resta scritta per esteso. */}
              <span
                style={{
                  fontFamily: "var(--font-numeric)",
                  fontSize: "var(--text-xs)",
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                  color: attiva ? "var(--color-success)" : "var(--color-warning)",
                  whiteSpace: "nowrap",
                }}
              >
                {status?.label ?? (attiva ? "Integrata" : "In pianificazione")}
              </span>
            </div>

            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "var(--space-3) var(--space-5)",
                margin: 0,
                paddingTop: "var(--space-3)",
                borderTop: "1px solid var(--color-divider)",
              }}
            >
              {[
                { t: "Formato", d: fonte.format },
                { t: "Cadenza", d: fonte.frequency },
                { t: "Copertura", d: fonte.coverage },
                ...(status ? [{ t: "Periodo pubblicato", d: status.period }] : []),
                ...(status ? [{ t: "Freschezza", d: status.freshness }] : []),
              ].map((voce) => (
                <div key={voce.t}>
                  <dt
                    style={{
                      fontFamily: "var(--font-numeric)",
                      fontSize: "var(--text-xs)",
                      letterSpacing: "0.09em",
                      textTransform: "uppercase",
                      color: "var(--color-text-muted)",
                      marginBottom: 2,
                    }}
                  >
                    {voce.t}
                  </dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.5 }}>{voce.d}</dd>
                </div>
              ))}
            </dl>

            {(fonte.notes || status?.note) && (
              <div className="prose" style={{ marginTop: "var(--space-3)" }}>
                {fonte.notes && <p style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "var(--color-text-soft)" }}>{fonte.notes}</p>}
                {status?.note && <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--color-text-soft)" }}>{status.note}</p>}
              </div>
            )}

            <div style={{ marginTop: "var(--space-3)", display: "flex", gap: "var(--space-4)", flexWrap: "wrap", fontSize: "0.875rem" }}>
              <a href={fonte.landingUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                Pagina del dataset <IconExternalLink aria-hidden="true" size={14} strokeWidth={1.8} />
              </a>
              <a href={fonte.apiUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                Endpoint API <IconExternalLink aria-hidden="true" size={14} strokeWidth={1.8} />
              </a>
            </div>
          </section>
        );
      })}

      {/* Il download sta qui e non in fondo a ogni pagina tematica: un CSV si
          legge per quello che e' solo se accanto c'e' la scheda della fonte
          che lo produce. In coda a tre pagine diverse era lo stesso elenco
          ripetuto, senza il contesto per decidere se scaricarlo. */}
      <section className="doc-section" id="scarica" aria-label="Scarica i dati">
        <h2 style={{ margin: 0, fontSize: "1.0625rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
          Scarica i dati
        </h2>
        <div style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem", marginBottom: "var(--space-3)" }}>
          Serie complete in CSV, le stesse che alimentano i grafici
        </div>
        <ScaricaDati cosa="le serie complete" />
      </section>

      {/* Le formule stanno qui, non sotto ogni grafico. Sotto un grafico una
          formula occupa spazio che il lettore paga a ogni visita, anche
          quando non gli serve: la chiede una volta su venti. Qui invece e'
          raggiungibile da tutte le pagine con un link, ed e' il posto in cui
          chi controlla un numero si aspetta di trovarla. */}
      <section className="doc-section" id="metodo" aria-label="Come sono calcolati gli indicatori">
        <h2 style={{ margin: 0, fontSize: "1.0625rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
          Come sono calcolati gli indicatori
        </h2>
        <div style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem", marginBottom: "var(--space-3)" }}>
          Le formule degli indicatori che compaiono nelle pagine
        </div>

        <NotaGrafico titolo="Tasso di incidenza, letalità e giornate perse" aperta>
          <p>
            <strong>Tasso di incidenza</strong> = (infortuni / occupati residenti) × 1.000. Il
            denominatore sono gli occupati 15-64 anni da Eurostat/ISTAT{" "}
            <code>lfst_r_lfe2emp</code>: non solo gli assicurati INAIL, quindi il tasso non va
            letto come una probabilità individuale. Il valore 2025 usato nei tassi è{" "}
            <strong>23.251.200</strong>; il dataset multidimensionale INAIL riporta{" "}
            <strong>23.251.400</strong>, una differenza di 200 unità tra due estrazioni della stessa
            fonte che non sposta i tassi oltre il secondo decimale.
          </p>
          <p>
            <strong>Letalità</strong> = (infortuni mortali / infortuni denunciati) × 100. Misura
            quanto è grave ciò che viene denunciato, non quanto è rischioso lavorare: una regione
            che denuncia poco può avere letalità alta senza avere più morti.
          </p>
          <p>
            <strong>Durata media per caso</strong> = giornate di inabilità indennizzate / casi con
            giornate indennizzate (&gt; 0). La franchigia legale (assenza fino a 3 giorni) vale zero
            giornate per costruzione.
          </p>
          <p>
            <strong>Giornate perse ogni 1.000 occupati</strong> = (giornate indennizzate / occupati)
            × 1.000. È un indice di impatto sul territorio, non di gravità per evento: un territorio
            con molti infortuni brevi può avere un valore alto e una letalità bassa.
          </p>
        </NotaGrafico>

        <NotaGrafico titolo="Giornate perse: perché il 2025 è un minimo">
          <p>
            Le denunce si consolidano nel tempo. Un anno recente ha più pratiche in istruttoria, e le
            giornate di chi non è ancora stato definito non sono contate da nessuna parte: la serie
            grezza mostra quindi un calo che in parte non esiste.
          </p>
          <p>
            <strong>Stima a pratica chiusa</strong> = giornate osservate + casi in istruttoria ×
            durata media dei casi già definiti nello stesso anno. Il metodo è misurato, non
            dichiarato: confrontando due rilevazioni dello stesso anno (31/10/2025 e 30/04/2026) si
            vede che il consolidamento ha due componenti, la chiusura delle pratiche aperte e le
            rettifiche sui casi già definiti, e che la stima copre solo la prima. L&apos;errore in
            aggregato resta sotto l&apos;1% sul 2023 e il 2024.
          </p>
          <p>
            <strong>Giorni di prognosi:</strong> non ci sono. L&apos;open data INAIL espone solo le
            giornate indennizzate a pratica chiusa (campo <code>GiorniIndennizzati</code>), non i
            giorni di prognosi della prima certificazione medica. Un indicatore di prognosi media
            iniziale non è calcolabile da questa fonte.
          </p>
        </NotaGrafico>
      </section>

      <LinkCorrelati pagina="fonti" />
    </div>
  );
}
