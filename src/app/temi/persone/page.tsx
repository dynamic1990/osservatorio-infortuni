import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole, faqPersone } from "@/lib/structured-data";
import { dataGenerazione } from "@/lib/dati-freschezza";
import { ThemeHero } from "@/components/temi/theme-hero";
import { ProfiloInfortunati } from "@/components/charts/profilo-infortunati";
import { persone, ANNO_PRECEDENTE } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi/persone",
  titolo: "Chi si infortuna: genere, età, azienda",
  descrizione:
    "Profilo delle persone coinvolte negli infortuni sul lavoro: distribuzione per genere e fasce d'età, gestione assicurativa, esito della pratica e tipo di indennizzo. Chi sono e come finisce la loro pratica, non solo quanti sono.",
  tipo: "website",
});

const segno = (n: number) => (n > 0 ? "+" : n < 0 ? "\u2212" : "");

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

      <ProfiloInfortunati />
    </div>
  );
}
