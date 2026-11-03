import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Design System v1.0 — token",
  robots: { index: false, follow: false },
};

type Swatch = { name: string; token: string; hex: string; note?: string };

const PRIMARIA: Swatch[] = [
  { name: "Primary", token: "--ds-primary", hex: "#032F50", note: "inchiostro portante, titoli, KPI" },
  { name: "Deep", token: "--ds-deep", hex: "#011B32", note: "testo pieno, footer" },
  { name: "Secondary", token: "--ds-secondary", hex: "#4687B1", note: "serie dati secondarie" },
  { name: "Secondary light", token: "--ds-secondary-light", hex: "#DBE9F4", note: "sfondi tenui, hover" },
  { name: "Accent", token: "--ds-accent", hex: "#DE0D1A", note: "allerta, esiti mortali" },
  { name: "Accent light", token: "--ds-accent-light", hex: "#FEDFDF", note: "fondo badge critici" },
];

const STATO: Swatch[] = [
  { name: "Success", token: "--ds-success", hex: "#159C74" },
  { name: "Success bg", token: "--ds-success-bg", hex: "#D7F0EA" },
  { name: "Danger", token: "--ds-danger", hex: "#D14848" },
  { name: "Danger bg", token: "--ds-danger-bg", hex: "#FDE7E9" },
  { name: "Warning", token: "--ds-warning", hex: "#ECA13B" },
  { name: "Info", token: "--ds-info", hex: "#317EB2" },
];

const TIPOGRAFIA = [
  { label: "Hero", spec: "54 / 800", size: "54px", weight: 800, sample: "1.041" },
  { label: "H1 / Pagina", spec: "44 / 800", size: "44px", weight: 800, sample: "Osservatorio Infortuni" },
  { label: "H2 / Sezione", spec: "32 / 700", size: "32px", weight: 700, sample: "Andamento degli infortuni" },
  { label: "H3 / Card", spec: "20 / 700", size: "20px", weight: 700, sample: "Infortuni per regione" },
  { label: "Body", spec: "16 / 400", size: "16px", weight: 400, sample: "Dati, analisi e tendenze per un lavoro più sicuro." },
  { label: "Caption", spec: "13 / 500", size: "13px", weight: 500, sample: "Fonte: INAIL, open data. Ultimo aggiornamento novembre 2026." },
];

function SwatchRow({ items }: { items: Swatch[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
      {items.map((s) => (
        <div key={s.token}>
          <div className="ds-swatch" style={{ background: s.hex }} />
          <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700 }}>{s.name}</div>
          <div style={{ fontSize: 12, color: "var(--ds-ink-muted)", fontFamily: "ui-monospace, monospace" }}>{s.hex}</div>
          {s.note ? <div style={{ fontSize: 12, color: "var(--ds-ink-soft)" }}>{s.note}</div> : null}
        </div>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 56 }}>
      <h2 className="ds-h2" style={{ marginBottom: 20, color: "var(--ds-primary)" }}>{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="ds-scope">
      <div className="ds-container" style={{ paddingTop: 48, paddingBottom: 80 }}>
        <div style={{ marginBottom: 12, fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ds-secondary)" }}>
          Anteprima interna — non indicizzata
        </div>
        <h1 className="ds-hero" style={{ color: "var(--ds-primary)", marginBottom: 12 }}>
          Design System v1.0
        </h1>
        <p style={{ maxWidth: 620, color: "var(--ds-ink-soft)", marginBottom: 56 }}>
          Token ricostruiti dalla tavola di redesign. I valori esadecimali sono campionati dai
          riempimenti dei campioni; verifica quelli che non corrispondono al file originale.
        </p>

        <Section title="Palette primaria">
          <SwatchRow items={PRIMARIA} />
        </Section>

        <Section title="Palette di stato">
          <SwatchRow items={STATO} />
        </Section>

        <Section title="Tipografia — Manrope 400–800">
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {TIPOGRAFIA.map((t) => (
              <div key={t.label} style={{ display: "flex", alignItems: "baseline", gap: 24, borderBottom: "1px solid var(--ds-border)", paddingBottom: 16 }}>
                <div style={{ width: 150, flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: "var(--ds-ink-muted)", fontFamily: "ui-monospace, monospace" }}>{t.spec}</div>
                </div>
                <div style={{ fontSize: t.size, fontWeight: t.weight, letterSpacing: "-0.02em", color: "var(--ds-primary)", lineHeight: 1.1 }}>
                  {t.sample}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Componenti — KPI card">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div className="ds-card">
              <div className="ds-caption">Infortuni mortali, anno corrente</div>
              <div className="ds-kpi-value">1.041</div>
              <div style={{ fontSize: 13, color: "var(--ds-danger)", fontWeight: 600 }}>+3,9% sull&apos;anno precedente</div>
            </div>
            <div className="ds-card">
              <div className="ds-caption">Infortuni denunciati</div>
              <div className="ds-kpi-value">590.241</div>
              <div style={{ fontSize: 13, color: "var(--ds-muted, var(--ds-ink-muted))", fontWeight: 600 }}>dato consolidato</div>
            </div>
            <div className="ds-card">
              <div className="ds-caption">Infortuni ogni 10.000 occupati</div>
              <div className="ds-kpi-value">69,3</div>
              <div style={{ fontSize: 13, color: "var(--ds-success)", fontWeight: 600 }}>−1,2% sull&apos;anno precedente</div>
            </div>
          </div>
        </Section>

        <Section title="Componenti — pulsanti">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="ds-btn ds-btn-primary">Esplora i dati</button>
            <button className="ds-btn ds-btn-secondary">Scarica il dataset</button>
            <button className="ds-btn ds-btn-accent">Vedi i casi mortali</button>
          </div>
        </Section>

        <Section title="Spaziature, griglia, raggi">
          <div className="ds-card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 24 }}>
            <div>
              <div className="ds-caption">Griglia</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>12 colonne</div>
            </div>
            <div>
              <div className="ds-caption">Container max</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>1440 px</div>
            </div>
            <div>
              <div className="ds-caption">Spaziature</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>4 · 8 · 12 · 16 · 24 · 32 · 48 px</div>
            </div>
            <div>
              <div className="ds-caption">Raggi</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>8 · 14 · 20 · 26 px</div>
            </div>
          </div>
        </Section>

        <Section title="Raggi in pratica">
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {[8, 14, 20, 26].map((r) => (
              <div key={r} style={{ width: 120 }}>
                <div style={{ height: 72, background: "var(--ds-secondary-light)", borderRadius: r, border: "1px solid var(--ds-border)" }} />
                <div style={{ fontSize: 12, marginTop: 8, color: "var(--ds-ink-muted)", fontFamily: "ui-monospace, monospace" }}>{r}px</div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
