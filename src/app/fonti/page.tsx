import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { IconExternalLink } from "@tabler/icons-react";
import { listSources } from "@/lib/sources";
import { getSourceStatus } from "@/lib/source-status";
import { PageHero } from "@/components/ui/page-hero";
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
    </div>
  );
}
