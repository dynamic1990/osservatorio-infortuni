import type { Metadata } from "next";
import Link from "next/link";
import { ThemeHero } from "@/components/temi/theme-hero";
import { AtecoSettoriWidget } from "@/components/charts/ateco-settori-widget";
import { settoriTema } from "@/lib/temi";
import { decimale, mille } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Infortuni per comparto produttivo (ATECO) | Osservatorio Infortuni",
  description:
    "Incidenza e giornate perse per sezione ATECO: edilizia, trasporti, agricoltura, manifattura. Il rischio per comparto produttivo con dettaglio per divisione economica, normalizzato sugli occupati del settore.",
  alternates: { canonical: "/temi/comparti" },
};

export default function CompartiTema() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <ThemeHero
        eyebrow="Economia"
        titolo={
          <>
            Quali lavori
            <br />
            fanno <em>male</em>
          </>
        }
        descrizione="Non tutti i settori pesano allo stesso modo. Acqua e rifiuti, trasporti ed edilizia hanno tassi di incidenza che il manifatturiero non ha. Il denominatore è diverso per ogni sezione: gli occupati del settore, non quelli nazionali."
        kpi={[
          {
            etichetta: "Incidenza più alta",
            valore: settoriTema.indiceMax.nome,
            nota: `${decimale(settoriTema.indiceMax.indiceIncidenza, 1)} ogni 1.000 occupati · ${settoriTema.anno}`,
          },
          {
            etichetta: "Più casi mortali",
            valore: settoriTema.mortaliMax.nome,
            nota: `${mille(settoriTema.mortaliMax.mortali)} mortali · ${settoriTema.anno}`,
          },
          {
            etichetta: "Senza settore attribuito",
            valore: `${decimale(settoriTema.quotaSenzaSettore, 1)}%`,
            nota: `${mille(settoriTema.senzaSettore)} denunce su ${mille(settoriTema.totale)} · ${settoriTema.anno}`,
          },
        ]}
      />

      <section className="tema-panel" id="comparti-ateco">
        <div className="tema-panel-head">
          <h2>Comparti produttivi e attività economiche</h2>
          <p>
            Sezioni ATECO A–U ordinate per incidenza. Apri un settore per vedere il trend 2020-2025 e
            il dettaglio per divisione economica a due cifre.
          </p>
        </div>
        <AtecoSettoriWidget />
      </section>

      <section className="tema-panel">
        <div className="tema-panel-head">
          <h2>Le cause dietro i numeri</h2>
          <p>
            Il tasso dice dove accade, non perché. L&apos;archivio Infor.MO classifica i fattori
            causali dei casi mortali e gravi: qui si leggono per settore, con la dinamica
            dell&apos;evento e il contesto in cui è avvenuto.
          </p>
        </div>
        <Link href="/analisi-delle-cause" className="tema-cta">
          <span>
            <strong>Analisi delle cause (Infor.MO)</strong>
            <small>Dinamica degli eventi, fattori causali e profilo delle aziende nei casi mortali e gravi</small>
          </span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </section>
    </div>
  );
}
