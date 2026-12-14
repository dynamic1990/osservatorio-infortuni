import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, datasetInfortuni, faqAndamento } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import { ThemeHero } from "@/components/temi/theme-hero";
import { ScaricaDati } from "@/components/ui/scarica-dati";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { SerieDecennaleWidget } from "@/components/charts/serie-decennale-widget";
import { TrendDoppiaScalaWidget } from "@/components/charts/trend-doppia-scala-widget";
import { MezzoItinereWidget } from "@/components/charts/mezzo-itinere-widget";
import { HeroCongiunturaleKpi } from "@/components/charts/hero-congiunturale-kpi";
import { GiornatePerseWidget } from "@/components/charts/giornate-perse-widget";
import { andamento, territorio, ANNO_CORRENTE, ANNO_PRECEDENTE } from "@/lib/temi";
import { mille, decimale } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/andamento",
  titolo: "Andamento degli infortuni sul lavoro",
  descrizione:
    "Dodici anni di denunce INAIL e casi mortali, con il tasso di incidenza normalizzato sugli occupati ISTAT/Eurostat: come cambia il fenomeno infortunistico dal 2014 al 2025, al netto delle variazioni della platea occupazionale.",
  tipo: "website",
});

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");
const pct = (n: number) => `${segno(n)}${Math.abs(n).toFixed(1).replace(".", ",")}%`;

// La pagina risponde a tre domande in ordine: dove siamo adesso (congiunturale
// a pari periodo), da dove veniamo (serie lunga), e che cosa cambia quando si
// separa il lavoro dall'itinere. Ogni sezione ha un grafico diverso: prima ne
// aveva quattro, tre dei quali ridisegnavano la stessa serie in tre modi e
// costringevano a ricominciare la lettura da capo ogni volta.
export default function AndamentoTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([datasetInfortuni(), faqAndamento(), briciole("/temi/andamento", "Andamento degli infortuni sul lavoro")]) }}
      />

      <ThemeHero
        aggiornatoIl={dataGenerazione("src/data/generated/inail-multidimensionale.json")}
        eyebrow="Tempo"
        titolo={
          <>
            Come cambiano
            <br />
            gli <em>infortuni</em>
          </>
        }
        descrizione="Prima il confronto con l'anno precedente, poi la serie lunga. I numeri assoluti da soli ingannano: quando l'occupazione cresce, più denunce possono voler dire più lavoro e non più rischio. Per questo accanto ai volumi c'è sempre il tasso sugli occupati."
        kpi={[
          {
            etichetta: "Denunce",
            valore: mille(andamento.casi),
            nota: `${pct(andamento.casiDelta.percentuale)} vs ${ANNO_PRECEDENTE}`,
            direzione: andamento.casiDelta.direzione,
          },
          {
            etichetta: "Casi mortali",
            valore: mille(andamento.mortali),
            nota: `${pct(andamento.mortaliDelta.percentuale)} vs ${ANNO_PRECEDENTE}`,
            direzione: andamento.mortaliDelta.direzione,
          },
          {
            etichetta: "Infortuni ogni 1.000 occupati",
            valore: decimale(territorio.indiceNazionale, 2),
            nota: `stessa unità di misura del resto del sito (${territorio.anno})`,
          },
          {
            etichetta: "Minimo dei mortali nella serie",
            valore: mille(andamento.mortaliMinimo),
            nota: `dal ${andamento.primoAnnoSerie} al ${andamento.ultimoAnnoSerie}`,
          },
        ]}
      />

      {/* Risposta diretta: la domanda del titolo, in due righe, prima dei
          grafici. Non ripete il lede: dice il numero e il confronto. E' il
          blocco che un motore di risposta cita senza aprire il resto. */}
      <section className="risposta-breve" aria-labelledby="risposta-breve">
        <h2 id="risposta-breve">In breve</h2>
        <p>
          Nel {ANNO_CORRENTE} l&apos;INAIL ha registrato <strong>{mille(andamento.casi)} denunce</strong> di
          infortunio sul lavoro, {pct(andamento.casiDelta.percentuale)} sul {ANNO_PRECEDENTE}, e{" "}
          <strong>{mille(andamento.mortali)} casi mortali</strong>,{" "}
          {pct(andamento.mortaliDelta.percentuale)}. Il tasso di incidenza è{" "}
          {decimale(territorio.indiceNazionale, 2)} ogni 1.000 occupati: il numero che permette di
          dire se il fenomeno è cambiato davvero, al netto di quanti lavorano.
        </p>
      </section>

      <section className="tema-panel" id="punto-di-partenza">
        <div className="tema-panel-head">
          <h2>Il punto di partenza: {ANNO_CORRENTE} contro {ANNO_PRECEDENTE}</h2>
          <p>
            Dati provvisori del periodo gennaio-ottobre messi a confronto con lo stesso periodo
            dell&apos;anno prima: è l&apos;unico confronto che non risente dei mesi ancora mancanti.
          </p>
        </div>
        <HeroCongiunturaleKpi />
      </section>

      <section className="tema-panel" id="serie-storica">
        <div className="tema-panel-head">
          <h2>Serie storica, 2014-2025</h2>
          <p>
            Dodici anni di denunce e casi mortali accanto agli occupati ISTAT/Eurostat. Ogni barra è
            un anno: il picco COVID del 2020 e il consolidamento successivo si leggono lungo l&apos;asse,
            non in un numero aggregato.
          </p>
        </div>
        <SerieDecennaleWidget />
      </section>

      <section className="tema-panel" id="mese-per-mese">
        <div className="tema-panel-head">
          <h2>Mese per mese</h2>
          <p>
            La stessa serie letta a passo mensile, per vedere dove cadono i mesi pieni e quelli
            vuoti. I mesi recenti sono provvisori: non si sommano agli anni consolidati.
          </p>
        </div>
        <HomeTrendPanel />
      </section>

      <section className="tema-panel" id="evoluzione-incidenza">
        <div className="tema-panel-head">
          <h2>Occasione di lavoro e in itinere, 2020-2025</h2>
          <p>
            Dal 2020 i microdati INAIL permettono di separare i due fenomeni. Le barre sono le
            denunce delle modalità scelte, la linea il tasso ogni 1.000 occupati: quando divergono,
            la spiegazione sta nella platea occupazionale, non nel rischio.
          </p>
        </div>
        <TrendDoppiaScalaWidget />
      </section>

      {/* Le giornate perse stanno qui e non in /temi/gravita: quella pagina
          parla di quanto e' grave un singolo evento (menomazione, durata per
          caso), questa di quanto tempo si perde in totale. Sono due domande
          diverse, e il numero che risponde alla seconda non e' la somma di
          nessuna riga della prima. */}
      <section className="tema-panel" id="giornate-perse">
        <div className="tema-panel-head">
          <h2>Quanto lavoro si perde</h2>
          <p>
            Le denunce dicono quante volte accade, non quanto pesa. Le giornate di inabilità
            indennizzate dicono il tempo di lavoro che un infortunio porta via: nel 2025 sono{" "}
            <strong>10,3 milioni</strong>, circa 444 ogni 1.000 occupati. Ma quell&apos;anno ha ancora
            il 4,6% delle pratiche aperte, quindi la cifra è un minimo, non un consuntivo: qui sotto
            c&apos;è anche quanto vale a pratica chiusa, e su quale prova si regge la stima.
          </p>
        </div>
        <GiornatePerseWidget />
      </section>

      {/* Il mezzo di trasporto sta qui e non in /temi/persone: non e' una
          caratteristica della persona, e' la modalita' dell'incidente. Su
          questa pagina, che parla di come cambia il fenomeno, ha un senso
          perche' ne mostra una componente che nessun altro grafico isola. */}
      <section className="tema-panel" id="mezzo-di-trasporto">
        <div className="tema-panel-head">
          <h2>Il veicolo, quasi solo nel tragitto</h2>
          <p>
            La presenza di un mezzo di trasporto non e&apos; una serie da leggere da sola: il 98%
            dei casi con un veicolo coinvolto e&apos; gia&apos; un infortunio in itinere, quindi
            un grafico dei volumi ripeterebbe la curva qui sopra. La domanda che aggiunge
            qualcosa e&apos; un&apos;altra: dentro l&apos;itinere, quanta parte coinvolge un
            veicolo.
          </p>
        </div>
        <MezzoItinereWidget />
      </section>
    
      <ScaricaDati />
    </div>
  );
}
