import type { Metadata } from "next";
import { IconExternalLink } from "@tabler/icons-react";
import { LinkedInIcon } from "@/components/ui/social-icons";

export const metadata: Metadata = {
  title: "Il progetto",
  description:
    "Metodologia, architettura, fonti e limiti dell'Osservatorio Infortuni sul Lavoro.",
  alternates: { canonical: "/progetto" },
};

const CONTATORI = [
  {
    valore: "~3,5 mln",
    label: "dati trattati",
    sub: "record INAIL elaborati (serie 2021-2025 + congiuntura)",
  },
  {
    valore: "6",
    label: "agenti AI al lavoro",
    sub: "orchestratore + 5 specializzati: product, data, design, comunicazione, supervisione",
  },
  {
    valore: "10",
    label: "fonti nel registro",
    sub: "INAIL, INL, Eurostat/ISTAT, Google News",
  },
  {
    valore: "22",
    label: "snapshot verificati",
    sub: "artifact controllati con hash SHA-256 prima di ogni pubblicazione",
  },
  {
    valore: "11",
    label: "job automatici",
    sub: "aggiornamenti, audit e backup schedulati",
  },
  {
    valore: "57",
    label: "test automatici",
    sub: "controlli ETL, snapshot e build in CI a ogni push",
  },
];

const sections = [
  {
    title: "Cosa trovi all'interno",
    body: "Una piattaforma di trasparenza e monitoraggio statistico: dati congiunturali confrontati a parità di periodo per leggere l'andamento dell'anno in corso rispetto a quello precedente; la media giornaliera dei morti sul lavoro; tassi di incidenza e di gravità normalizzati sugli occupati, per separare il rischio dalla dimensione della platea occupazionale; la serie storica degli infortuni; il benchmark europeo Eurostat; la mappa del rischio territoriale e il dettaglio dei comparti produttivi ATECO. Il sito non si limita ai numeri aggregati: raccoglie la cronaca quotidiana degli infortuni gravi e mortali, approfondisce i casi mortali con il dettaglio Infor.MO e analizza le cause, i settori e i territori a maggior rischio.",
  },
  {
    title: "Un progetto di lettura dei dati",
    body: "Osservatorio Infortuni raccoglie e rende leggibili dati pubblici sugli infortuni sul lavoro in Italia. Non sostituisce INAIL, Eurostat, ISTAT o INL: collega le fonti, esplicita il perimetro delle misure e riduce il lavoro necessario per passare dal dato alla sua interpretazione.",
  },
  {
    title: "Come arrivano i numeri sul sito",
    body: "Le fonti ufficiali vengono acquisite da endpoint o pubblicazioni pubbliche, trasformate con script riproducibili e salvate in snapshot verificati. Il sito legge gli snapshot, non interroga le API in tempo reale mentre una persona naviga. In questo modo una pagina resta stabile anche quando una fonte è temporaneamente indisponibile.",
  },
  {
    title: "Che cosa significa aggiornato",
    body: "Aggiornato non significa in tempo reale. Ogni fonte ha una propria cadenza e una propria definizione: mensile, semestrale o annuale. La data di riferimento e i limiti sono riportati nelle pagine e nel registro delle fonti. Un nuovo file non viene pubblicato automaticamente: prima controlliamo definizioni, copertura e compatibilità con la serie esistente.",
  },
  {
    title: "La Cronaca degli infortuni sul lavoro",
    body: "La Cronaca è una rassegna stampa quotidiana costruita da Google News RSS. Un filtro interno valuta la pertinenza al lavoro e penalizza, tra gli altri casi, gli articoli sportivi e gli incidenti non professionali. Gli articoli che raccontano lo stesso infortunio vengono raggruppati in un unico evento. È uno strumento editoriale per orientarsi nella cronaca, non un archivio statistico e non sostituisce i dati INAIL.",
  },
  {
    title: "Un controllo mensile, senza import automatici",
    body: "Il 15 di ogni mese un audit separato dalla rassegna controlla gli endpoint delle fonti ufficiali e confronta la loro impronta con la baseline precedente. Se rileva una variazione, invia una segnalazione. Gira come automazione mensile del Gateway, non su GitHub Actions. Non modifica dataset e non integra nuove annualità senza una decisione e una verifica manuale.",
  },
  {
    title: "Licenza: codice aperto, dati pubblici",
    body: "Il codice sorgente del progetto è rilasciato sotto licenza GNU AGPL-3.0: chiunque può usarlo, studiarlo, modificarlo e ridistribuirlo, anche in ambito commerciale. Chi mette online una versione modificata, o la integra in un altro sistema, deve pubblicarne il sorgente con la stessa licenza: il copyleft garantisce che il progetto resti aperto nel tempo. I dati mostrati non appartengono al progetto: restano di proprietà degli enti che li pubblicano (INAIL, ISTAT, Eurostat, INL) e sono soggetti alle loro licenze d'uso.",
  },
];

export default function ProgettoPage() {
  return (
    <main className="container" style={{ display: "grid", gap: "var(--space-5)", paddingTop: "var(--space-4)" }}>
      <header className="card" style={{ borderTop: "4px solid var(--color-accent)" }}>
        <p className="eyebrow" style={{ margin: 0 }}>METODO · DATI · TRASPARENZA</p>
        <h1 style={{ margin: "var(--space-2) 0 var(--space-2)", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
          Il progetto
        </h1>
        <p style={{ margin: 0, color: "var(--color-text-soft)", fontSize: "1.05rem", lineHeight: 1.6 }}>
          Un osservatorio indipendente per leggere gli infortuni sul lavoro con numeri verificabili,
          fonti visibili e limiti dichiarati.
        </p>
      </header>

      <section aria-label="La portata del progetto" className="grid-kpi">
        {CONTATORI.map((c) => (
          <div className="card" key={c.label} style={{ borderTop: "3px solid var(--color-accent)" }}>
            <div className="metric-value" style={{ color: "var(--color-accent)" }}>{c.valore}</div>
            <div className="metric-label">{c.label}</div>
            <div className="metric-sub">{c.sub}</div>
          </div>
        ))}
      </section>

      <section className="card" style={{ background: "var(--color-surface-2)" }}>
        <h2 className="card-title" style={{ marginTop: 0 }}>Un team di agenti AI</h2>
        <p style={{ margin: 0, color: "var(--color-text-soft)", lineHeight: 1.65 }}>
          Il progetto è costruito con un&apos;infrastruttura basata su OpenClaw e modelli linguistici di grandi dimensioni: un agente orchestratore coordina il lavoro, mentre agenti specializzati presidiano le aree del progetto. Ogni agente ha un ruolo definito: chi architetta le pipeline dei dati, chi vigila sulla qualità analitica, chi disegna l&apos;interfaccia, chi cura la comunicazione, chi supervisiona il lavoro complessivo. È una squadra digitale che lavora in parallelo, con verifiche incrociate: i numeri passano dal controllo di qualità prima di essere pubblicati.
        </p>
      </section>

      {sections.map((section, index) => (
        <section className="card" key={section.title}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "var(--space-3)", alignItems: "start" }}>
            <span aria-hidden="true" style={{ color: "var(--color-accent)", fontWeight: 700, fontSize: "0.875rem", paddingTop: 3 }}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 className="card-title" style={{ marginTop: 0 }}>{section.title}</h2>
              <p style={{ margin: 0, color: "var(--color-text-soft)", lineHeight: 1.65 }}>{section.body}</p>
            </div>
          </div>
        </section>
      ))}

      <section className="card" style={{ background: "var(--color-surface-2)" }}>
        <h2 className="card-title" style={{ marginTop: 0 }}>Chi cura il progetto</h2>
        <p style={{ margin: 0, color: "var(--color-text-soft)", lineHeight: 1.65 }}>
          Sono Damiano Salvati, ingegnere della sicurezza, RSPP e lead auditor dei sistemi di gestione.
          Mi occupo di salute e sicurezza sul lavoro, analisi dei dati e progettazione di strumenti che
          rendano le informazioni pubbliche più leggibili e verificabili.
        </p>
        <a
          href="https://www.linkedin.com/in/damiano-salvati"
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", marginTop: "var(--space-3)", color: "var(--color-link)", textDecoration: "none", fontWeight: 600 }}
        >
          <LinkedInIcon size={22} />
          Per domande o collaborazioni, scrivimi su LinkedIn <IconExternalLink aria-hidden="true" size={16} strokeWidth={1.8} />
        </a>
        <p style={{ margin: "var(--space-2) 0 0", color: "var(--color-text-soft)", fontSize: "1rem", lineHeight: 1.6 }}>
          Oppure scrivimi direttamente:{" "}
          <a href="mailto:salvati.damiano@gmail.com" style={{ color: "var(--color-link)", fontWeight: 600 }}>
            salvati.damiano@gmail.com
          </a>
        </p>
      </section>

      <section className="card" style={{ background: "var(--color-surface-2)" }}>
        <h2 className="card-title" style={{ marginTop: 0 }}>Documentazione per chi vuole verificare</h2>
        <p style={{ color: "var(--color-text-soft)", lineHeight: 1.6 }}>
          Il repository contiene il codice, gli script ETL, i contratti dei dati e la documentazione
          delle scelte metodologiche. Le istruzioni per eseguire il progetto e il controllo leggero
          delle fonti sono nel README.
        </p>
        <a href="https://github.com/dynamic1990/osservatorio-infortuni" target="_blank" rel="noreferrer">
          Apri il repository open source <IconExternalLink aria-hidden="true" size={16} strokeWidth={1.8} />
        </a>
      </section>

    </main>
  );
}
