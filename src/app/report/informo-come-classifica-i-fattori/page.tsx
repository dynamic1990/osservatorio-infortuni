import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { articoloReport, briciole } from "@/lib/structured-data";
import Link from "next/link";
import { InfoModalButton } from "@/components/ui/info-modal";
import { mille, decimale } from "@/components/home/format-home";
import {
  PERIODO,
  FATTORI_MORTALI,
  FATTORI_GRAVI,
  CASI_CON_FATTORI_MORTALI,
  CASI_CON_FATTORI_GRAVI,
  etichetteDistinte,
  fattoriPerCaso,
  gruppiStandard,
  menzioniAmbigue,
  vociDimensione,
} from "@/lib/informo-fattori";

// BOZZA. Report 2 in forma ridotta, scelta di Damiano: spiega come Infor.MO
// classifica i fattori e i suoi limiti. NON contiene la tesi "quanti DVR
// mancavano": i dati non la sostengono, perche' "fattore non valutato" e' una
// casella della scheda e non un documento mancante.
// Prima di pubblicare: testo del CCO e aggiunta all'elenco REPORT.

export const metadata: Metadata = metaPagina({
  percorso: "/report/informo-come-classifica-i-fattori",
  titolo: "Come Infor.MO classifica i fattori di rischio",
  descrizione:
    "Come Infor.MO codifica i fattori negli incidenti mortali e gravi 2010-2024: ruolo, modulazione, valutazione e standard citato, con i limiti della scheda.",
  tipo: "article",
});

const VALUTAZIONE = vociDimensione("perValutazione");
const RUOLO = vociDimensione("perRuolo");
const MODULAZIONE = vociDimensione("perModulazione");
const TIPO = vociDimensione("perTipo");
const GRUPPI = gruppiStandard();
const ETICHETTE = etichetteDistinte();
const MEDIA = fattoriPerCaso();
const AMBIGUE = menzioniAmbigue();

const quota = (parte: number, intero: number) => (intero > 0 ? (parte / intero) * 100 : 0);
const valore = (lista: Array<{ nome: string; mortali: number; gravi: number }>, nome: string, archivio: "mortali" | "gravi") =>
  lista.find((v) => v.nome === nome)?.[archivio] ?? 0;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "grid", gap: "var(--space-2)" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

export default function InformoFattoriPage() {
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
              <p className="eyebrow" style={{ margin: 0 }}>REPORT · ANALISI DELLE CAUSE</p>
              <h1>Come Infor.MO classifica i fattori di rischio</h1>
              <p className="report-meta">
                <strong style={{ color: "var(--color-text-soft)" }}>Ultimo aggiornamento:</strong>{" "}
                <time dateTime="2026-12-17">17 dicembre 2026</time>. Fonte: INAIL Infor.MO, schede dei casi
                mortali e gravi, {PERIODO}.
              </p>
            </div>
            <InfoModalButton>
              <section className="modal-section">
                <h3 className="modal-section-title">1. Fonti dei dati</h3>
                <p className="modal-text">
                  INAIL Infor.MO, schede dei casi mortali e dei casi gravi con esito invalidante, periodo{" "}
                  {PERIODO}. Si contano i <strong>fattori codificati</strong>, non gli incidenti: una scheda
                  può contenerne più di uno.
                </p>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">2. Metodo e perimetro</h3>
                <ul className="modal-list">
                  <li>
                    <strong>Unità di conto:</strong> {mille(FATTORI_MORTALI)} fattori nei casi mortali (
                    {mille(CASI_CON_FATTORI_MORTALI)} schede, {MEDIA.mortali} fattori per scheda) e{" "}
                    {mille(FATTORI_GRAVI)} nei casi gravi ({mille(CASI_CON_FATTORI_GRAVI)} schede, {MEDIA.gravi}{" "}
                    per scheda).
                  </li>
                  <li>
                    <strong>Standard citato:</strong> le etichette sono scritte a mano dai compilatori (
                    {ETICHETTE.mortali} forme diverse nei mortali, {ETICHETTE.gravi} nei gravi) e vengono
                    raggruppate con una regola dichiarata prima di contarle.
                  </li>
                  <li>
                    <strong>Ruolo e modulazione:</strong> un fattore è determinante o modulatore; se
                    modulatore, peggiora o migliora la situazione.
                  </li>
                </ul>
              </section>
              <section className="modal-section">
                <h3 className="modal-section-title">3. Limitazioni</h3>
                <p className="modal-text">
                  La scheda Infor.MO è compilata a posteriori e descrive l&apos;incidente, non l&apos;intera
                  azienda; &quot;fattore non valutato&quot; è una casella della scheda, non la prova che un
                  documento di valutazione dei rischi mancasse. Metodo completo in{" "}
                  <Link href="/fonti">Fonti e metodo</Link>.
                </p>
              </section>
            </InfoModalButton>
          </div>
        </header>

        <section className="answer-box" aria-labelledby="risposta-diretta">
          <h2 id="risposta-diretta">Come viene classificato un fattore di rischio in Infor.MO?</h2>
          <p style={{ margin: "var(--space-4) 0 0", fontSize: "1.12rem", lineHeight: 1.6 }}>
            Ogni scheda descrive l&apos;incidente e, per ciascun fattore, dice che ruolo ha avuto, se ha
            peggiorato o migliorato la situazione, se al momento dell&apos;incidente era stato valutato e
            quale norma viene citata. Sui {mille(FATTORI_MORTALI)} fattori dei casi mortali,{" "}
            <strong>
              {decimale(quota(valore(VALUTAZIONE, "Fattore non valutato", "mortali"), FATTORI_MORTALI), 1)}%
            </strong>{" "}
            risulta non valutato e{" "}
            <strong>
              {decimale(quota(valore(VALUTAZIONE, "Fattore sufficientemente valutato", "mortali"), FATTORI_MORTALI), 1)}%
            </strong>{" "}
            sufficientemente valutato.
          </p>
        </section>

        <section className="brief" aria-labelledby="in-breve">
          <h2 id="in-breve">In breve</h2>
          <ul>
            <li>
              {mille(FATTORI_MORTALI)} fattori su {mille(CASI_CON_FATTORI_MORTALI)} schede di casi mortali,{" "}
              {PERIODO}
            </li>
            <li>{mille(FATTORI_GRAVI)} fattori su {mille(CASI_CON_FATTORI_GRAVI)} schede di casi gravi</li>
            <li>
              Media {MEDIA.mortali} fattori per scheda nei mortali, {MEDIA.gravi} nei gravi
            </li>
            <li>
              Standard citato: {ETICHETTE.mortali} forme diverse nei mortali e {ETICHETTE.gravi} nei gravi, che
              la regola di lettura riduce a {GRUPPI.length} gruppi
            </li>
            <li>
              Non valutato: {decimale(quota(valore(VALUTAZIONE, "Fattore non valutato", "mortali"), FATTORI_MORTALI), 1)}%
              dei fattori nei mortali,{" "}
              {decimale(quota(valore(VALUTAZIONE, "Fattore non valutato", "gravi"), FATTORI_GRAVI), 1)}% nei
              gravi
            </li>
          </ul>
        </section>

        <Section title="Le quattro domande della scheda">
          <p style={{ margin: 0 }}>
            Le quattro dimensioni sono quattro letture dello stesso insieme di fattori, non quattro
            popolazioni: lo stesso fattore ha un ruolo, una modulazione, una casella di valutazione e uno
            standard citato. Per questo le quote di ogni tabella si leggono sul totale dei fattori e non si
            sommano tra loro.
          </p>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>Le dimensioni che Infor.MO codifica per ogni fattore, spiegate senza gergo.</caption>
            <thead>
              <tr>
                <th scope="col">Dimensione</th>
                <th scope="col">La domanda che pone</th>
                <th scope="col">Valori possibili</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Valutazione</th>
                <td>Al momento dell&apos;incidente quel fattore era stato considerato nella valutazione dei rischi?</td>
                <td>sufficientemente, insufficientemente, non valutato, non indicata</td>
              </tr>
              <tr>
                <th scope="row">Ruolo</th>
                <td>Il fattore ha causato l&apos;evento o ha cambiato le conseguenze?</td>
                <td>determinante, modulatore</td>
              </tr>
              <tr>
                <th scope="row">Modulazione</th>
                <td>Se ha cambiato le conseguenze, in che verso?</td>
                <td>non modulato, peggiorativa, migliorativa</td>
              </tr>
              <tr>
                <th scope="row">Standard</th>
                <td>Quale regola, norma o prassi la scheda cita accanto al fattore?</td>
                <td>legge, norma di buona tecnica, standard aziendale, non indicato</td>
              </tr>
            </tbody>
          </table>
            </div>
        </Section>

        <Section title="Che ruolo ha avuto il fattore">
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>
              {PERIODO}. Conteggi dei fattori, non delle schede: un caso può avere più fattori.
            </caption>
            <thead>
              <tr>
                <th scope="col">Voce</th>
                <th scope="col">Casi mortali</th>
                <th scope="col">Casi gravi</th>
              </tr>
            </thead>
            <tbody>
              {RUOLO.map((v) => (
                <tr key={v.nome}>
                  <th scope="row">Ruolo: {v.nome.toLowerCase()}</th>
                  <td>
                    {mille(v.mortali)} ({decimale(quota(v.mortali, FATTORI_MORTALI), 1)}%)
                  </td>
                  <td>
                    {mille(v.gravi)} ({decimale(quota(v.gravi, FATTORI_GRAVI), 1)}%)
                  </td>
                </tr>
              ))}
              {MODULAZIONE.map((v) => (
                <tr key={v.nome}>
                  <th scope="row">Modulazione: {v.nome.toLowerCase()}</th>
                  <td>
                    {mille(v.mortali)} ({decimale(quota(v.mortali, FATTORI_MORTALI), 1)}%)
                  </td>
                  <td>
                    {mille(v.gravi)} ({decimale(quota(v.gravi, FATTORI_GRAVI), 1)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p style={{ margin: 0 }}>
            Le due righe non sono due classifiche. &quot;Non modulato&quot; coincide con &quot;determinante&quot;
            quasi esattamente: 5.830 contro 5.830 nei casi mortali e 5.003 contro 5.000 nei gravi, dove restano
            3 fattori non classificati. Sono la stessa informazione letta due volte, quindi non si sommano.
          </p>
        </Section>

        <Section title="Se il fattore era stato valutato">
          <p style={{ margin: 0 }}>
            Le quattro caselle dicono se la scheda ha tenuto conto di quel fattore, non se in azienda esisteva un
            documento di valutazione dei rischi.
          </p>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>{PERIODO}. Quota sul totale dei fattori codificati in ciascun archivio.</caption>
            <thead>
              <tr>
                <th scope="col">Valutazione</th>
                <th scope="col">Casi mortali</th>
                <th scope="col">Casi gravi</th>
              </tr>
            </thead>
            <tbody>
              {VALUTAZIONE.map((v) => (
                <tr key={v.nome}>
                  <th scope="row">{v.nome}</th>
                  <td>
                    {mille(v.mortali)} ({decimale(quota(v.mortali, FATTORI_MORTALI), 1)}%)
                  </td>
                  <td>
                    {mille(v.gravi)} ({decimale(quota(v.gravi, FATTORI_GRAVI), 1)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p style={{ margin: 0 }}>
            La tabella si ferma qui, e il report con lei. Il numero che molti cercano, quanti documenti di
            valutazione dei rischi mancassero, non si ricava da questi dati: &quot;fattore non valutato&quot; è
            una casella compilata a posteriori sulla scheda dell&apos;incidente.
          </p>
        </Section>

        <Section title="Quale standard viene citato">
          <p style={{ margin: 0 }}>
            Le etichette sono scritte a mano: senza raggrupparle si misura come vengono compilate le schede,
            non quali norme vengono citate.
          </p>
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>
              {ETICHETTE.mortali} etichette grezze nei mortali e {ETICHETTE.gravi} nei gravi, raggruppate in{" "}
              {GRUPPI.length} gruppi con la regola scritta in src/lib/informo-standard.ts: maiuscole, punti e
              spazi non contano; &quot;d.lgs&quot;, &quot;dlgs&quot;, &quot;dlg&quot;, &quot;d.lvo&quot; sono la
              stessa sigla; qualunque menzione di 81/08 o 81/2008, anche scritta 81/o8, 81-2008 o con il solo
              numero di articolo, va nel Testo unico. Restano fuori {AMBIGUE.etichetteMortali} etichette nei
              mortali ({AMBIGUE.casiMortali} fattori) e {AMBIGUE.etichetteGravi} nei gravi ({AMBIGUE.casiGravi}),
              che citano &quot;81&quot; in una forma non riconducibile e non vengono attribuite d&apos;ufficio.
            </caption>
            <thead>
              <tr>
                <th scope="col">Gruppo</th>
                <th scope="col">Etichette</th>
                <th scope="col">Casi mortali</th>
                <th scope="col">Casi gravi</th>
              </tr>
            </thead>
            <tbody>
              {GRUPPI.map((g) => (
                <tr key={g.gruppo}>
                  <th scope="row">{g.gruppo}</th>
                  <td>{g.etichette}</td>
                  <td>
                    {mille(g.mortali)} ({decimale(quota(g.mortali, FATTORI_MORTALI), 1)}%)
                  </td>
                  <td>
                    {mille(g.gravi)} ({decimale(quota(g.gravi, FATTORI_GRAVI), 1)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          <p style={{ margin: 0 }}>
            Dopo il raggruppamento resta una lettura sola: quasi metà dei fattori cita il Testo unico, un terzo
            non indica niente. Il confronto tra singoli articoli non è utilizzabile come classifica, perché la
            scelta dell&apos;articolo dipende da chi compila la scheda.
          </p>
        </Section>

        <Section title="Che tipo di fattore è">
          <div className="tabella-scroll">
            <table className="report-table">
            <caption>{PERIODO}. Quota sul totale dei fattori codificati.</caption>
            <thead>
              <tr>
                <th scope="col">Tipo</th>
                <th scope="col">Casi mortali</th>
                <th scope="col">Casi gravi</th>
              </tr>
            </thead>
            <tbody>
              {TIPO.map((v) => (
                <tr key={v.nome}>
                  <th scope="row">{v.nome}</th>
                  <td>
                    {mille(v.mortali)} ({decimale(quota(v.mortali, FATTORI_MORTALI), 1)}%)
                  </td>
                  <td>
                    {mille(v.gravi)} ({decimale(quota(v.gravi, FATTORI_GRAVI), 1)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
        </Section>

        <Section title="Cosa non dice">
          <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: 6 }}>
            <li>
              Conta i fattori, non gli incidenti: una scheda può averne più di uno, quindi le quote non sommano
              a 100 schede.
            </li>
            <li>
              &quot;Fattore non valutato&quot; è una casella della scheda compilata a posteriori, non la prova
              che un documento di valutazione dei rischi mancasse.
            </li>
            <li>
              La scheda descrive l&apos;incidente, non l&apos;azienda: non dice quante ore di formazione erano
              state fatte né quali misure erano in campo.
            </li>
            <li>
              I casi arrivano solo dove esiste un procedimento penale o un accertamento: non è un campione
              casuale degli infortuni.
            </li>
            <li>Lo standard citato riflette anche come è scritta la scheda, non solo quale norma era applicabile.</li>
            <li>Periodo {PERIODO}: non si somma ai dati 2021-2025 delle denunce, che vengono da un&apos;altra fonte.</li>
          </ul>
        </Section>

        <p className="source-note">
          Fonte: INAIL Infor.MO, schede dei casi mortali ({mille(CASI_CON_FATTORI_MORTALI)}) e dei casi gravi (
          {mille(CASI_CON_FATTORI_GRAVI)}), {PERIODO}; estrazione novembre 2026. Metodo completo nella pagina{" "}
          <Link href="/fonti">Fonti e metodo</Link>.
        </p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articoloReport({
              percorso: "/report/informo-come-classifica-i-fattori",
              titolo: "Come Infor.MO classifica i fattori di rischio",
              descrizione:
                "Ruolo, modulazione, valutazione e standard citato nelle schede Infor.MO 2010-2024, con i limiti della scheda.",
              dataModifica: "2026-12-17",
            }),
            briciole("/report/informo-come-classifica-i-fattori", "Come Infor.MO classifica i fattori"),
          ]),
        }}
      />
    </div>
  );
}
