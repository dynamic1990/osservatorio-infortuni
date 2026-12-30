import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { CronacaInfortuniClient } from "@/components/charts/cronaca-infortuni-client";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import news from "@/data/generated/news-infortuni.json";
import { PageHero } from "@/components/ui/page-hero";
import { InfoTip, Approfondimento } from "@/components/ui/info-tip";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import { mille } from "@/components/home/format-home";

export const revalidate = 86_400;

// Copertura reale dell'archivio: il dataset si costruisce giorno per giorno e
// la finestra massima (365) non è la copertura. Dichiarare 365 quando i dati
// arrivano a 90 giorni è falso.
const COPERTURA = (news as unknown as { copertura?: { giorni?: number; dal?: string; al?: string } }).copertura;
const COVER = COPERTURA?.giorni ?? 0;
const TOTALE = (news as unknown as { notizie: { regione?: string | null }[] }).notizie.length;
const CON_LUOGO = (news as unknown as { notizie: { regione?: string | null }[] }).notizie.filter((n) => n.regione).length;
const STATS = (news as unknown as {
  stats: {
    ultimi7: { mortali: number; gravi: number; totale: number };
    mese: { etichetta?: string; mortali: number; totale: number };
  };
}).stats;
const MESE = STATS.mese.etichetta?.toLowerCase() ?? "dicembre";
const dataBreve = (iso?: string) => (iso ? iso.split("-").reverse().join("/") : "—");

export const metadata: Metadata = metaPagina({
  percorso: "/cronaca-infortuni",
  titolo: "Cronaca di infortuni",
  descrizione:
    "Rassegna stampa automatica degli infortuni gravi e mortali in Italia: KPI di periodo, mappa regionale e timeline filtrabile. Non sono dati INAIL.",
  tipo: "website",
});

export default function CronacaInfortuniPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/cronaca-infortuni", "Cronaca di infortuni")) }}
      />
      <PageHero
        eyebrow="Rassegna stampa · Google News RSS"
        titolo="Cronaca di infortuni"
        lede={
          <>
            Gli infortuni gravi e mortali raccontati dai giornali italiani, giorno per giorno.
            Una rassegna automatica legge le testate nazionali e locali, scarta gli articoli che
            non riguardano il lavoro e mette in ordine i fatti rimasti.
          </>
        }
        meta={
          <>
            <span>Aggiornamento giornaliero</span>
            <span>{COPERTURA?.dal && COPERTURA?.al ? `Copertura: ${COPERTURA.dal.split("-").reverse().join("/")} - ${COPERTURA.al.split("-").reverse().join("/")}` : `Copertura: ${COVER} giorni`}</span>
            <span>Ogni voce rimanda all&apos;articolo originale</span>
          </>
        }
      />

      <RispostaBreve id="risposta-cronaca">
        <p>
          L&apos;archivio copre {COVER} giorni di cronaca, dal {dataBreve(COPERTURA?.dal)} al{" "}
          {dataBreve(COPERTURA?.al)}: {mille(TOTALE)} eventi gravi o mortali raccontati dalla stampa
          italiana, con {mille(STATS.ultimi7.totale)} voci negli ultimi sette giorni
          ({mille(STATS.ultimi7.mortali)} mortali e {mille(STATS.ultimi7.gravi)} gravi). Nel mese di{" "}
          {MESE} sono {mille(STATS.mese.totale)} eventi, di cui {mille(STATS.mese.mortali)} mortali. Il luogo è noto per{" "}
          {mille(CON_LUOGO)} eventi su {mille(TOTALE)}, perché viene letto dal titolo. Non sono dati INAIL:
          sono un indicatore congiunturale della cronaca, e un evento raccontato da più testate pesa una
          volta sola.
        </p>
      </RispostaBreve>

      {/* Come si legge la cronaca.
          Prima erano due paragrafi pieni che spingevano la timeline sotto la
          piega: chi arriva qui vuole leggere i fatti, non la tassonomia. Ma
          il tag cambia il significato di una voce, quindi la legenda resta
          visibile e compatta; quello che serve una volta sola va nel
          richiudibile. Il limite "non sono dati INAIL" resta in chiaro: e'
          un'avvertenza, non un approfondimento. */}
      <section className="doc-section" aria-label="Come si legge la cronaca">
        <div className="doc-section-head">
          <h2>Come si legge la cronaca</h2>
        </div>
        <p className="cronaca-legenda-intro">
          Ogni voce porta un tag. Il tag riflette la natura dell&apos;articolo, non la gravità
          accertata.
        </p>
        <ul className="cronaca-legenda">
          <li>
            <span className="cronaca-tag cronaca-tag-mortale">mortale</span>
            <span>l&apos;articolo racconta un infortunio con esito fatale</span>
          </li>
          <li>
            <span className="cronaca-tag cronaca-tag-grave">grave</span>
            <span>
              l&apos;evento non è mortale ma ha conseguenze serie
              <InfoTip termine="conseguenze serie">
                Amputazioni, prognosi riservata, ricovero in rianimazione. La distinzione la fa
                l&apos;articolo, non una scheda clinica: se la testata scrive «grave» o descrive
                un&apos;amputazione, la voce finisce qui.
              </InfoTip>
            </span>
          </li>
          <li>
            <span className="cronaca-tag cronaca-tag-analisi">analisi</span>
            <span>
              un approfondimento che commenta i numeri, non un nuovo infortunio
              <InfoTip termine="approfondimento">
                Bilanci di periodo, dati INAIL, appelli delle associazioni, cerimonie e processi.
                Anche quando citano «morti sul lavoro» non aggiungono una vittima al conteggio:
                per questo stanno in una categoria a parte.
              </InfoTip>
            </span>
          </li>
        </ul>
        <p className="cronaca-limite">
          I numeri di questa pagina sono un indicatore congiunturale della rassegna stampa:{" "}
          <strong>non sostituiscono</strong> i dati ufficiali INAIL, che stanno nella sezione
          statistiche.
        </p>
        <Approfondimento titolo="Perché il tag non cambia nel tempo">
          <p>
            Il tag descrive l&apos;articolo nel momento in cui è stato pubblicato. Se un ferito
            grave muore giorni dopo, la voce resta classificata come grave: riclassificarla
            significherebbe riscrivere la cronaca a posteriori, e il conteggio non coinciderebbe
            più con quello che i giornali hanno raccontato quel giorno. Per i casi mortali
            accertati il riferimento è la serie INAIL, non questa pagina.
          </p>
          <p>
            Le testate che raccontano lo stesso infortunio vengono raggruppate in un unico evento:
            quando apri una voce vedi quante fonti l&apos;hanno ripresa, ma nel conteggio l&apos;evento
            pesa una volta sola.
          </p>
          <p>
            Lo stesso evento può comparire più volte, e due fatti diversi nello stesso territorio
            possono finire in una sola voce quando condividono un aggancio forte, per esempio
            un&apos;impalcatura: a Mazara del Vallo il gruppo del 40enne comprendeva anche un ferito
            di Licata e un grave di Lampedusa. Nell&apos;archivio attuale sono separati, ma un falso
            positivo con lo stesso esito resta possibile; il numero di eventi non coincide quindi
            con il numero di vittime.
          </p>
          <p>
            Nelle località fuori elenco un articolo di cordoglio e uno su un ferito grave («è grave»)
            nello stesso paese possono essere uniti come follow-up dello stesso fatto: il testo è
            identico a quello di una persona morta dopo un ferimento grave.
          </p>
        </Approfondimento>
      </section>

      <CronacaInfortuniClient />

      <LinkCorrelati pagina="cronaca" />
    </div>
  );
}
