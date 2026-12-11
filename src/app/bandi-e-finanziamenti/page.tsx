import type { Metadata } from "next";
import { AGGIORNATO_AL, BANDI_PREVENZIONE, type BandoPrevenzione, type StatoBando } from "@/data/bandi-prevenzione";
import { InfoModalButton } from "@/components/ui/info-modal";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Bandi e Finanziamenti per la Prevenzione | Osservatorio Infortuni sul Lavoro",
  description:
    "Raccolta curata dei bandi e finanziamenti per le imprese che investono in prevenzione e sicurezza sul lavoro: INAIL ISI, fondi interprofessionali, Regioni. Scadenze, importi e link ufficiali.",
  alternates: { canonical: "/bandi-e-finanziamenti" },
};

const STATO_STYLE: Record<StatoBando, { background: string; color: string }> = {
  Aperto: { background: "var(--color-accent)", color: "var(--color-raised)" },
  "In scadenza": { background: "var(--color-accent)", color: "var(--color-raised)" },
  "Prossima apertura": { background: "var(--color-divider)", color: "var(--color-text)" },
  Chiuso: { background: "var(--color-divider)", color: "var(--color-text-muted)" },
  "Da verificare": { background: "var(--color-surface)", color: "var(--color-text-muted)" },
};

function BandoCard({ bando }: { bando: BandoPrevenzione }) {
  const stato = STATO_STYLE[bando.stato];
  return (
    <article className="card" style={{ display: "grid", gap: "var(--space-2)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: "0.875rem",
            color: "var(--color-text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {bando.ente} &middot; {bando.regione}
        </span>
        <span
          style={{
            background: stato.background,
            color: stato.color,
            fontSize: "0.8125rem",
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: "4px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {bando.stato}
        </span>
      </div>
      <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, letterSpacing: "-0.01em" }}>{bando.titolo}</h3>
      <p style={{ color: "var(--color-text-soft)", margin: 0, fontSize: "1rem" }}>{bando.descrizione}</p>
      {(bando.dotazione || bando.contributo) && (
        <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "var(--space-1) var(--space-3)", margin: 0, fontSize: "0.9375rem" }}>
          {bando.dotazione && (
            <>
              <dt style={{ fontWeight: 700, color: "var(--color-text-muted)" }}>Dotazione</dt>
              <dd style={{ margin: 0 }}>{bando.dotazione}</dd>
            </>
          )}
          {bando.contributo && (
            <>
              <dt style={{ fontWeight: 700, color: "var(--color-text-muted)" }}>Contributo</dt>
              <dd style={{ margin: 0 }}>{bando.contributo}</dd>
            </>
          )}
        </dl>
      )}
      {bando.scadenzaLabel && (
        <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--color-text)" }}>
          <strong>Scadenza:</strong> {bando.scadenzaLabel}
        </p>
      )}
      {bando.note && <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{bando.note}</p>}
      <a
        href={bando.link}
        target="_blank"
        rel="noopener noreferrer"
        style={{ justifySelf: "start", fontWeight: 700, fontSize: "0.9375rem", textDecoration: "underline" }}
      >
        Vai al bando ufficiale &rarr;
      </a>
    </article>
  );
}

export default function BandiPrevenzionePage() {
  return (
    <div className="container" style={{ display: "grid", gap: "var(--space-6)", paddingTop: "var(--space-2)" }}>
      <header
        style={{
          background: "var(--color-raised)",
          border: "1px solid var(--color-divider)",
          padding: "var(--space-6)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-3)", marginBottom: "var(--space-2)" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
              <span
                style={{
                  background: "var(--color-accent)",
                  color: "var(--color-raised)",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "4px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Opportunità per le imprese
              </span>
              <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                INAIL &middot; Fondi interprofessionali &middot; Regioni
              </span>
            </div>
            <h1 style={{ fontSize: "1.85rem", fontWeight: 700, margin: "0 0 var(--space-1)", letterSpacing: "-0.02em" }}>
              Bandi e Finanziamenti per la Prevenzione
            </h1>
            <p style={{ color: "var(--color-text-soft)", margin: 0, fontSize: "1rem", lineHeight: 1.6 }}>
              Ogni anno lo Stato e gli enti previdenziali mettono a disposizione delle imprese risorse
              significative per investire in salute e sicurezza. Questo raccoglitore tiene traccia dei bandi
              aperti, delle scadenze e degli importi, a partire dalle fonti che erogano davvero i contributi.
            </p>
            <div style={{ marginTop: "var(--space-2)", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              Aggiornato al {AGGIORNATO_AL}
            </div>
          </div>
          <InfoModalButton>
            <section className="modal-section">
              <h3 className="modal-section-title">1. Fonti e verifica</h3>
              <p className="modal-text">I bandi sono raccolti e verificati a mano sulle fonti ufficiali degli enti (INAIL ISI, fondi interprofessionali, Regioni). Le condizioni di ciascun bando cambiano spesso: prima di presentare una domanda verificare sempre i dettagli sul portale dell&apos;ente che emette il bando.</p>
            </section>
            <section className="modal-section">
              <h3 className="modal-section-title">2. Stati dei bandi</h3>
              <ul className="modal-list">
                <li><strong>Aperto / In scadenza:</strong> finestra di presentazione attiva, da controllare per eventuali proroghe.</li>
                <li><strong>Prossima apertura:</strong> bando annunciato, non ancora presentabile.</li>
                <li><strong>Chiuso:</strong> finestra di presentazione terminata; la scheda resta come riferimento per la prossima edizione.</li>
                <li><strong>Da verificare:</strong> scadenza o condizioni da controllare sul portale ufficiale.</li>
              </ul>
            </section>
            <section className="modal-section">
              <h3 className="modal-section-title">3. Disclaimer</h3>
              <p className="modal-text">Il raccoglitore ha scopo informativo e non sostituisce i testi ufficiali dei bandi. La partecipazione a un bando richiede la lettura integrale dell&apos;avviso e della documentazione allegata sul sito dell&apos;ente erogatore.</p>
            </section>
          </InfoModalButton>
        </div>
      </header>

      <section className="card" aria-label="Elenco bandi attivi" id="bandi-in-evidenza" style={{ padding: "var(--space-3)" }}>
        <div className="card-header">
          <h2 className="card-title">Bandi in evidenza</h2>
          <p className="card-desc">
            INAIL e i fondi interprofessionali coprono la maggior parte delle risorse disponibili; le Regioni
            aggiungono misure locali. Lo stato di ogni bando è indicato nella scheda; i dettagli sul metodo sono nel pulsante in alto.
          </p>
        </div>
        <div style={{ display: "grid", gap: "var(--space-4)" }}>
          {BANDI_PREVENZIONE.map((bando) => (
            <BandoCard key={bando.id} bando={bando} />
          ))}
        </div>
      </section>

    </div>
  );
}