import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { ThemeHero } from "@/components/temi/theme-hero";
import { GravitaDurataWidget } from "@/components/charts/gravita-durata-widget";
import { StagionalitaWidget } from "@/components/charts/stagionalita-widget";
import { SettimanaWidget } from "@/components/charts/settimana-widget";
import { InfoModalButton } from "@/components/ui/info-modal";
import { persone } from "@/lib/temi";
import { mille, decimale } from "@/components/home/format-home";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import multidim from "@/data/generated/inail-multidimensionale.json";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/gravita",
  titolo: "Gravità e durata degli infortuni",
  descrizione:
    "Grado di menomazione, durata dell'inabilità, stagionalità e giorno della settimana: quanto pesa un infortunio oltre il conteggio.",
  tipo: "website",
});

// Ultimo anno consolidato e sue classi: il blocco risposta non scrive cifre a
// mano, le prende dal dataset che alimenta anche i grafici sotto.
const MD = multidim as unknown as {
  anniDisponibili: string[];
  perAnno: Record<string, {
    totale: number;
    durataMedia: number;
    gravita: Record<string, number>;
    durata: Record<string, number>;
  }>;
};
const ANNO = MD.anniDisponibili[MD.anniDisponibili.length - 1];
const ANNO_DATI = MD.perAnno[ANNO];
const totaleAnno = ANNO_DATI.totale;
const gravita = ANNO_DATI.gravita;
const durata = ANNO_DATI.durata;
const durataMedia = ANNO_DATI.durataMedia;

export default function GravitaTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/temi/gravita", "Gravità e durata degli infortuni")) }}
      />
      <ThemeHero
        eyebrow="Conseguenze"
        titolo={
          <>
            Quanto pesa
            <br />
            un <em>infortunio</em>
          </>
        }
        descrizione="Tre giorni di assenza e una rendita diretta al 16% sono lo stesso record in un database, ma non la stessa cosa per chi li subisce. Qui si guarda la coda grave del fenomeno, dove l'infortunio lascia una menomazione accertata."
        kpi={[
          {
            etichetta: "Rendite dirette",
            valore: mille(persone.rendita),
            nota: "menomazione accertata dal 16% in su",
          },
          {
            etichetta: "Indennizzi in capitale",
            valore: mille(persone.capitale),
            nota: "menomazione tra 6% e 15%",
          },
        ]}
      />

      <RispostaBreve id="risposta-gravita">
        <p>
          Nel {ANNO} su {mille(totaleAnno)} infortuni denunciati {mille(gravita.rendita)} hanno prodotto una
          rendita diretta, cioè una menomazione accertata dal 16% in su, e {mille(gravita.capitale)} un
          indennizzo in capitale fra il 6% e il 15%. Il resto non lascia menomazione: {mille(gravita.nessuna)}{" "}
          casi. La durata media dell&apos;assenza è {decimale(durataMedia, 0)} giorni, ma la media nasconde due
          code opposte: {mille(durata.zero)} infortuni senza un giorno di assenza e {mille(durata.grave90)} oltre
          i 90 giorni. Fonte: open data INAIL {ANNO}.
        </p>
      </RispostaBreve>

      <section className="tema-panel" id="gravita-inabilita">
        <div className="tema-panel-head">
          <h2>Gravità del danno e durata dell&apos;inabilità</h2>
          <p>
            Da una parte il grado di menomazione accertato (franchigia, indennizzo in capitale,
            rendita diretta), dall&apos;altra le classi di durata dell&apos;assenza. Sono due misure
            diverse della stessa conseguenza, e non sempre coincidono.
          </p>
        </div>
        <GravitaDurataWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Stagionalità: quando accadono</h2>
          <p>
            L&apos;andamento mensile delle denunce, separato per lavoro e itinere. I picchi estivi
            dell&apos;edilizia e dell&apos;agricoltura non si vedono nei totali annuali.
          </p>
        </div>
        <StagionalitaWidget />
      </section>

      <section className="tema-panel" id="giorno-settimana">
        <div className="tema-panel-head">
          <h2>In quali giorni della settimana</h2>
          <p>
            Il lunedì è il giorno con più infortuni, la domenica il meno. Ma i giorni non sono tutti
            uguali in un anno: il confronto va fatto sulla media per giorno, non sul conteggio grezzo.
          </p>
          <InfoModalButton>
            <section className="modal-section">
              <h3 className="modal-section-title">Distribuzione per giorno della settimana</h3>
              <p>
                Fonte: open data INAIL, dataset semestrali per regione con dettaglio record
                (campo <em>DataAccadimento</em>). Perimetro: 20 regioni, anni 2021-2025, tutte le
                denunce presenti nei file, infortuni in occasione di lavoro e in itinere.
              </p>
              <ul>
                <li>
                  <strong>Giorno derivato dalla data</strong>: nessun record scartato per data non
                  valida. Il conteggio è un censimento delle denunce contenute nei file, non un
                  campione.
                </li>
                <li>
                  <strong>Valori assoluti e calendario</strong>: in un anno ci sono circa 52 lunedì e
                  52 domeniche, quindi il conteggio grezzo non è confrontabile tra giorni. La vista
                  <em>media per giorno</em> divide per il numero di giorni di quel tipo.
                </li>
                <li>
                  <strong>Indice vs feriale</strong>: casi del giorno diviso la media dei giorni
                  Lun-Ven dello stesso anno e perimetro. 1,00 = giorno feriale medio, 0,50 = metà.
                </li>
                <li>
                  <strong>Limite dichiarato</strong>: non è un tasso di incidenza su occupati. Il
                  numero di occupati per singolo giorno della settimana non è disponibile nella
                  fonte, quindi il denominatore resta di calendario e non di esposizione.
                </li>
                <li>
                  <strong>Anno parziale</strong>: se un anno non copre dodici mesi il campo
                  <em>copertura.completo</em> è falso e il confronto con gli altri anni va evitato.
                </li>
              </ul>
            </section>
          </InfoModalButton>
        </div>
        <SettimanaWidget />
      </section>
    </div>
  );
}
