import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import Image from "next/image";
import { IconExternalLink, IconMail } from "@/components/ui/icone";
import { LinkedInIcon } from "@/components/ui/social-icons";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import { PageHero } from "@/components/ui/page-hero";
import { milioniIt } from "@/lib/format";
import { calcolaRecordElaborati } from "@/lib/kpi";
import { getInailMeta } from "@/lib/inail-infortuni";
import { InailSnapshotMetaSchema } from "@/lib/data/inail-meta-contract";
import mensileMetaJson from "@/data/generated/inail-infortuni-mensile.meta.json";

export const metadata: Metadata = metaPagina({
  percorso: "/progetto",
  titolo: "Il progetto",
  descrizione:
    "Metodologia, architettura, fonti e limiti dell'Osservatorio Infortuni sul Lavoro.",
  tipo: "website",
});

// I record trattati non si scrivono a mano: escono dai meta degli ETL, che
// li contano riga per riga. Il contratto zod li valida a build time, quindi
// se un meta cambia forma la build si ferma invece di pubblicare un numero
// vecchio. Prima qui c'era "~3,5 mln" scritto a mano, senza modo di
// controllarlo.
const RECORD = calcolaRecordElaborati(
  getInailMeta().coverage.record,
  InailSnapshotMetaSchema.parse(mensileMetaJson).coverage.record,
);

const CONTATORI = [
  {
    valore: milioniIt(RECORD.totale),
    label: "dati trattati",
    sub: `record INAIL letti e aggregati: ${milioniIt(RECORD.consolidati)} consolidati 2021-2025, ${milioniIt(RECORD.mensili)} mensili 2025-2026`,
  },
  {
    valore: "6",
    label: "agenti AI al lavoro",
    sub: "uno coordina, cinque con un compito ciascuno: cosa costruire, dati, pagine, testi, controllo dei numeri",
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
    title: "Cosa trovi dentro",
    body: "Il confronto con l'anno precedente a parità di periodo, i tassi di incidenza e gravità calcolati sugli occupati, la serie storica dal 2014, il benchmark Eurostat, la mappa del rischio per regione e il dettaglio dei comparti ATECO. Accanto ai numeri INAIL ci sono la cronaca quotidiana degli infortuni gravi e mortali e l'analisi delle cause sui casi Infor.MO.",
  },
  {
    title: "Un progetto di lettura dei dati",
    body: "Osservatorio Infortuni non sostituisce INAIL, Eurostat, ISTAT o INL. Collega le fonti, dichiara il perimetro di ogni misura e mette insieme i passaggi che servono per passare dal dato alla sua interpretazione.",
  },
  {
    title: "Come arrivano i numeri sul sito",
    body: "Le fonti ufficiali vengono lette da endpoint o pubblicazioni pubbliche, trasformate con script riproducibili e salvate in snapshot con un'impronta SHA-256. Il sito legge gli snapshot e non interroga le API mentre qualcuno naviga: una pagina resta stabile anche se la fonte è momentaneamente giù.",
  },
  {
    title: "Che cosa significa aggiornato",
    body: "Aggiornato non vuol dire in tempo reale. Ogni fonte ha una sua cadenza, mensile o semestrale o annuale, e una sua definizione. Data di riferimento e limiti stanno nella pagina e nel registro delle fonti. Un file nuovo non entra da solo: prima si controllano definizioni, copertura e compatibilità con la serie già pubblicata.",
  },
  {
    title: "La Cronaca degli infortuni sul lavoro",
    body: "La Cronaca nasce da Google News RSS. Un filtro valuta se l'articolo riguarda davvero un infortunio sul lavoro e scarta sport, incidenti domestici e cronaca non professionale. Gli articoli sullo stesso infortunio finiscono in un solo evento. È uno strumento editoriale: non è un archivio statistico e non sostituisce i dati INAIL.",
  },
  {
    title: "Un controllo mensile, senza import automatici",
    body: "Il 15 di ogni mese un audit controlla gli endpoint delle fonti e confronta la loro impronta con quella precedente. Se trova una variazione manda una segnalazione. Non tocca i dataset e non aggiunge annualità: quelle entrano solo dopo una verifica a mano.",
  },
  {
    title: "Licenza: codice aperto, dati pubblici",
    body: "Il codice è sotto licenza GNU AGPL-3.0: puoi usarlo, modificarlo e ridistribuirlo, anche per lavoro. Se metti online una versione modificata devi pubblicarne il sorgente con la stessa licenza. I dati invece non sono del progetto: restano di INAIL, ISTAT, Eurostat e INL, con le loro licenze d'uso.",
  },
];

export default function ProgettoPage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)", display: "grid", gap: "var(--space-6)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/progetto", "Il progetto")) }}
      />
      <PageHero
        eyebrow="Metodo · dati · trasparenza"
        titolo="Il progetto"
        lede="Un osservatorio indipendente sugli infortuni sul lavoro. Il metodo, le fonti, i controlli automatici e chi lo porta avanti."
      />

      {/* Chi scrive, prima di cosa ha scritto. Su un osservatorio la
          credibilita' arriva dalla firma, quindi sta sopra i numeri: chi sei,
          cosa fai, come verificare quello che leggi. La foto e' un ritratto
          reale, non un'illustrazione. */}
      <section className="author-card" aria-labelledby="autore">
        <div className="author-photo">
          <Image
            src="/img/damiano-salvati.jpg"
            alt="Damiano Salvati"
            width={132}
            height={132}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
        <div className="author-body">
          <p className="eyebrow" id="autore">Chi cura il progetto</p>
          <h2>Damiano Salvati</h2>
          <p>
            Ingegnere della sicurezza, iscritto all&apos;Ordine degli Ingegneri di Roma, lavoro da oltre
            dieci anni nell&apos;HSE in organizzazioni complesse. Sono RSPP, Professionista Antincendio e
            Lead Auditor di sistemi di gestione ISO 45001, 9001, 14001 e 50001. Mi piace
            sperimentare nuove tecnologie e modi di lavorare: uso l&apos;IA ogni giorno per rendere
            più efficiente il lavoro, dall&apos;analisi documentale alla reportistica, e per creare
            nuovi casi d&apos;uso. Da questa esperienza e dai dati pubblici di INAIL e INL è nato
            Osservatorio Infortuni, un progetto indipendente per renderli più leggibili e utili
            nella prevenzione.
          </p>
          <div className="author-links">
            <a href="https://www.linkedin.com/in/damiano-salvati" target="_blank" rel="noopener noreferrer">
              <LinkedInIcon size={18} /> LinkedIn
            </a>
            <a href="mailto:salvati.damiano@gmail.com">
              <IconMail aria-hidden="true" size={17} strokeWidth={1.9} /> salvati.damiano@gmail.com
            </a>
          </div>
        </div>
      </section>

      <section aria-label="La portata del progetto" className="page-kpi page-kpi--3">
        {CONTATORI.map((c) => (
          <div className="page-kpi-cell" key={c.label}>
            <span className="page-kpi-label">{c.label}</span>
            <strong className="page-kpi-value">{c.valore}</strong>
            <span className="page-kpi-note">{c.sub}</span>
          </div>
        ))}
      </section>

      <section className="doc-section">
        <div className="doc-section-head">
          <h2>Un team di agenti AI</h2>
        </div>
        <div className="prose">
        <p>
          Il sito è costruito con agenti AI. Uno coordina il lavoro e tiene insieme le parti; gli
          altri cinque hanno un compito ciascuno: decidere cosa costruire e con quale priorità,
          seguire i dati e la loro qualità, curare le pagine e come si leggono, scrivere i testi,
          controllare che ogni numero corrisponda alla fonte. Nessun numero arriva in pagina senza
          passare da un controllo automatico sui dati pubblicati.
        </p>
        </div>
      </section>

      {sections.map((section, index) => (
        <section className="doc-section" key={section.title}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "var(--space-4)", alignItems: "start" }}>
            <span
              aria-hidden="true"
              style={{
                fontFamily: "var(--font-numeric)",
                color: "var(--color-accent)",
                fontWeight: 500,
                fontSize: "0.8125rem",
                paddingTop: 4,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: "1.0625rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
                {section.title}
              </h2>
              <p style={{ margin: 0, color: "var(--color-text-soft)", lineHeight: 1.68, fontSize: "0.9375rem" }}>
                {section.body}
              </p>
            </div>
          </div>
        </section>
      ))}

      <section className="doc-section">
        <div className="doc-section-head">
          <h2>Documentazione per chi vuole verificare</h2>
        </div>
        <div className="prose">
        <p>
          Il repository contiene il codice, gli script ETL, i contratti dei dati e le note sulle
          scelte metodologiche. Nel README trovi come eseguire il progetto e come rifare il
          controllo delle fonti.
        </p>
        <a href="https://github.com/dynamic1990/osservatorio-infortuni" target="_blank" rel="noreferrer">
          Apri il repository open source <IconExternalLink aria-hidden="true" size={16} strokeWidth={1.8} />
        </a>
        </div>
      </section>

      <LinkCorrelati pagina="progetto" />
    </div>
  );
}
