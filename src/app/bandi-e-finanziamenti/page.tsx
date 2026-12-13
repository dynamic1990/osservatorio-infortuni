import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { AGGIORNATO_AL, BANDI_PREVENZIONE, type BandoPrevenzione, type StatoBando } from "@/data/bandi-prevenzione";
import { InfoModalButton } from "@/components/ui/info-modal";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/bandi-e-finanziamenti",
  titolo: "Bandi e Finanziamenti per la Prevenzione",
  descrizione:
    "Raccolta curata dei bandi e finanziamenti per le imprese che investono in prevenzione e sicurezza sul lavoro: INAIL ISI, fondi interprofessionali, Regioni. Scadenze, importi e link ufficiali.",
  tipo: "website",
});

// Lo stato e' un'informazione, non un allarme: si legge come testo colorato
// con un quadratino davanti. Prima era una pastiglia piena, e una pastiglia
// rossa "APERTO" gridava piu' del titolo del bando.
const STATO_STYLE: Record<StatoBando, { color: string }> = {
  Aperto: { color: "var(--color-accent)" },
  "In scadenza": { color: "var(--color-warning)" },
  "Prossima apertura": { color: "var(--color-secondary)" },
  Chiuso: { color: "var(--color-text-muted)" },
  "Da verificare": { color: "var(--color-text-muted)" },
};

function BandoCard({ bando }: { bando: BandoPrevenzione }) {
  const stato = STATO_STYLE[bando.stato];
  return (
    <article className="doc-section" style={{ display: "grid", gap: "var(--space-2)", paddingTop: "18px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <span className="page-kpi-label">
          {bando.ente} &middot; {bando.regione}
        </span>
        <span className="bando-stato" style={{ color: stato.color }}>
          <span aria-hidden="true" className="bando-stato-dot" style={{ background: stato.color }} />
          {bando.stato}
        </span>
      </div>
      <h3 style={{ margin: 0 }}>{bando.titolo}</h3>
      <p style={{ color: "var(--color-text-soft)", margin: 0, fontSize: "0.9375rem", lineHeight: 1.65 }}>{bando.descrizione}</p>
      {(bando.dotazione || bando.contributo) && (
        <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "var(--space-1) var(--space-3)", margin: 0, fontSize: "0.9375rem" }}>
          {bando.dotazione && (
            <>
              <dt style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)" }}>Dotazione</dt>
              <dd style={{ margin: 0 }}>{bando.dotazione}</dd>
            </>
          )}
          {bando.contributo && (
            <>
              <dt style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)" }}>Contributo</dt>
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
        style={{ justifySelf: "start", fontWeight: 500, fontSize: "0.875rem" }}
      >
        Vai al bando ufficiale &rarr;
      </a>
    </article>
  );
}

export default function BandiPrevenzionePage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/bandi-e-finanziamenti", "Bandi e finanziamenti")) }}
      />
      <PageHero
        eyebrow="Opportunità per le imprese · INAIL · Fondi · Regioni"
        titolo="Bandi e finanziamenti per la prevenzione"
        lede="INAIL, fondi interprofessionali e Regioni finanziano la prevenzione ogni anno. Qui trovi i bandi con scadenza e importo, verificati sulle pagine degli enti che erogano i contributi."
        meta={<span>Aggiornato al {AGGIORNATO_AL}</span>}
        azioni={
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
        }
      />

      <section className="doc-section" aria-label="Elenco bandi attivi" id="bandi-in-evidenza">
        <div className="doc-section-head">
          <h2>Bandi in evidenza</h2>
          <p>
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