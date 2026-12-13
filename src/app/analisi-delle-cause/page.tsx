import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { AnalisiCauseContent } from "./analisi-cause-content";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/analisi-delle-cause",
  titolo: "Analisi delle cause | Infor.MO INAIL",
  descrizione:
    "Analisi di dettaglio dei casi mortali e gravi sul lavoro dell'archivio Infor.MO INAIL 2010-2024: dinamica degli eventi, settori e territori a maggior rischio, profilo dei lavoratori e delle aziende coinvolti. Consulta solo i mortali, solo i gravi o entrambi.",
  tipo: "website",
});

export default function AnalisiCausePage() {
  // I breadcrumb stanno qui e non nel contenuto: analisi-cause-content.tsx e'
  // un client component, e il JSON-LD deve uscire gia' nell'HTML servito.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(briciole("/analisi-delle-cause", "Analisi delle cause")),
        }}
      />
      <AnalisiCauseContent />
    </>
  );
}
