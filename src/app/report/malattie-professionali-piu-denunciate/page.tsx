import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import Link from "next/link";
import { InfoModalButton } from "@/components/ui/info-modal";
import malattie from "@/data/generated/malattie-professionali.json";

export const metadata: Metadata = metaPagina({
  percorso: "/report/malattie-professionali-piu-denunciate",
  titolo: "Malattie professionali: 98.276 casi",
  descrizione:
    "98.276 denunce nel 2025, +11,3%, record da 26 anni. Le patologie più comuni (rachide, spalla, tunnel carpale), i decessi e le cause.",
  tipo: "article",
});

const faq = [
  {
    question: "Qual è la malattia professionale più denunciata in Italia?",
    answer:
      "Le malattie dell'apparato muscolo-scheletrico da sovraccarico biomeccanico: ernie e discopatie del rachide (23,5% delle denunce), patologie della spalla o cuffia dei rotatori (19,8%) e sindromi canalicolari come il tunnel carpale (9,9%). Insieme sono il 53,2% del totale.",
  },
  {
    question: "Quante denunce di malattia professionale ci sono state nel 2025?",
    answer:
      "98.276 denunce, il numero più alto degli ultimi 26 anni: +11,3% rispetto al 2024. La crescita prosegue nel 2026: nei primi dieci mesi le denunce sono 94.394, +15,8% sullo stesso periodo del 2025.",
  },
  {
    question: "Il tunnel carpale è una malattia professionale riconosciuta?",
    answer:
      "Sì, la sindrome del tunnel carpale (codice ICD-10 G56.0) è una delle malattie professionali più denunciate: 17.382 casi nel periodo osservato (gennaio-ottobre 2025 e 2026), il 9,9% del totale. È tipica dei lavori con movimenti ripetuti di polso e mano; ha la quota femminile più alta tra le principali patologie (37,1%).",
  },
  {
    question: "Perché le malattie professionali aumentano?",
    answer:
      "Per una combinazione di fattori: migliore emersione e cultura della denuncia, invecchiamento della forza lavoro, patologie a lunga latenza (come le malattie da amianto) e la ripresa delle attività dopo il calo del biennio 2020-2021.",
  },
  {
    question: "Che differenza c'è tra malattie denunciate e malattie riconosciute?",
    answer:
      "La denuncia è la segnalazione all'INAIL, il riconoscimento è l'esito dell'istruttoria. Nel 2025 su 98.276 denunce, 40.900 sono state riconosciute (41,6%), 51.730 rigettate (52,6%) e 5.646 erano ancora in istruttoria (5,7%). Fra le pratiche già definite, il tasso di riconoscimento è il 44,2%. I dati statistici INAIL si riferiscono alle denunce.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "grid", gap: "var(--space-2)" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

// Serie ricostruita dalle denunce totali per anno (riconosciute + rigettate + in istruttoria)
const SERIE_DENUNCE = [
  { anno: 2021, denunce: 55199, delta: null },
  { anno: 2022, denunce: 60623, delta: "+9,8%" },
  { anno: 2023, denunce: 72573, delta: "+19,7%" },
  { anno: 2024, denunce: 88328, delta: "+21,7%" },
  { anno: 2025, denunce: 98276, delta: "+11,3%" },
];

// Le sei patologie arrivano dal dataset, non da cifre scritte a mano: prima
// erano piu' basse del 12% e la quota accanto, calcolata sul dataset, le
// smentiva. Cosi' la tabella non puo' divergere dalla fonte.
const formattaQuota = (n: number) =>
  `${n.toLocaleString("it-IT", { useGrouping: "always", minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

const PATOLOGIE = [...malattie.categorie]
  .sort((a, b) => b.casi - a.casi)
  .slice(0, 6)
  .map((c) => ({
    nome: c.nome,
    casi: c.casi,
    quota: formattaQuota(c.quota),
    maschi: formattaQuota(c.quotaMaschi),
  }));

const DECESSI = [
  { anno: 2021, casi: 1153, silicosiAsbestosi: 222 },
  { anno: 2022, casi: 1141, silicosiAsbestosi: 236 },
  { anno: 2023, casi: 1026, silicosiAsbestosi: 191 },
  { anno: 2024, casi: 907, silicosiAsbestosi: 127 },
  { anno: 2025, casi: 808, silicosiAsbestosi: 114 },
];

export default function ReportMalattieProfessionaliPage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <article style={{ display: "grid", gap: "var(--space-6)" }}>
        <header className="report-hero">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-3)" }}>
            <div>
              <p className="eyebrow" style={{ margin: 0 }}>REPORT · MALATTIE PROFESSIONALI</p>
              <h1>Malattie professionali più denunciate in Italia</h1>
              <p className="report-meta">
                <strong style={{ color: "var(--color-text-soft)" }}>Ultimo aggiornamento:</strong> <time dateTime="2026-12-23">23 dicembre 2026</time>. Fonte: INAIL, dati consolidati 2021-2025 (rilevazione 31 ottobre 2026) e dati congiunturali provvisori gennaio-ottobre 2026.
              </p>
            </div>
            <InfoModalButton>
              <section className="modal-section">
                <h3 className="modal-section-title">1. Fonti dei dati</h3>
                <p className="modal-text">Open Data INAIL: dataset delle denunce di malattia professionale (malattie-professionali) e delle definizioni di istruttoria (malattie-esiti). Il dato 2025 (98.276 denunce) è il valore annuale consolidato; il periodo gennaio-ottobre 2026 è provvisorio. I dati sono aggiornati alla rilevazione INAIL del 31 ottobre 2026. Con questa rilevazione il 2025 conta 98.276 pratiche, 36 in meno delle 98.312 riportate nella Relazione Annuale 2025: la rilevazione di ottobre ha rivisto il dato, definendo 6.844 pratiche prima in istruttoria (+4.881 riconosciute, +1.927 rigettate). Il dettaglio delle 36 pratiche di differenza non è ricostruibile dai dati pubblicati.</p>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">2. Metodo e perimetro</h3>
                <ul className="modal-list">
                  <li><strong>Denunce, non malattie riconosciute:</strong> il dato statistico INAIL è quello delle denunce di malattia professionale, non coincidente con le patologie riconosciute dopo l&apos;istruttoria.</li>
                  <li><strong>Raggruppamento clinico:</strong> le patologie sono aggregate per gruppi ICD-10 (rachide, spalla, canalicolari, ecc.), non per singolo codice.</li>
                  <li><strong>Quote:</strong> calcolate sui 175.888 casi del periodo osservato (gennaio-ottobre 2025 piu gennaio-ottobre 2026), come pubblicati dal dataset ufficiale.</li>
                  <li><strong>Decessi:</strong> casi mortali per malattia professionale riconosciuta, con dettaglio silicosi e asbestosi.</li>
                </ul>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">3. Limitazioni</h3>
                <p className="modal-text">Una quota rilevante di denunce (16,0%) arriva con codice clinico non indicato: le quote per patologia sono quindi una soglia minima. I dati 2026 sono provvisori e verranno riclassificati nel tempo. Metodo completo nella sezione <Link href="/fonti">Fonti e metodo</Link>.</p>
              </section>
            </InfoModalButton>
          </div>
        </header>

        <section className="answer-box" aria-labelledby="risposta-diretta">
          <h2 id="risposta-diretta">Quali sono le malattie professionali più denunciate in Italia?</h2>
          <p style={{ margin: 0, fontSize: "1.12rem", lineHeight: 1.6 }}>
            Nel <strong>2025</strong> le denunce di malattia professionale in Italia sono state <strong>98.276</strong>: il numero più alto degli ultimi 26 anni, <strong>+11,3%</strong> sul 2024. Le patologie più denunciate sono quelle da <strong>sovraccarico biomeccanico</strong>: ernie e discopatie del rachide (23,5%), patologie della spalla (19,8%) e tunnel carpale (9,9%).
          </p>
          <p style={{ margin: "var(--space-4) 0 0" }}>
            Nei <strong>primi dieci mesi del 2026</strong> le denunce sono <strong>94.394</strong>, <strong>+15,8%</strong> sullo stesso periodo del 2025 (81.494). La crescita resta sopra il 15% anche allargando la finestra: nel primo semestre l&apos;aumento era +16,7%.
          </p>
        </section>

        <section className="brief" aria-labelledby="in-breve">
          <h2 id="in-breve">In breve</h2>
          <ul>
            <li>98.276 denunce di malattia professionale nel 2025, record da 26 anni (+11,3%)</li>
            <li>Gennaio-ottobre 2026: 94.394 denunce, +15,8% sullo stesso periodo del 2025</li>
            <li>Ernie e discopatie del rachide in testa: 23,5% delle denunce</li>
            <li>Il 41,6% delle denunce 2025 risulta riconosciuto (40.900 casi); il 44,2% fra le pratiche definite</li>
            <li>5.035 decessi per malattia professionale riconosciuta nel quinquennio 2021-2025, in calo</li>
            <li>63.136 lavoratori coinvolti dalle denunce 2025</li>
          </ul>
        </section>

        <Section title="Un record che non è una buona notizia: 98.276 denunce nel 2025">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Le denunce di malattia professionale crescono ogni anno dal 2021: da 55.199 a 98.276 nel 2025, <strong>+78% in quattro anni</strong>. Il balzo più forte è nel biennio 2023-2024 (+19,7% e +21,7%), mentre nel 2025 la crescita rallenta ma resta a doppia cifra (+11,3%). Il dato 2025 è il più alto dal 1999: mai così tante denunce negli ultimi 26 anni.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="report-table">
              <caption>Denunce di malattia professionale per anno, dati INAIL. Il dato 2025 (98.276) è il record degli ultimi 26 anni.</caption>
              <thead>
                <tr>
                  <th>Anno</th>
                  <th>Denunce</th>
                  <th>Δ vs anno prec.</th>
                </tr>
              </thead>
              <tbody>
                {SERIE_DENUNCE.map((r) => (
                  <tr key={r.anno}>
                    <td>{r.anno}</td>
                    <td>{r.denunce.toLocaleString("it-IT", { useGrouping: "always" })}</td>
                    <td>{r.delta ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem", margin: 0 }}>
            Fonte: INAIL, denunce ricostruite da esiti di istruttoria (riconosciute + rigettate + in istruttoria). Il quadro completo dei dati è nella sezione <Link href="/malattie-professionali">malattie professionali</Link>.
          </p>
        </Section>

        <Section title="Le patologie più denunciate: il sovraccarico biomeccanico domina">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Le tre principali patologie da <strong>sovraccarico biomeccanico</strong> coprono insieme il <strong>53,2%</strong> delle denunce: ernie e discopatie del rachide, patologie della spalla e sindromi canalicolari come il tunnel carpale. Sono le malattie legate a movimenti ripetuti, sollevamento di carichi e posture, tipiche di manifattura, logistica, edilizia e agricoltura.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="report-table">
              <caption>Patologie più denunciate nel periodo osservato (gennaio-ottobre 2025 e 2026), raggruppamento clinico ICD-10. Quota = casi sul totale di 175.888.</caption>
              <thead>
                <tr>
                  <th>Patologia</th>
                  <th>Casi</th>
                  <th>Quota</th>
                  <th>% maschi</th>
                </tr>
              </thead>
              <tbody>
                {PATOLOGIE.map((p) => (
                  <tr key={p.nome}>
                    <td style={{ padding: "var(--space-2)", fontWeight: 600 }}>{p.nome}</td>
                    <td>{p.casi.toLocaleString("it-IT", { useGrouping: "always" })}</td>
                    <td>{p.quota}</td>
                    <td>{p.maschi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Il <strong>tunnel carpale</strong> merita un approfondimento: la sindrome del tunnel carpale (G56.0) è la malattia professionale con la quota femminile più alta tra le principali (37,1% delle denunce), tipica dei lavori ripetitivi di polso e mano. L&apos;<strong>ipoacusia da rumore</strong> è invece quasi esclusivamente maschile (96,7%) e riflette l&apos;esposizione storica in industria e edilizia.
          </p>
        </Section>

        <Section title="Denunce vs riconosciute: il 41,6% delle denunce 2025 è stato riconosciuto">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Le denunce non coincidono con le malattie riconosciute: con la rilevazione del 31 ottobre 2026, nel 2025 su 98.276 denunce, <strong>40.900 sono state riconosciute</strong> (41,6%), 51.730 rigettate (52,6%) e 5.646 erano ancora in istruttoria (5,7%). Se si guarda solo alle pratiche già definite, il tasso di riconoscimento è il 44,2%, in calo dal 53,0% del 2021: cresce il volume delle denunce e cresce anche la quota di rigetti tra i casi definiti.
          </p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            I 63.136 lavoratori coinvolti dalle denunce 2025 mostrano un&apos;altra faccia del fenomeno: ogni denuncia è una persona, spesso in età matura, con una patologia cronica che può cambiare la vita lavorativa. Il quadro completo di riconosciute e rigettate per anno è nella sezione <Link href="/malattie-professionali">malattie professionali</Link>.
          </p>
        </Section>

        <Section title="Il costo nascosto: 5.035 decessi in cinque anni">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Le malattie professionali uccidono più degli infortuni, ma in silenzio: nel quinquennio 2021-2025 i decessi per malattia professionale riconosciuta sono stati <strong>5.035</strong>, con un trend in calo (da 1.153 nel 2021 a 808 nel 2025). Tra questi, <strong>silicosi e asbestosi</strong> restano una presenza costante: 890 decessi nel quinquennio, ultimo retaggio dell&apos;esposizione all&apos;amianto, con latenze che possono superare i 30 anni.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="report-table">
              <caption>Decessi per malattia professionale riconosciuta, 2021-2025. Silicosi/asbestosi incluse nel totale.</caption>
              <thead>
                <tr>
                  <th>Anno</th>
                  <th>Decessi</th>
                  <th>di cui silicosi/asbestosi</th>
                </tr>
              </thead>
              <tbody>
                {DECESSI.map((r) => (
                  <tr key={r.anno}>
                    <td>{r.anno}</td>
                    <td>{r.casi.toLocaleString("it-IT", { useGrouping: "always" })}</td>
                    <td>{r.silicosiAsbestosi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Perché le denunce crescono">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            La crescita delle denunce non significa solo più malattie: è in buona parte il risultato di una <strong>migliore emersione</strong>. Dopo il calo del biennio 2020-2021 (quando visite e diagnosi sono state rallentate dalla pandemia), la ripresa delle attività e la maggiore attenzione al tema hanno fatto riemergere patologie che prima restavano sommerse.
          </p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            A questo si aggiungono fattori strutturali: l&apos;<strong>invecchiamento della forza lavoro</strong> (le patologie muscolo-scheletriche e respiratorie emergono con l&apos;età), le <strong>latenze lunghe</strong> delle malattie da amianto e silice, e l&apos;effetto di riconoscimento di malattie professionali storicamente sotto-diagnosticate come i disturbi muscolo-scheletrici.
          </p>
        </Section>

        <Section title="Malattie professionali e infortuni: due mondi da leggere insieme">
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Le malattie professionali e gli infortuni raccontano due tempi diversi del rischio: l&apos;infortunio è il rischio immediato, la malattia professionale è il rischio che si accumula nel tempo, spesso invisibile per anni. Per questo il sito le tiene separate ma le incrocia: il quadro annuale è nel <Link href="/report/relazione-annuale-inail-2025">rapporto sulla Relazione annuale INAIL 2025</Link>, mentre per gli infortuni in itinere si può leggere il <Link href="/report/infortunio-in-itinere">report dedicato</Link>.
          </p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Per le malattie professionali, la sezione <Link href="/malattie-professionali">malattie professionali</Link> offre la dashboard completa: serie mensile, distribuzione territoriale, decessi e dettaglio per patologia.
          </p>
        </Section>

        <section aria-labelledby="faq" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="faq" style={{ margin: 0 }}>FAQ</h2>
          {faq.map(({ question, answer }) => (
            <details key={question} style={{ borderTop: "1px solid var(--color-divider)", paddingTop: "var(--space-3)" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, lineHeight: 1.4 }}>{question}</summary>
              <p style={{ margin: "var(--space-2) 0 0", lineHeight: 1.6, color: "var(--color-text-soft)" }}>{answer}</p>
            </details>
          ))}
        </section>

        <p className="source-note">Fonte: INAIL, dati consolidati 2021-2025 (rilevazione 31 ottobre 2026) e dati congiunturali provvisori gennaio-ottobre 2026. Ultimo aggiornamento: 23 dicembre 2026. Metodo e limiti nel pulsante &quot;Metodologia, Formule e Fonti&quot; in alto; la pagina Fonti contiene la metodologia completa.</p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articoloReport({
              percorso: "/report/malattie-professionali-piu-denunciate",
              titolo: "Malattie professionali più denunciate in Italia (dati 2025-2026)",
              descrizione:
                "Record di denunce di malattie professionali nel 2025: 98.276 casi, +11,3%, massimo da 26 anni. Le patologie più comuni (rachide, spalla, tunnel carpale), i decessi e perché i numeri crescono, con dati INAIL.",
        dataModifica: "2026-12-23",
            }),
            faqSchema,
            briciole("/report/malattie-professionali-piu-denunciate", "Malattie professionali più denunciate in Italia (dati 2025-2026)"),
          ]),
        }}
      />
    </div>
  );
}