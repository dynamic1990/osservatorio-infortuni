import type { Metadata } from "next";
import Link from "next/link";

// Riferimento interno dei token. Prima questa pagina mostrava una palette
// (ds-primary #032f50, ds-accent #de0d1a) che nel sito non esiste piu': chi
// la apriva vedeva un sistema che non era quello del codice. Un documento di
// design che non corrisponde al CSS e' peggio di nessun documento, perche'
// qualcuno lo prendera' per buono.
//
// Qui i valori sono letti dai token effettivi in design-system.css. Se cambi
// un token la, aggiorna questa tabella: e' l'unico posto dove i due lati si
// incontrano.

export const metadata: Metadata = {
  title: "Design system · riferimento interno",
  robots: { index: false, follow: false },
};

type Swatch = { nome: string; token: string; hex: string; nota?: string; scuro?: boolean };
type TypeRow = { ruolo: string; famiglia: string; size: string; weight: number; uso: string };

const SUPERFICI: Swatch[] = [
  { nome: "Canvas", token: "--color-bg", hex: "#ffffff", nota: "fondo pagina" },
  { nome: "Carta calda", token: "--color-surface", hex: "#f9f7f4", nota: "fasce di prova" },
  { nome: "Pietra", token: "--color-surface-2", hex: "#eeede9", nota: "filtri a riposo" },
  { nome: "Navy profondo", token: "--color-navy-deep", hex: "#0b2026", nota: "unico blocco scuro della home", scuro: true },
  { nome: "Navy pannello", token: "--color-navy-panel", hex: "#143d4a", nota: "separatori su navy", scuro: true },
];

const INCHIOSTRO: Swatch[] = [
  { nome: "Inchiostro", token: "--color-text", hex: "#1b3139" },
  { nome: "Corpo", token: "--color-text-soft", hex: "#5a6f77" },
  { nome: "Didascalia", token: "--color-text-muted", hex: "#5a6f77" },
  { nome: "Ink pale", token: "--color-ink-pale", hex: "#c4ccd6", scuro: true },
  { nome: "Ink subtle", token: "--color-ink-subtle", hex: "#90a5b1", scuro: true },
];

const ACCENTI: Swatch[] = [
  { nome: "Rosso dato", token: "--color-accent", hex: "#d61600", nota: "azione e dato. 5,28:1 su bianco, 4,94:1 su carta" },
  { nome: "Rosso scuro", token: "--color-accent-strong", hex: "#a81400" },
  { nome: "Rosso tenue", token: "--color-accent-soft", hex: "#fdeeea" },
  { nome: "Link", token: "--color-link", hex: "#016bc1", nota: "5,42:1 su bianco" },
  { nome: "Successo", token: "--color-success", hex: "#00875c", nota: "4,55:1 su bianco" },
  { nome: "Avviso", token: "--color-warning", hex: "#8a5c14" },
];

const TIPOGRAFIA: TypeRow[] = [
  { ruolo: "Hero", famiglia: "serif", size: "clamp(30-52px)", weight: 700, uso: "una volta per pagina, il titolo del documento" },
  { ruolo: "H1 pagina", famiglia: "serif", size: "clamp(26-38px)", weight: 600, uso: "PageHero e ThemeHero" },
  { ruolo: "H2 sezione", famiglia: "serif", size: "19px", weight: 600, uso: "titoli di sezione nei documenti" },
  { ruolo: "H3 / card", famiglia: "serif", size: "17px", weight: 600, uso: "titoli di blocco" },
  { ruolo: "Titolo grafico", famiglia: "serif", size: "17px", weight: 600, uso: ".chart-title, uno per widget" },
  { ruolo: "Lede", famiglia: "sans", size: "15px", weight: 400, uso: "sottotitolo della testata" },
  { ruolo: "Corpo", famiglia: "sans", size: "15px", weight: 400, uso: "paragrafi, note" },
  { ruolo: "Didascalia", famiglia: "sans", size: "12-13px", weight: 400, uso: "fonte, periodo, note sotto i grafici" },
  { ruolo: "Etichetta mono", famiglia: "mono", size: "12px", weight: 500, uso: "eyebrow, colonne di tabella, unita' di misura" },
  { ruolo: "Cifra", famiglia: "sans", size: "16-36px", weight: 600, uso: "KPI, valori: cifre tabellari, non mono" },
  { ruolo: "Cifra grande", famiglia: "sans", size: "60-96px", weight: 500, uso: "solo la cifra d'apertura della home" },
];

function SwatchGrid({ items }: { items: Swatch[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "var(--space-3)" }}>
      {items.map((s) => (
        <div key={s.token} style={{ display: "grid", gap: 4 }}>
          <div
            style={{
              background: s.hex,
              height: 56,
              border: "1px solid var(--color-divider)",
            }}
          />
          <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{s.nome}</span>
          <code style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
            {s.hex}
          </code>
          <code style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
            {s.token}
          </code>
          {s.nota ? <span style={{ fontSize: "0.75rem", color: "var(--color-text-soft)" }}>{s.nota}</span> : null}
        </div>
      ))}
    </div>
  );
}

function Block({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section className="doc-section">
      <div className="doc-section-head">
        <h2>{titolo}</h2>
      </div>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <header className="page-hero">
        <p className="eyebrow">Riferimento interno, non indicizzato</p>
        <h1>Design system</h1>
        <p className="lede">
          I token che il sito usa davvero, letti da design-system.css. Tre famiglie con tre ruoli:
          serif per la testata e la prosa, sans per l&apos;interfaccia, mono per ogni cifra.
        </p>
      </header>

      <Block titolo="Superfici">
        <SwatchGrid items={SUPERFICI} />
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", marginTop: "var(--space-3)" }}>
          Le sezioni si separano con hairline da 1px, non con bordi o ombre. Gli ombreggi restano
          solo sui menu a comparsa, dove separano davvero.
        </p>
      </Block>

      <Block titolo="Inchiostro">
        <SwatchGrid items={INCHIOSTRO} />
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", marginTop: "var(--space-3)" }}>
          Inchiostro navy-verdastro, mai nero puro. Corpo e didascalia condividono il valore
          (#5a6f77): si distinguono per corpo e contesto, non per colore.
        </p>
      </Block>

      <Block titolo="Accenti e stato">
        <SwatchGrid items={ACCENTI} />
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-soft)", marginTop: "var(--space-3)" }}>
          Un solo rosso per azione e dato, con il contrasto minimo dichiarato accanto. Il filtro
          canale lavoro/itinere fa eccezione e tiene il colore della serie, perche&apos; senza non si
          saprebbe quale linea si sta guardando.
        </p>
      </Block>

      <Block titolo="Tipografia">
        <div style={{ display: "grid", gap: 0, borderTop: "1px solid var(--color-divider)" }}>
          {TIPOGRAFIA.map((t) => (
            <div
              key={t.ruolo}
              style={{
                display: "grid",
                gridTemplateColumns: "120px 1fr",
                gap: "var(--space-3)",
                alignItems: "baseline",
                padding: "12px 0",
                borderBottom: "1px solid var(--color-divider)",
              }}
            >
              <div>
                <div style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {t.famiglia}
                </div>
                <div style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{t.ruolo}</div>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: t.famiglia === "serif" ? "var(--font-display)" : t.famiglia === "mono" ? "var(--font-numeric)" : "var(--font-sans)",
                    fontSize: t.size.replace("clamp(30-52px)", "34px").replace("clamp(26-38px)", "26px"),
                    fontWeight: t.weight,
                    lineHeight: 1.15,
                    marginBottom: 2,
                  }}
                >
                  Infortuni sul lavoro in Italia
                </div>
                <div style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                  {t.size} · peso {t.weight} · {t.uso}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block titolo="Componenti">
        <div style={{ display: "grid", gap: "var(--space-4)" }}>
          <div>
            <div style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)", marginBottom: 8 }}>
              Fascia KPI
            </div>
            <div className="page-kpi">
              <div className="page-kpi-cell">
                <span className="page-kpi-label">Infortuni denunciati</span>
                <strong className="page-kpi-value">600.640</strong>
                <span className="page-kpi-note">2025 · INAIL</span>
              </div>
              <div className="page-kpi-cell">
                <span className="page-kpi-label">Casi mortali</span>
                <strong className="page-kpi-value">1.198</strong>
                <span className="page-kpi-note">2025 · INAIL</span>
              </div>
              <div className="page-kpi-cell is-accent">
                <span className="page-kpi-label">Ogni 1.000 occupati</span>
                <strong className="page-kpi-value">25,8</strong>
                <span className="page-kpi-note">denunce 2025</span>
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)", marginBottom: 8 }}>
              Filtri e bottoni
            </div>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
              <button className="filter-select" type="button">2025</button>
              <button className="btn-pill" type="button">Inattivo</button>
              <button className="btn-pill active" type="button">Attivo</button>
              <Link className="button button-primary" href="/">Azione</Link>
              <Link className="button button-ghost" href="/">Secondaria</Link>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: "var(--font-numeric)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)", marginBottom: 8 }}>
              Tabella
            </div>
            <table className="report-table">
              <caption>Esempio di tabella di report: cifre tabellari, hairline, larghezza contenuta.</caption>
              <thead>
                <tr>
                  <th>Anno</th>
                  <th>Denunce</th>
                  <th>Casi mortali</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>2023</td><td>590.316</td><td>1.212</td></tr>
                <tr><td>2024</td><td>593.637</td><td>1.239</td></tr>
                <tr><td>2025</td><td>600.640</td><td>1.198</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </Block>

      <Block titolo="Regole di accessibilità">
        <div className="prose">
          <p>
            Testo sotto i 18px non scende sotto 4,5:1 di contrasto. Il rosso dato sta a 4,52:1 su
            bianco, il link a 5,42:1, il successo a 4,55:1. Su fondo navy il corpo grigio non si usa:
            sta a 3,18:1, e al suo posto va ink-subtle (6,57:1).
          </p>
          <p>
            Le aree cliccabili hanno un minimo di 44px su touch. Il focus resta visibile con un contorno
            da 2px in colore accento, con offset.
          </p>
        </div>
      </Block>
    </div>
  );
}
