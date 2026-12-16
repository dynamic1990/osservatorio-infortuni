import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { InfoModalButton } from "@/components/ui/info-modal";
import { HomeKpiStrip } from "@/components/home/home-kpi-strip";
import { HomeTrendPanel } from "@/components/home/home-trend-panel";
import { HomeRegionPanel } from "@/components/home/home-region-panel";
import { IconArrowUpRight } from "@/components/ui/icone";
import { HeroSearch } from "@/components/home/hero-search";
import { porte } from "@/lib/temi";
import { datasetInfortuni } from "@/lib/structured-data";
import { getTrendDati } from "@/lib/trend-home";
import serieDecennale from "@/data/generated/inail-serie-decennale.json";
import {
  IconTemaAndamento,
  IconTemaMortali,
  IconTemaSettori,
  IconTemaTerritori,
  IconTemaLavoratori,
  IconTemaQuando,
  IconTemaGravita,
  IconTemaEuropa,
} from "@/components/home/home-icons";

export const revalidate = 86_400;

/* Testo del blocco che porta ai report, in attesa della versione definitiva
   del CCO. Vive qui e in nessun altro posto: quando arriva il testo si
   cambiano due stringhe in questa costante, non il markup. */
const TESTI_REPORT = {
  riga: "TESTO IN ATTESA DI CONFERMA: una riga che invita a consultare i report per approfondire il fenomeno infortunistico.",
  pulsante: "TESTO IN ATTESA DI CONFERMA",
};

// Numeri della hero, calcolati dalla serie storica: la media giornaliera dei
// morti e il minimo della serie. Nessuno dei due e' scritto a mano, cosi'
// quando l'ETL aggiorna i dati la hero cambia con loro.
const datiTrend = getTrendDati();

const serieStorica = (serieDecennale as unknown as {
  serie: { anno: number; totale: number; itinere?: number; mortali: number }[];
}).serie;
const ultimo = serieStorica[serieStorica.length - 1];
const minimo = serieStorica.reduce((a, b) => (b.mortali < a.mortali ? b : a));
const annoUltimo = ultimo.anno;
// Media aritmetica giornaliera: totale dell'anno diviso i giorni reali
// dell'anno, non 365. Il 2024 e' bisestile, e "al giorno" su un anno di 366
// giorni e' un numero diverso. Non e' una frequenza osservata: e' una media,
// e la didascalia lo dice.
function giorniAnno(anno: number): number {
  return (anno % 4 === 0 && anno % 100 !== 0) || anno % 400 === 0 ? 366 : 365;
}
const decimaleGiorno = (ultimo.mortali / giorniAnno(ultimo.anno)).toFixed(1).replace(".", ",");

function milleStr(n: number): string {
  // Separatore delle migliaia esplicito: dipendere dal locale del runtime
  // significherebbe "1089" su un server configurato in inglese.
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// La home resta l'unica pagina il cui titolo non passa dal template: e' gia'
// completo e la coda "| Osservatorio Infortuni" lo allungherebbe oltre i 60
// caratteri. absolute lo lascia com'e'.
export const metadata: Metadata = {
  ...metaPagina({
    percorso: "/",
    titolo: "Osservatorio Infortuni sul Lavoro: dati INAIL",
    descrizione:
      "Dati INAIL sugli infortuni sul lavoro in Italia: denunce, casi mortali e incidenza per regione, settore ATECO e comparto, con benchmark Eurostat.",
  }),
  title: {
    absolute: "Osservatorio Infortuni sul Lavoro: dati INAIL",
  },
};

// Le otto porte, raggruppate per la domanda che pongono al lettore. In home
// comparivano come otto riquadri identici: nessuna gerarchia, quindi nessun
// percorso. In due blocchi da quattro ognuno ha un tema e una ragione per
// stare dove sta: prima "quanto e dove", poi "chi e come".
const PORTE = [
  {
    href: "/temi/andamento",
    titolo: "Infortuni e trend",
    icona: IconTemaAndamento,
    dato: porte.andamento.dato,
    nota: porte.andamento.nota,
  },
  {
    href: "/temi/andamento#serie-storica",
    titolo: "Morti sul lavoro",
    icona: IconTemaMortali,
    dato: porte.mortali.dato,
    nota: porte.mortali.nota,
  },
  {
    href: "/temi/comparti",
    titolo: "Settori produttivi",
    icona: IconTemaSettori,
    dato: porte.settori.dato,
    nota: porte.settori.nota,
  },
  {
    href: "/temi/territori",
    titolo: "Territori",
    icona: IconTemaTerritori,
    dato: porte.territori.dato,
    nota: porte.territori.nota,
  },
  {
    href: "/temi/persone",
    titolo: "Lavoratori",
    icona: IconTemaLavoratori,
    dato: porte.persone.dato,
    nota: porte.persone.nota,
  },
  {
    href: "/temi/gravita#giorno-settimana",
    titolo: "Quando accadono",
    icona: IconTemaQuando,
    dato: porte.quando.dato,
    nota: porte.quando.nota,
  },
  {
    href: "/temi/gravita",
    titolo: "Gravità e conseguenze",
    icona: IconTemaGravita,
    dato: porte.gravita.dato,
    nota: porte.gravita.nota,
  },
  {
    href: "/temi/europa",
    titolo: "Confronto europeo",
    icona: IconTemaEuropa,
    dato: porte.europa.dato,
    nota: porte.europa.nota,
  },
];

export default function HomePage() {
  return (
    <div className="shell home">
      {/* Dataset in testa alla home: e' la pagina che i motori di risposta
          usano come punto d'ingresso. Il JSON-LD dichiara cosa contiene
          l'osservatorio e con quale licenza, senza aggiungere una riga
          visibile. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetInfortuni()) }}
      />
      {/* Hero: il titolo dice di cosa si tratta, il pannello scuro dice
          quanto costa. Non c'e' una fotografia di repertorio: su un sito di
          dati l'immagine che vale e' la cifra. */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <span aria-hidden="true">Dati INAIL &middot; ISTAT &middot; Eurostat</span>
          </div>
          <h1 id="hero-title" className="hero-title">
            Infortuni sul lavoro
            <br />
            in Italia, <em>anno per anno</em>
          </h1>
          <p>
            Denunce, casi mortali e tassi di incidenza calcolati sugli occupati, dal 2014
            all&apos;ultimo anno consolidato. Ogni cifra dichiara fonte, periodo e limiti.
          </p>
          {/* Autore: era nell'header prima del restyling. Su un sito il cui
              unico capitale e' la credibilita', la firma non e' vanita': e'
              la ragione per cui un numero vale piu' di un altro. */}
          <p className="hero-byline">
            A cura di <strong>Damiano Salvati</strong>, ingegnere della sicurezza
          </p>

          <HeroSearch />

          <div className="hero-actions">
            <a className="button button-primary" href="/temi">
              Esplora <span aria-hidden="true">&rarr;</span>
            </a>
            <a className="button button-ghost" href="/progetto">
              Il progetto
            </a>
            <InfoModalButton />
          </div>
        </div>

        {/* Al posto della fotografia di repertorio: il numero che la pagina
            non dice altrove. La media giornaliera e' il dato che
            resta in testa, e non ha bisogno di due persone sorridenti che
            guardano un cantiere. */}
        <div className="hero-visual hero-umber">
          <div className="hero-umber-inner">
            <span className="hero-umber-cifra">{decimaleGiorno}</span>
            <span className="hero-umber-testo">
              morti sul lavoro al giorno
              <em>
                media aritmetica del {annoUltimo} in Italia: {milleStr(ultimo.mortali)} casi su{" "}
                {giorniAnno(ultimo.anno)} giorni
              </em>
            </span>
            <span className="hero-umber-nota">
              {milleStr(ultimo.mortali)} in dodici mesi. Il minimo della serie
              resta {milleStr(minimo.mortali)} nel {minimo.anno}.
            </span>
          </div>
        </div>
      </section>

      {/* 2. Numeri principali: sintesi dell'ultimo anno consolidato */}
      <HomeKpiStrip />

      {/* 3. Insight: andamento nel tempo e classifica territoriale */}
      <section className="insights-grid" aria-label="Andamento e territorio">
        <article className="panel">
          <HomeTrendPanel dati={datiTrend} />
        </article>
        <article className="panel" id="mappa-regioni">
          <div className="panel-heading">
            <h2>Infortuni per regione</h2>
            <span className="panel-heading-unit">per 1.000 occupati</span>
          </div>
          <HomeRegionPanel />
        </article>
      </section>

      {/* 4. Esplora per tematiche: otto porte d'ingresso, una per domanda.
             Le stesse card compaiono anche in /temi, ma qui servono a
             orientare chi arriva senza sapere da dove cominciare. */}
      <div className="home-section-head">
        <div>
          <h2>Esplora per temi</h2>
          <p>Otto percorsi di lettura, uno per domanda.</p>
        </div>
        <a href="/temi">Vedi tutti i temi &rarr;</a>
      </div>

      <nav className="shortcut-grid" aria-label="Temi di esplorazione">
        {PORTE.map((p) => (
          <a className="shortcut" key={p.titolo} href={p.href}>
            <span className="shortcut-icon">
              <p.icona />
            </span>
            <span className="shortcut-text">
              <b>{p.titolo}</b>
              <p>
                {p.dato} <span className="shortcut-nota">{p.nota}</span>
              </p>
            </span>
            <span className="arrow" aria-hidden="true">
              <IconArrowUpRight size={14} strokeWidth={2.2} />
            </span>
          </a>
        ))}
      </nav>

      {/* 5. I report. Prima qui c'erano tre domande frequenti con la risposta
             in una riga: ma quella risposta la dà già il report, per esteso e
             con la fonte. Un invito e un pulsante fanno lo stesso lavoro senza
             duplicare il contenuto, e portano dove il lettore può verificare. */}
      <section className="home-report" aria-labelledby="home-report-invito">
        <h2 className="home-report-invito" id="home-report-invito">
          {TESTI_REPORT.riga}
        </h2>
        <a className="button button-primary home-report-pulsante" href="/report">
          {TESTI_REPORT.pulsante} <span aria-hidden="true">&rarr;</span>
        </a>
      </section>
    </div>
  );
}
