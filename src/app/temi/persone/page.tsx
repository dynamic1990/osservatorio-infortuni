import type { Metadata } from "next";
import { ThemeHero } from "@/components/temi/theme-hero";
import { DemografiaAnnualeWidget } from "@/components/charts/demografia-annuale-widget";
import { DimensioniWidget } from "@/components/charts/dimensioni-widget";
import { persone, ANNO_PRECEDENTE } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";
import { faqPersone } from "@/lib/structured-data";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Chi si infortuna: genere, età, azienda | Osservatorio Infortuni",
  description:
    "Profilo delle persone coinvolte negli infortuni sul lavoro: distribuzione per genere e fasce d'età, gestione assicurativa, esito della pratica e tipo di indennizzo. Chi sono e come finisce la loro pratica, non solo quanti sono.",
  alternates: { canonical: "/temi/persone" },
};

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");

export default function PersoneTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPersone()) }}
      />
      <ThemeHero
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

      <section className="tema-panel" id="distribuzione-demografica">
        <div className="tema-panel-head">
          <h2>Genere e fasce d&apos;età</h2>
          <p>
            La composizione anagrafica degli infortunati, anno per anno. Si può separare lavoro e
            itinere: la fascia 0-14, per esempio, esiste solo per gli incidenti in itinere, dove
            rientrano i figli a bordo del mezzo.
          </p>
        </div>
        <DemografiaAnnualeWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Chi paga, come finisce la pratica, quanto viene indennizzato</h2>
          <p>
            La gestione assicurativa dice se il caso è industria e servizi, agricoltura o conto
            Stato. L&apos;esito amministrativo dice se la denuncia è stata riconosciuta, respinta o è
            ancora in istruttoria, e il tipo di indennizzo distingue franchigia, capitale e rendita.
            Sono le tre lenti che spiegano perché un numero di denunce non coincide con un numero di
            risarcimenti.
          </p>
        </div>
        <DimensioniWidget />
      </section>
    </div>
  );
}
