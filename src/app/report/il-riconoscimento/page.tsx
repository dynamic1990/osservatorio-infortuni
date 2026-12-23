import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import Link from "next/link";
import { InfoModalButton } from "@/components/ui/info-modal";
import { mille, decimale } from "@/components/home/format-home";
import { PALETTE } from "@/lib/palette";
import { esitiPerModalita, esitiPerRegione, serieNazionale, ultimoAnno } from "@/lib/riconoscimento";

// Testo del report: CCO. Numeri e tabelle: src/lib/riconoscimento.ts, cosi'
// seguono i dati invece di essere ricopiati.
// La pagina resta in bozza finche' Damiano non approva: quando si pubblica va
// aggiunta all'elenco REPORT di src/app/report/page.tsx.

export const metadata: Metadata = metaPagina({
  percorso: "/report/il-riconoscimento",
  titolo: "Denunce di infortunio INAIL: quante vengono riconosciute",
  descrizione:
    "Nel 2025 l'INAIL ha ricevuto 600.840 denunce di infortunio: il 66,0% riconosciuto, il 14,7% respinto sui casi definiti. Dati per regione e per modalità.",
  tipo: "article",
});

const SERIE = serieNazionale();
const ULTIMO = ultimoAnno();
const MODALITA = esitiPerModalita(ULTIMO.anno);
const REGIONI = esitiPerRegione(ULTIMO.anno);

const ESITI = [
  { chiave: "positivi", nome: "Positivo", colore: PALETTE[0] },
  { chiave: "franchigia", nome: "Franchigia", colore: PALETTE[1] },
  { chiave: "negativi", nome: "Negativo", colore: PALETTE[4] },
  { chiave: "istruttoria", nome: "In istruttoria", colore: PALETTE[2] },
] as const;

const quota = (parte: number, intero: number) => (intero > 0 ? (parte / intero) * 100 : 0);

const FAQ = [
  {
    domanda: "Che differenza c'è tra denuncia e infortunio riconosciuto?",
    risposta:
      "La denuncia è l'atto con cui il lavoratore o il datore segnala l'evento. Il riconoscimento è la decisione dell'INAIL dopo l'istruttoria: una denuncia può chiudersi positiva, negativa, in franchigia o restare aperta. I numeri del sito seguono la fonte ufficiale e indicano le denunce.",
  },
  {
    domanda: "Quante denunce di infortunio ha ricevuto l'INAIL nel 2025?",
    risposta:
      "600.840. Il 66,0% si è chiuso con esito positivo. Il 14,3% è stato respinto. Un altro 17,0% è finito in franchigia. Il 2,8% era ancora in istruttoria a fine anno.",
  },
  {
    domanda: "Cosa significa franchigia?",
    risposta:
      "Franchigia legale: assenza dal lavoro fino a 3 giorni (art. 54 D.Lgs. 81/2008). È una pratica chiusa, riconosciuta ma senza indennizzo, e sta dentro il totale delle denunce. Non è un rigetto.",
  },
  {
    domanda: "Perché il tasso di riconoscimento cala nel 2025?",
    risposta:
      "In gran parte per l'arretrato, non per un cambio di merito. Le pratiche aperte sono passate dall'1,6% al 2,8% delle denunce. Sui casi definiti la quota resta quasi ferma: 67,8%, meno di un punto sotto il 68,4% del 2024.",
  },
  {
    domanda: "Perché in itinere il rigetto è più alto?",
    risposta:
      "La fonte non lo dice. Il dato mostra la differenza, non la causa: la mancanza di un luogo di lavoro che testimoni l'evento può rendere più difficile la prova del nesso, ma i motivi del rigetto non sono pubblicati.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ domanda, risposta }) => ({
    "@type": "Question",
    name: domanda,
    acceptedAnswer: { "@type": "Answer", text: risposta },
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

export default function RiconoscimentoPage() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}>
      <article style={{ display: "grid", gap: "var(--space-6)" }}>
        <header className="report-hero">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "var(--space-3)",
            }}
          >
            <div>
              <p className="eyebrow" style={{ margin: 0 }}>REPORT · IL RICONOSCIMENTO</p>
              <h1>Denunce di infortunio INAIL: quante vengono riconosciute</h1>
              <p className="report-meta">
                <strong style={{ color: "var(--color-text-soft)" }}>Ultimo aggiornamento:</strong>{" "}
                <time dateTime="2026-12-23">23 dicembre 2026</time>. Fonte: INAIL, open data denunce di
                infortunio, anno 2025 e serie consolidata 2021-2025.
              </p>
            </div>
            <InfoModalButton>
              <section className="modal-section">
                <h3 className="modal-section-title">1. Fonti dei dati</h3>
                <p className="modal-text">
                  Dati INAIL: open data delle denunce di infortunio, anno 2025, e serie consolidata 2021-2025.
                  Il campo esito distingue P (positivo), N (negativo), F (franchigia legale) e I (in
                  istruttoria).
                </p>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">2. Metodo e perimetro</h3>
                <ul className="modal-list">
                  <li>
                    <strong>Quote:</strong> sul totale delle denunce e sui casi definiti (P + N + F). Le
                    istruttorie restano fuori dalla seconda base.
                  </li>
                  <li>
                    <strong>Rigetto regionale:</strong> N / (P + N + F), coerente con il calcolo del sito. Il
                    dato nazionale è ponderato, non è la media delle regioni.
                  </li>
                  <li>
                    <strong>Serie:</strong> 2021-2025. Il report 2 copre un periodo diverso e non si mescola
                    con questi numeri.
                  </li>
                </ul>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">3. Limitazioni</h3>
                <p className="modal-text">
                  La denuncia è un atto amministrativo, non una misura epidemiologica: riflette chi denuncia,
                  non solo chi si infortuna. L&apos;esito non misura la gravità clinica e un caso positivo può
                  chiudersi senza indennizzo. Il 2025 è una fotografia alla rilevazione del 31 ottobre 2026: le 16.692 pratiche aperte cambieranno
                  esito. La fonte non pubblica i motivi del rigetto né il tempo di definizione della pratica, e
                  non contiene l&apos;esito per settore. Metodo completo in{" "}
                  <Link href="/fonti">Fonti e metodo</Link>.
                </p>
              </section>
            </InfoModalButton>
          </div>
        </header>

        <section className="answer-box" aria-labelledby="risposta-diretta">
          <h2 id="risposta-diretta">Quante denunce di infortunio vengono riconosciute?</h2>
          <p style={{ margin: 0, fontSize: "1.12rem", lineHeight: 1.6 }}>
            Nel 2025 l&apos;INAIL ha ricevuto <strong>600.840</strong> denunce di infortunio. Il{" "}
            <strong>66,0%</strong> si è chiuso con esito positivo, quasi due terzi del totale. Il{" "}
            <strong>14,3%</strong> è stato respinto. Un altro <strong>17,0%</strong> è finito in franchigia,
            cioè riconosciuto senza indennizzo. Il <strong>2,8%</strong> era ancora in istruttoria a fine anno.
            Sui soli casi definiti, il rigetto pesa il <strong>14,7%</strong>: una denuncia su sette.
          </p>
          <p style={{ margin: "var(--space-4) 0 0" }}>
            La differenza tra occasione di lavoro e itinere è il divario più netto. In itinere il rigetto è il{" "}
            <strong>29,2%</strong>. Sul lavoro è l&apos;<strong>11,6%</strong>, quasi un terzo. E la denuncia
            non è il risarcimento: un esito positivo non dice da solo quanto viene pagato.
          </p>
        </section>

        <section className="brief" aria-labelledby="in-breve">
          <h2 id="in-breve">In breve</h2>
          <ul>
            <li><strong>600.840</strong> denunce di infortunio nel 2025</li>
            <li><strong>66,0%</strong> chiuse con esito positivo</li>
            <li><strong>14,7%</strong> di rigetto sui casi definiti</li>
            <li><strong>101.915</strong> pratiche in franchigia legale</li>
            <li><strong>16.692</strong> ancora aperte a fine anno</li>
            <li><strong>29,2%</strong> di rigetto in itinere</li>
          </ul>
        </section>

        <Section title="Gli esiti non sono un sì o un no">
          <p style={{ margin: 0 }}>
            Una denuncia può chiudersi in quattro modi, e il codice amministrativo li distingue con precisione.{" "}
            <strong>Positivo</strong>: l&apos;INAIL riconosce il caso. <strong>Negativo</strong>: non lo
            riconosce, di solito perché non ritiene dimostrato il nesso con il lavoro.{" "}
            <strong>Franchigia legale</strong>: assenza dal lavoro fino a 3 giorni (art. 54 D.Lgs. 81/2008), una
            pratica chiusa, riconosciuta ma senza indennizzo, dentro il totale delle denunce.{" "}
            <strong>In istruttoria</strong>: la pratica è ancora aperta.
          </p>
          <figure style={{ margin: 0, display: "grid", gap: "var(--space-3)" }}>
            <div
              role="img"
              aria-label={`Esiti ${ULTIMO.anno}: ${ESITI.map((e) => `${e.nome} ${decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%`).join(", ")}`}
              style={{
                display: "flex",
                width: "100%",
                height: 64,
                borderRadius: 4,
                overflow: "hidden",
                border: "1px solid var(--color-divider)",
              }}
            >
              {ESITI.map((e) => (
                <div
                  key={e.chiave}
                  style={{ width: `${quota(ULTIMO[e.chiave], ULTIMO.totale)}%`, background: e.colore }}
                />
              ))}
            </div>
            <figcaption style={{ display: "grid", gap: 4 }}>
              {ESITI.map((e) => (
                <div key={e.chiave} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span
                    aria-hidden="true"
                    style={{ width: 10, height: 10, background: e.colore, display: "inline-block" }}
                  />
                  <span style={{ fontSize: "0.875rem" }}>{e.nome}</span>
                  <strong style={{ fontSize: "0.875rem", marginLeft: "auto" }}>
                    {mille(ULTIMO[e.chiave])} · {decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%
                  </strong>
                </div>
              ))}
            </figcaption>
          </figure>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>
              Esito {ULTIMO.anno}. Quota sui definiti: la franchigia è dentro la base (P + N + F), le
              istruttorie no.
            </caption>
            <thead>
              <tr>
                <th scope="col">Esito {ULTIMO.anno}</th>
                <th scope="col">Denunce</th>
                <th scope="col">Quota sul totale</th>
                <th scope="col">Quota sui definiti</th>
              </tr>
            </thead>
            <tbody>
              {ESITI.map((e) => (
                <tr key={e.chiave}>
                  <th scope="row">{e.nome}</th>
                  <td>{mille(ULTIMO[e.chiave])}</td>
                  <td>{decimale(quota(ULTIMO[e.chiave], ULTIMO.totale), 1)}%</td>
                  <td>{e.chiave === "istruttoria" ? "—" : `${decimale(quota(ULTIMO[e.chiave], ULTIMO.definiti), 1)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p style={{ margin: 0 }}>
            Le due quote non sono un vezzo. Sul totale, ogni pratica aperta a fine anno abbassa la percentuale
            dei positivi; sui definiti, le aperte escono dal calcolo e resta il merito. Se il report usa una
            quota sola, il lettore ne trae la conclusione sbagliata.
          </p>
          <p style={{ margin: 0 }}>
            Una precisazione sul lessico, una volta sola. In questo report <strong>esito positivo</strong>{" "}
            significa il codice P, e nient&apos;altro: la franchigia non ci sta dentro. La franchigia è una
            pratica chiusa e riconosciuta, ma resta un esito a sé. Quando si dice <strong>rigetto</strong> si
            parla solo del codice N.
          </p>
          <p className="source-note">
            Fonte: INAIL, open data denunce 2025. Somma dei quattro esiti pari al totale ufficiale, in tutti gli
            anni della serie.
          </p>
        </Section>

        <Section title="Il calo del 2025 è in gran parte un arretrato">
          <p style={{ margin: 0 }}>
            La quota di esiti positivi sul totale scende al <strong>66,0%</strong> nel 2025. Nel 2024 era il{" "}
            <strong>67,4%</strong>, poco più di un punto in più. Sui casi definiti la quota 2025 è il{" "}
            <strong>67,8%</strong>, meno di un punto sotto il 2024. La differenza sta soprattutto nelle pratiche ancora
            aperte: nel 2024 erano l&apos;<strong>1,6%</strong> delle denunce. Nel 2025 sono il{" "}
            <strong>2,8%</strong>. Nella rilevazione del 31 ottobre 2026 pesano come un &quot;no&quot; che non è ancora
            stato deciso.
          </p>
          <p style={{ margin: 0 }}>
            È il limite di ogni dato amministrativo letto a fine anno. L&apos;istruttoria non è un merito, è un
            tempo: la stessa denuncia che oggi risulta aperta può chiudersi positiva a marzo. Chi confronta il
            2025 con il 2024 sui definiti fa un confronto onesto; chi lo fa sul totale misura anche
            l&apos;arretrato.
          </p>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>Serie consolidata 2021-2025. Rigetto e franchigia sui casi definiti.</caption>
            <thead>
              <tr>
                <th scope="col">Anno</th>
                <th scope="col">Definiti</th>
                <th scope="col">Rigetto</th>
                <th scope="col">Franchigia</th>
                <th scope="col">Aperte sul totale</th>
              </tr>
            </thead>
            <tbody>
              {SERIE.map((r) => (
                <tr key={r.anno}>
                  <th scope="row">{r.anno}</th>
                  <td>{mille(r.definiti)}</td>
                  <td>{decimale(r.rigetto, 1)}%</td>
                  <td>{decimale(r.quotaFranchigia, 1)}%</td>
                  <td>{decimale(r.quotaAperte, 1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p className="source-note">Fonte: INAIL, serie consolidata 2021-2025, rilevazione 31 ottobre 2026.</p>
        </Section>

        <Section title="In itinere il rigetto arriva più spesso">
          <p style={{ margin: 0 }}>
            Sul lavoro il rigetto è l&apos;<strong>11,6%</strong> dei casi definiti. In itinere è il{" "}
            <strong>29,2%</strong>, quasi il triplo. È il divario più netto che questi dati mostrano, e non è un
            dettaglio tecnico: l&apos;infortunio in itinere avviene sulla strada tra casa e lavoro, o nel
            tragitto verso un cliente, dove la prova del nesso con l&apos;attività è più difficile perché manca
            un luogo di lavoro che testimoni l&apos;evento e la dinamica.
          </p>
          {MODALITA && (
            <div className="tabella-scroll">
            <table className="report-table">
              <caption>{ULTIMO.anno}, per modalità. Quote sui casi definiti di ciascuna modalità.</caption>
              <thead>
                <tr>
                  <th scope="col">Modalità</th>
                  <th scope="col">Rigetto</th>
                  <th scope="col">Franchigia</th>
                  <th scope="col">Aperte sul totale</th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Occasione di lavoro", MODALITA.lavoro],
                    ["In itinere", MODALITA.itinere],
                  ] as const
                ).map(([nome, r]) => (
                  <tr key={nome}>
                    <th scope="row">{nome}</th>
                    <td>{decimale(r.rigetto, 1)}%</td>
                    <td>{decimale(r.quotaFranchigia, 1)}%</td>
                    <td>{decimale(r.quotaAperte, 1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
          <p style={{ margin: 0 }}>
            Il numero dice quanto, non perché. La fonte non distingue i motivi del rigetto: non sappiamo se
            pesino di più le domande incomplete, i tempi di denuncia o la ricostruzione del tragitto. Va detto
            prima che qualcuno lo usi per spiegare qualcosa che i dati non contengono.
          </p>
          <p className="source-note">
            Fonte: INAIL, open data denunce 2025, esiti amministrativi per modalità.
          </p>
        </Section>

        <Section title="Il rigetto non è uguale in tutta Italia">
          <p style={{ margin: 0 }}>
            Il tasso di rigetto è il numero di pratiche con esito negativo sul totale delle pratiche definite
            (positive + negative + franchigie). Restano fuori le istruttorie, che non hanno ancora una
            decisione. Nello stesso perimetro il dato nazionale 2025 è <strong>14,7%</strong>.
          </p>
          <p style={{ margin: 0 }}>
            Il valore più basso è in Friuli-Venezia Giulia, <strong>11,5%</strong>. Il più alto in Calabria,{" "}
            <strong>18,6%</strong>. In alto anche Puglia e Liguria; in basso Abruzzo e Trentino-Alto Adige. Il
            dato nazionale non è la media delle regioni: è ponderato sui casi definiti, e pesa di più dove le
            denunce sono più numerose.
          </p>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>
              {ULTIMO.anno}, regioni ordinate per rigetto sui casi definiti, con franchigia e pratiche aperte
              accanto. Questa tabella viene dal dataset multidimensionale, seconda fonte rispetto al resto della
              pagina: stessa estrazione INAIL, perimetro diverso, quindi i totali regionali si leggono qui e non
              si sommano alle cifre nazionali.
            </caption>
            <thead>
              <tr>
                <th scope="col">Regione</th>
                <th scope="col">Rigetto</th>
                <th scope="col">Franchigia</th>
                <th scope="col">Aperte sul totale</th>
                <th scope="col">Denunce</th>
              </tr>
            </thead>
            <tbody>
              {REGIONI.map((r) => (
                <tr key={r.codice}>
                  <th scope="row">{r.nome}</th>
                  <td>{decimale(r.rigetto, 1)}%</td>
                  <td>{decimale(r.quotaFranchigia, 1)}%</td>
                  <td>{decimale(r.quotaAperte, 1)}%</td>
                  <td>{mille(r.totale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p style={{ margin: 0 }}>
            Due cautele, prima che qualcuno ne faccia una classifica. Le regioni con poche denunce ballano di
            qualche punto: il Molise ne ha 1.802. La Valle d&apos;Aosta arriva a 1.444. E dove le pratiche
            aperte sono tante il tasso va guardato come provvisorio: in Sardegna sono il 11,4% delle denunce. Nel
            Lazio l&apos;7,7%. Contro il 2,8% nazionale.
          </p>
          <p className="source-note">
            Fonte: INAIL, open data denunce 2025, esiti per regione di accadimento.
          </p>
        </Section>

        <Section title="La franchigia non è un rigetto">
          <p style={{ margin: 0 }}>
            Le pratiche in franchigia sono <strong>101.915</strong>. Pesano il <strong>17,0%</strong> delle
            denunce. Sui casi definiti, il <strong>17,4%</strong>. Sono pratiche chiuse e riconosciute, senza
            indennizzo perché l&apos;assenza non supera i tre giorni: la soglia è legale, non discrezionale.
          </p>
          <p style={{ margin: 0 }}>
            Tenerle separate dai respinti cambia il senso del report. Sommare franchigia e rigetto produce un
            &quot;no&quot; più grande del vero; chiamare la franchigia &quot;rigetto mascherato&quot; rovescia
            il significato del codice. Il totale delle denunce è la somma dei quattro esiti, in tutti gli anni
            della serie, e la franchigia è uno di quei quattro.
          </p>
          <p className="source-note">
            Fonte: INAIL, open data denunce 2025, esiti amministrativi.
          </p>
        </Section>

        <Section title="Perché il riconoscimento conta">
          <p style={{ margin: 0 }}>
            Un infortunio denunciato attiva una tutela, ma la tutela non è automatica: passa da una pratica, da
            un&apos;istruttoria e da una decisione. Chi lavora in sicurezza e chi si occupa di prevenzione legge
            spesso il numero delle denunce come se fosse il numero dei riconoscimenti. Sono due cose diverse, e
            la distanza tra le due misura quanto il sistema amministrativo riesce a stare dietro agli eventi.
          </p>
          <p style={{ margin: 0 }}>
            Sapere quanta parte delle denunce si chiude con un no, e sapere che in itinere quel no arriva più
            spesso, serve a due pubblici. Al lavoratore che deve presentare una denuncia: sapere che il percorso
            è lungo e che i numeri del sito non sono un rimborso. A chi progetta prevenzione: un rigetto elevato
            in itinere sposta l&apos;attenzione sulla prova del tragitto, non sulla sicurezza dei luoghi di
            lavoro.
          </p>
          <p style={{ margin: 0 }}>
            Il quadro completo di serie, regioni e incidenza è nella sezione{" "}
            <Link href="/temi">infortuni</Link>. Per la lettura dei casi mortali si può consultare l&apos;
            <Link href="/analisi-delle-cause">analisi delle cause</Link>; per l&apos;azione di controllo la
            pagina <Link href="/vigilanza">vigilanza</Link>.
          </p>
        </Section>

        <section aria-labelledby="faq" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="faq" style={{ margin: 0 }}>FAQ</h2>
          {FAQ.map(({ domanda, risposta }) => (
            <div key={domanda} style={{ display: "grid", gap: 4 }}>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 600 }}>{domanda}</h3>
              <p style={{ margin: 0 }}>{risposta}</p>
            </div>
          ))}
        </section>

        <p className="source-note">
          Fonte: INAIL, open data denunce di infortunio, anno 2025 e serie consolidata 2021-2025, rilevazione 31 ottobre 2026. Ultimo
          aggiornamento: 23 dicembre 2026. Metodo e limiti nel pulsante &quot;Metodologia, Formule e Fonti&quot;
          in alto; la pagina <Link href="/fonti">Fonti e metodo</Link> contiene la metodologia completa.
        </p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articoloReport({
              percorso: "/report/il-riconoscimento",
              titolo: "Denunce di infortunio INAIL: quante vengono riconosciute",
              descrizione:
                "Nel 2025 l'INAIL ha ricevuto 600.840 denunce di infortunio: il 66,0% riconosciuto, il 14,7% respinto sui casi definiti. Dati per regione e per modalità.",
              dataModifica: "2026-12-23",
            }),
            faqSchema,
            briciole("/report/il-riconoscimento", "Quante denunce di infortunio vengono riconosciute"),
          ]),
        }}
      />
    </div>
  );
}
