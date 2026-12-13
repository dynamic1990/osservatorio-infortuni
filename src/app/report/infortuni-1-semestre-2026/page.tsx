import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import Link from "next/link";
import { InfoModalButton } from "@/components/ui/info-modal";

export const metadata: Metadata = metaPagina({
  percorso: "/report/infortuni-1-semestre-2026",
  titolo: "Infortuni sul lavoro 2026: i dati INAIL aggiornati (gennaio-ottobre)",
  descrizione:
    "Quanti infortuni sul lavoro nel 2026? 518.886 denunce nei primi dieci mesi, +4,33% sul 2025, e 951 casi mortali (+6,14%). Dati INAIL su tutte le 20 regioni, con fonte e metodo.",
  tipo: "article",
});

const faq = [
  { question: "Quanti infortuni sul lavoro ci sono stati in Italia nel 2026?", answer: "518.886 denunce all'INAIL nei primi dieci mesi (gennaio-ottobre), dato provvisorio, +4,33% rispetto allo stesso periodo del 2025." },
  { question: "Quanti sono i morti sul lavoro nel 2026?", answer: "951 denunce con esito mortale da gennaio a ottobre, 55 in più rispetto allo stesso periodo del 2025 (+6,14%)." },
  { question: "Quanti morti sul lavoro ci sono ogni giorno?", answer: "Nei primi dieci mesi del 2026 le denunce con esito mortale sono state 951 in 304 giorni: poco più di 3 al giorno. Su base annua il dato degli ultimi anni si colloca intorno a 1.200 casi." },
  { question: "Quali sono i settori più colpiti dagli infortuni?", answer: "Nel 2024: manifattura per numero di denunce, costruzioni per morti sul lavoro (223), davanti a manifattura e trasporti (177 ciascuno)." },
  { question: "Quali regioni registrano più infortuni?", answer: "Nei primi dieci mesi del 2026: Lombardia (96.802), Emilia-Romagna (67.906), Veneto (61.149), Toscana (40.513) e Lazio (39.087). La crescita più forte è della Sicilia (+7,5%)." },
  { question: "Che differenza c'è tra occasione di lavoro e itinere?", answer: "L'occasione di lavoro è l'attività lavorativa in sé. L'itinere è il percorso tra casa e lavoro, o gli spostamenti connessi nei limiti previsti. Nel 2026, gennaio-ottobre: 430.447 in occasione, 88.439 in itinere." },
  { question: "Perché i numeri possono cambiare?", answer: "I dati sono provvisori: le denunce vengono integrate e riclassificate nel tempo. I definitivi arrivano con le successive pubblicazioni INAIL." },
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
  return <section style={{ display: "grid", gap: "var(--space-2)" }}><h2 style={{ margin: 0 }}>{title}</h2>{children}</section>;
}

export default function ReportArticlePage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <article style={{ display: "grid", gap: "var(--space-6)" }}>
        <header className="report-hero">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-3)" }}>
            <div>
              <p className="eyebrow" style={{ margin: 0 }}>REPORT · INFORTUNI</p>
              <h1>Infortuni sul lavoro 2026: più denunce e più morti negli ultimi tre mesi</h1>
              <p className="report-meta"><strong style={{ color: "var(--color-text-soft)" }}>Ultimo aggiornamento:</strong> <time dateTime="2026-12-10">10 dicembre 2026</time>. Periodo: gennaio-ottobre 2026. Fonte: INAIL, dati congiunturali provvisori, vintage 31/10/2026.</p>
            </div>
            <InfoModalButton>
              <section className="modal-section">
                <h3 className="modal-section-title">1. Fonti dei dati</h3>
                <p className="modal-text">Dati INAIL congiunturali provvisori (denunce di infortunio) per il confronto a pari periodo gennaio-ottobre 2026 vs 2025, su tutte e 20 le regioni, lette dai CSV mensili regionali (vintage 31/10/2026). I dati di dettaglio su genere, età, settori, gravità e durata si riferiscono all&apos;ultimo anno consolidato disponibile, il 2024.</p>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">2. Metodo e perimetro</h3>
                <ul className="modal-list">
                  <li><strong>Confronto a pari periodo:</strong> totale denunce, itinere, esiti mortali, regioni e incidenza sono confrontati sullo stesso intervallo gennaio-ottobre 2026 vs 2025, su dati provvisori e su tutte e 20 le regioni.</li>
                  <li><strong>Perché si ferma a ottobre:</strong> la cadenza mensile INAIL pubblica una vintage per anno di accadimento. Al 31/10/2026 la finestra è gennaio-ottobre per entrambi gli anni: novembre-dicembre 2025 non sono presenti in questa cadenza e il confronto non si estende oltre.</li>
                  <li><strong>Maturità del dato:</strong> ogni anno è letto alla propria rilevazione (2025 al 31/10/2025, 2026 al 31/10/2026), quindi il confronto è a pari ritardo dalla fine del periodo e non su dati definitivi. Gli esiti mortali risultano invece stabili tra rilevazioni.</li>
                  <li><strong>Occasione di lavoro / itinere:</strong> l&apos;occasione di lavoro è l&apos;attività lavorativa in sé; l&apos;itinere è il percorso casa-lavoro e gli spostamenti connessi nei limiti previsti.</li>
                  <li><strong>Denunce vs infortuni riconosciuti:</strong> le denunce non coincidono con gli infortuni riconosciuti: il dato statistico è quello delle denunce con esito mortale, riportato in forma divulgativa come &quot;morti sul lavoro&quot;.</li>
                  <li><strong>Carattere provvisorio:</strong> i numeri sono provvisori e vengono integrati e riclassificati nel tempo: i definitivi arrivano con le successive pubblicazioni INAIL.</li>
                </ul>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">3. Limitazioni</h3>
                <p className="modal-text">La disaggregazione per genere, età, settore, gravità e durata si riferisce al 2024, perché è l&apos;ultimo anno consolidato; il confronto a pari periodo usa i dati provvisori 2026. I dettagli e il metodo completo sono consultabili nella sezione <Link href="/fonti">Fonti e metodo</Link>.</p>
              </section>
            </InfoModalButton>
          </div>
        </header>

        <section className="answer-box" aria-labelledby="risposta-diretta">
          <h2 id="risposta-diretta">Quanti infortuni sul lavoro in Italia nel 2026?</h2>
          <p style={{ margin: 0, fontSize: "1.12rem", lineHeight: 1.6 }}>Nei primi dieci mesi del 2026 sono state denunciate all&apos;INAIL <strong>518.886 infortuni sul lavoro</strong>, contro i 497.341 dello stesso periodo del 2025: 21.545 in più, <strong>+4,33%</strong>. Dati provvisori, riferiti alle denunce e non agli infortuni riconosciuti, su tutte e 20 le regioni.</p>
          <p style={{ margin: "var(--space-4) 0 0" }}><strong>Quanti morti sul lavoro?</strong> Le denunce con esito mortale sono <strong>951</strong>, contro 896 del 2025: 55 in più, <strong>+6,14%</strong>. Sono poco più di <strong>3 al giorno</strong>. Il terzo trimestre spiega quasi tutto l&apos;aumento: luglio-settembre passa da 250 a 287 casi (+14,8%), mentre il primo semestre era quasi piatto (+1,04%).</p>
        </section>

        <section className="brief" aria-labelledby="in-breve">
          <h2 id="in-breve">In breve</h2>
          <ul>
            <li>518.886 denunce totali (+4,33%)</li>
            <li>430.447 in occasione di lavoro (+4,09%)</li>
            <li>88.439 in itinere (+5,53%)</li>
            <li>951 denunce con esito mortale (+6,14%): 679 in occasione di lavoro, 272 in itinere</li>
            <li>Incidenza nel periodo: 21,48 → 22,41 denunce per 1.000 occupati</li>
            <li>Nel solo terzo trimestre: 143.170 denunce (+4,67%) e 287 mortali (+14,8%)</li>
            <li>Ottobre è l&apos;unico mese in calo sulle denunce (-1,84%), ma con 82 mortali contro 70</li>
          </ul>
        </section>

        <Section title="Il quadro territoriale">
          <p style={{ margin: 0, lineHeight: 1.7 }}>Lombardia (96.802 denunce), Emilia-Romagna (67.906), Veneto (61.149), Toscana (40.513), Lazio (39.087) e Piemonte (38.084) guidano la classifica dei primi dieci mesi del 2026. La crescita più marcata è della Sicilia (+7,5%), seguita da Lazio (+6,4%), Emilia-Romagna (+6,3%) e Sardegna (+5,9%). Il Trentino-Alto Adige è l&apos;unica regione in calo (-1,3%); le crescite più contenute sono Marche (+0,8%) e Veneto (+1,8%).</p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>Sul fronte della mortalità, Lazio (69 → 88), Sicilia (77 → 92), Calabria (19 → 31) e Piemonte (73 → 83) registrano gli aumenti più netti; la Lombardia resta il valore assoluto più alto (128 → 133), il Veneto scende (100 → 98). L&apos;incidenza più alta resta in Trentino-Alto Adige (41,1 denunce per 1.000 occupati), davanti a Emilia-Romagna (34,6) e Veneto (28,4): sono territori con una forte presenza di manifattura e costruzioni, ma il dato va letto con cautela perché il denominatore è il totale degli occupati, non quello delle sole attività assicurate.</p>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem", margin: 0 }}>Confronto a pari periodo, gennaio-ottobre 2026 vs 2025, tutte le 20 regioni. Per approfondire le letture territoriali e il metodo, consulta la sezione <Link href="/fonti">Fonti e metodo</Link>.</p>
        </Section>

        <Section title="Genere ed età (dettaglio su ultimo anno consolidato, 2024)">
          <p style={{ margin: 0, lineHeight: 1.7 }}>Gli uomini concentrano circa i due terzi delle denunce (64,2%), le donne il 35,8%. Per età, le fasce più colpite sono quelle centrali: 45-54 anni (22%), 55-64 (18,3%), 25-34 (17,4%) e 35-44 (16,9%). Insieme, i lavoratori tra 45 e 64 anni superano il 40% del totale.</p>
        </Section>

        <Section title="I settori più colpiti dagli infortuni (dettaglio 2024)">
          <p style={{ margin: 0, lineHeight: 1.7 }}>Le attività manifatturiere guidano per numero di denunce (89.804), seguite da sanità e assistenza sociale (51.526), commercio (46.792), trasporti e magazzinaggio (45.096) e costruzioni (44.870). Sul fronte degli esiti mortali la gerarchia cambia: <strong>le costruzioni sono il settore con più morti sul lavoro (223 nel 2024)</strong>, davanti a manifattura e trasporti (177 ciascuno). In termini di singole attività, spiccano assistenza sanitaria, lavori di costruzione specializzati e commercio al dettaglio.</p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>Le dinamiche delle cause sono approfondite in <Link href="/analisi-delle-cause">Analisi delle cause</Link>; per il quadro dell&apos;azione preventiva si può consultare anche la pagina <Link href="/vigilanza">Vigilanza</Link>.</p>
        </Section>

        <Section title="Gravità del danno e inabilità (dettaglio 2024)">
          <p style={{ margin: 0, lineHeight: 1.7 }}>Nell&apos;88,0% delle denunce non risultano postumi permanenti. Dove il danno è riconosciuto: franchigia nel 6,5% dei casi, capitale nel 4,5%, rendita nell&apos;1,1%. La durata media dell&apos;inabilità temporanea è di <strong>37,1 giorni</strong>, con 71.401 casi con menomazione; le giornate perse sono <strong>507,2 per 1.000 occupati</strong> (indice di impatto, non di gravità per evento). La letalità, cioè i mortali ogni 100 denunce, è dello <strong>0,209%</strong>.</p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>Il tema si inserisce nel quadro più ampio delle <Link href="/malattie-professionali">malattie professionali</Link>, che hanno tempi e criteri di lettura differenti.</p>
        </Section>

        <Section title="Il terzo trimestre cambia il quadro">
          <p style={{ margin: 0, lineHeight: 1.7 }}>Luglio, agosto e settembre 2026 hanno fatto registrare <strong>143.170 denunce</strong> contro 136.783 dello stesso trimestre 2025 (+4,67%). Il dato sulle denunce non è drammatico: la crescita è in linea con il resto dell&apos;anno. Il punto è la mortalità, che nello stesso trimestre passa da <strong>250 a 287 casi (+14,8%)</strong>.</p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>Il dettaglio mensile mostra che il fenomeno non è estivo: luglio è quasi piatto (102 → 107), settembre sale (78 → 94), agosto raddoppia sul fronte itinere. Il trimestre è anche quello in cui l&apos;itinere cambia passo: le denunce crescono solo dell&apos;1,5%, ma i mortali passano da <strong>63 a 90 (+43%)</strong>, contro una sostanziale stabilità nel primo semestre (156 → 153). Un&apos;ipotesi da verificare, non ancora dimostrata dai dati, è che si tratti di una ripresa dell&apos;attività dopo la pausa estiva più intensa del solito, ma la cadenza mensile non contiene informazioni sulle cause: per quelle serve l&apos;analisi dei casi con scheda Infor.MO, che al momento si ferma al 2024.</p>
          <p style={{ margin: 0, lineHeight: 1.7 }}>Ottobre conferma il quadro: le denunce calano dell&apos;1,84% (56.161 → 55.130) mentre i mortali salgono da 70 a 82. È il segno che il rialzo della mortalità non si esaurisce con l&apos;estate. La pagina <Link href="/report/infortunio-in-itinere">Infortunio in itinere</Link> approfondisce normativa e serie storica.</p>
        </Section>

        <section aria-labelledby="faq" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="faq" style={{ margin: 0 }}>FAQ</h2>
          {faq.map(({ question, answer }) => <details key={question} style={{ borderTop: "1px solid var(--color-divider)", paddingTop: "var(--space-3)" }}><summary style={{ cursor: "pointer", fontWeight: 700, lineHeight: 1.4 }}>{question}</summary><p style={{ margin: "var(--space-2) 0 0", lineHeight: 1.6, color: "var(--color-text-soft)" }}>{answer}</p></details>)}
        </section>

        <p className="source-note">Fonte: INAIL Open Data, cadenza mensile, CSV regionali (19 archivi regionali + Valle d&apos;Aosta), vintage 31/10/2026, tutte le 20 regioni. Ultimo aggiornamento: 10 dicembre 2026. Metodo e limiti nel pulsante &quot;Metodologia, Formule e Fonti&quot; in alto.</p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articoloReport({
              percorso: "/report/infortuni-1-semestre-2026",
              titolo: "Infortuni sul lavoro 2026: i dati INAIL aggiornati (gennaio-ottobre)",
              descrizione:
                "Quanti infortuni sul lavoro nel 2026? 518.886 denunce nei primi dieci mesi, +4,33% sul 2025, e 951 casi mortali (+6,14%). Dati INAIL su tutte le 20 regioni, con fonte e metodo.",
        dataModifica: "2026-12-10",
            }),
            faqSchema,
            briciole("/report/infortuni-1-semestre-2026", "Infortuni sul lavoro 2026: i dati INAIL aggiornati (gennaio-ottobre)"),
          ]),
        }}
      />
    </div>
  );
}
