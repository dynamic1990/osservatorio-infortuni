import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, datasetTerritori, faqTerritori } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import { ThemeHero } from "@/components/temi/theme-hero";
import { LinkCorrelati } from "@/components/ui/link-correlati";
import Link from "next/link";
import { RegioniIncidenzaSection } from "@/components/charts/regioni-incidenza-section";
import { MacroAreaWidget } from "@/components/charts/macro-area-widget";
import { LimitiDatoSection } from "@/components/charts/limiti-dato-section";
import { territorio, ANNO_PRECEDENTE } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/territori",
  titolo: "Infortuni per regione: classifica",
  descrizione:
    "Mappa del rischio per regione e macro-area ISTAT: incidenza per 1.000 occupati, letalità e limiti della classifica territoriale.",
  tipo: "website",
});

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");

export default function TerritoriTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([datasetTerritori(), faqTerritori(), briciole("/temi/territori", "Infortuni per regione: mappa e classifica")]) }}
      />
      <ThemeHero
        aggiornatoIl={dataGenerazione("src/data/generated/inail-indice-incidenza.json")}
        eyebrow="Geografia"
        titolo={
          <>
            Dove si denuncia
            <br />
            <em>di più</em>
          </>
        }
        descrizione="Lombardia, Veneto ed Emilia-Romagna hanno i numeri assoluti più grandi perché sono le regioni con più occupati. Per confrontarle serve il tasso: infortuni ogni 1.000 occupati, con il denominatore Eurostat dichiarato."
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

      <section className="risposta-breve" aria-labelledby="risposta-territori">
        <h2 id="risposta-territori">In breve</h2>
        <p>
          Nel {territorio.anno} l&apos;incidenza nazionale è {decimale(territorio.indiceNazionale, 2)}{" "}
          infortuni ogni 1.000 occupati. Il valore più alto è in{" "}
          <strong>{territorio.nomeMax}</strong> ({decimale(territorio.regioneMax?.indice ?? 0, 2)}), il più
          basso in <strong>{territorio.nomeMin}</strong> ({decimale(territorio.regioneMin?.indice ?? 0, 2)}).
          In valore assoluto guidano le regioni con più occupati: la graduatoria cambia quando si
          passa dal conteggio al tasso.
        </p>
      </section>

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
          <h2>Macro-aree: quattro aggregazioni, Sud e Isole insieme</h2>
          <p>
            Nord-Ovest, Nord-Est, Centro, Sud e Isole. Sono quattro aggregazioni usate in questa
            analisi, non le cinque ripartizioni geografiche ISTAT: qui Sud e Isole sono riuniti in un
            unico gruppo. Il livello intermedio tra il dato nazionale e le venti regioni serve a
            capire se una differenza è di area o di singola regione.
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
    
      <LinkCorrelati pagina="territori" />

      <p className="source-note">
        La serie per regione in CSV si scarica da <Link href="/fonti#scarica">Fonti e metodo</Link>.
      </p>
    </div>
  );
}
