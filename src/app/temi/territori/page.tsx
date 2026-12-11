import type { Metadata } from "next";
import { ThemeHero } from "@/components/temi/theme-hero";
import { RegioniIncidenzaSection } from "@/components/charts/regioni-incidenza-section";
import { MacroAreaWidget } from "@/components/charts/macro-area-widget";
import { LimitiDatoSection } from "@/components/charts/limiti-dato-section";
import { territorio, ANNO_PRECEDENTE } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Infortuni per regione: mappa e classifica | Osservatorio Infortuni",
  description:
    "Mappa del rischio infortunistico per regione e macro-area ISTAT, con tassi di incidenza normalizzati sugli occupati, letalità e impatto. Include i limiti che rendono una classifica territoriale meno ovvia di quanto sembri.",
  alternates: { canonical: "/temi/territori" },
};

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");

export default function TerritoriTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <ThemeHero
        eyebrow="Geografia"
        titolo={
          <>
            Dove il rischio
            <br />
            è più <em>alto</em>
          </>
        }
        descrizione="Lombardia, Veneto ed Emilia-Romagna hanno i numeri assoluti più grandi perché sono le regioni con più occupati. Il confronto territoriale ha senso solo sul tasso: infortuni ogni 1.000 occupati, con il denominatore Eurostat dichiarato."
        kpi={[
          {
            etichetta: `Indice nazionale ${territorio.anno}`,
            valore: decimale(territorio.indiceNazionale, 2),
            nota: `${segno(territorio.indiceDelta.percentuale)}${Math.abs(territorio.indiceDelta.percentuale).toFixed(1).replace(".", ",")}% vs ${ANNO_PRECEDENTE} · per 1.000 occupati`,
            direzione: territorio.indiceDelta.direzione,
          },
          {
            etichetta: "Incidenza più alta",
            valore: territorio.nomeMax,
            nota:
              territorio.provincePrima
                ? `${decimale(territorio.regioneMax?.indice ?? 0, 1)} di media, ma Bolzano ${decimale(territorio.provincePrima[0]?.indice ?? 0, 1)} e Trento ${decimale(territorio.provincePrima[1]?.indice ?? 0, 1)}`
                : `${decimale(territorio.regioneMax?.indice ?? 0, 1)} ogni 1.000 occupati`,
          },
          {
            etichetta: "Incidenza più bassa",
            valore: territorio.nomeMin,
            nota: `${decimale(territorio.regioneMin?.indice ?? 0, 1)} ogni 1.000 occupati`,
          },
          {
            etichetta: "Denunce nazionali",
            valore: mille(territorio.casi),
            nota: `${territorio.anno} · fonte INAIL`,
          },
        ]}
      />

      <section className="tema-panel" id="mappa-regioni">
        <div className="tema-panel-head">
          <h2>Mappa e classifica regionale</h2>
          <p>
            Il colore segue l&apos;indice di incidenza, non il conteggio grezzo. Si può passare da
            incidenza a letalità, durata media e giornate perse: sono letture diverse dello stesso
            territorio, e possono portare a classifiche diverse.
          </p>
        </div>
        <RegioniIncidenzaSection />
      </section>

      <section className="tema-panel" id="macro-aree">
        <div className="tema-panel-head">
          <h2>Macro-aree: le quattro ripartizioni ISTAT</h2>
          <p>
            Nord-Ovest, Nord-Est, Centro, Sud e Isole. Il livello intermedio tra il dato nazionale e
            le venti regioni: utile per capire se una differenza è di area o di singola regione.
          </p>
        </div>
        <MacroAreaWidget />
      </section>

      <section className="tema-panel" id="limiti-del-dato">
        <div className="tema-panel-head">
          <h2>Perché questa classifica va letta con cautela</h2>
          <p>
            Incidenza e letalità vanno in direzioni opposte. Una parte consistente delle denunce non
            ha un settore attribuito, e la quota cambia molto da regione a regione. Tre denunce su
            dieci non arrivano a un riconoscimento. Nessun ente pubblica i propri buchi di
            classificazione: qui sono dichiarati accanto ai dati.
          </p>
        </div>
        <LimitiDatoSection />
      </section>
    </div>
  );
}
