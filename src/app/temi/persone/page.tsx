import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, faqPersone } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import { ThemeHero } from "@/components/temi/theme-hero";
import { ProfiloInfortunati } from "@/components/charts/profilo-infortunati";
import { persone, ANNO_PRECEDENTE } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";
import { calcolaEsitoPratiche } from "@/lib/kpi";
import { RispostaBreve } from "@/components/ui/risposta-breve";
import multidim from "@/data/generated/inail-multidimensionale.json";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/persone",
  titolo: "Chi si infortuna: genere e età",
  descrizione:
    "Profilo delle persone coinvolte: genere, fasce d'età, gestione assicurativa, esito della pratica e tipo di indennizzo, con dati INAIL.",
  tipo: "website",
});

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");

// Dati del blocco risposta, dallo stesso dataset dei grafici.
const MD = multidim as unknown as {
  anniDisponibili: string[];
  perAnno: Record<string, {
    totale: number;
    fasceEta: Record<string, number>;
    esito: Record<string, number>;
    tassoRigetto: number;
  }>;
};
const ANNO = MD.anniDisponibili[MD.anniDisponibili.length - 1];
const ANNO_DATI = MD.perAnno[ANNO];
const totaleAnno = ANNO_DATI.totale;
const inIstruttoria = ANNO_DATI.esito?.["I"] ?? 0;
// Denominatore della frase "sulle pratiche definite": P + N + F. Le
// franchigie (F) hanno una decisione, non sono procedimenti in corso; le
// istruttorie (I) restano fuori. Il 14,3% del dataset e' N sulle denunce
// totali, un perimetro diverso: non va usato con questa etichetta.
const { respinte, definite: praticheDefinite, tasso: tassoRigettoDefinite } =
  calcolaEsitoPratiche(ANNO_DATI.esito);

// Le fasce nel dataset sono a gruppi di dieci anni: le etichette si scrivono
// qui una volta, non a mano nel testo.
const ETICHETTE_FASCIA: Record<string, string> = {
  "0-14": "fino a 14 anni",
  "15-24": "15-24 anni",
  "25-34": "25-34 anni",
  "35-44": "35-44 anni",
  "45-54": "45-54 anni",
  "55-64": "55-64 anni",
  "65+": "65 anni e oltre",
};
const fasce = Object.entries(ANNO_DATI.fasceEta ?? {});
const fasciaMax = fasce.reduce((a, b) => (b[1] > a[1] ? b : a), fasce[0] ?? ["", 0]);
const fasciaMin = fasce.reduce((a, b) => (b[1] < a[1] ? b : a), fasce[0] ?? ["", 0]);
const fasciaNome = ETICHETTE_FASCIA[fasciaMax[0]] ?? fasciaMax[0];
const fasciaMinNome = ETICHETTE_FASCIA[fasciaMin[0]] ?? fasciaMin[0];

export default function PersoneTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([faqPersone(), briciole("/temi/persone", "Chi si infortuna: genere, età, azienda")]) }}
      />
      <ThemeHero
        aggiornatoIl={dataGenerazione("src/data/generated/inail-multidimensionale.json")}
        eyebrow="Chi"
        titolo={
          <>
            Chi si
            <br />
            <em>infortuna</em>
          </>
        }
        descrizione="Dietro ogni denuncia c'è una persona con un'età e un contratto. Il profilo cambia molto tra chi ha meno di sei mesi di esperienza e chi lavora da vent'anni, e con il profilo cambia anche l'esito della pratica: riconosciuta, respinta, ancora in istruttoria."
        kpi={[
          {
            etichetta: "Quota uomini",
            valore: `${decimale(persone.quotaMaschi ?? 0, 1)}%`,
            nota: `${persone.anno} · casi con genere dichiarato`,
          },
          {
            etichetta: "Quota donne",
            valore: `${decimale(persone.quotaFemmine ?? 0, 1)}%`,
            nota: `${persone.anno}`,
          },
          {
            etichetta: "Rendite dirette",
            valore: mille(persone.rendita),
            // Il delta grezzo inganna: nel 2025 le pratiche in istruttoria sono
            // quasi triplicate, quindi molte rendite non sono ancora accertate.
            nota: `${segno(persone.renditaDelta.percentuale)}${Math.abs(persone.renditaDelta.percentuale).toFixed(1).replace(".", ",")}% vs ${ANNO_PRECEDENTE}, ma ${mille(persone.inIstruttoria)} pratiche ancora in istruttoria`,
            direzione: persone.renditaDelta.direzione,
          },
        ]}
      />

      <RispostaBreve id="risposta-persone">
        <p>
          Nel {ANNO} gli uomini sono il {decimale(persone.quotaMaschi ?? 0, 1)}% degli infortunati con genere
          dichiarato e le donne il {decimale(persone.quotaFemmine ?? 0, 1)}%. La fascia d&apos;età più colpita è{" "}
          {fasciaNome} con {mille(fasciaMax[1])} casi, la meno colpita {fasciaMinNome} con {mille(fasciaMin[1])}.
          Sulle {mille(totaleAnno)} denunce {ANNO}, {mille(respinte)} pratiche sono respinte: il{" "}
          {decimale(tassoRigettoDefinite, 1)}% delle {mille(praticheDefinite)} pratiche definite. Altre{" "}
          {mille(inIstruttoria)} pratiche sono ancora in istruttoria. Fonte: open data INAIL {ANNO}.
        </p>
      </RispostaBreve>

      <ProfiloInfortunati />
    </div>
  );
}
