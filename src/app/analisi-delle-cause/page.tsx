import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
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
  return <AnalisiCauseContent />;
}
