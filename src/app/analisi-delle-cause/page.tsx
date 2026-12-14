import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import { AnalisiCauseContent } from "./analisi-cause-content";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/analisi-delle-cause",
  titolo: "Casi mortali e gravi: le cause",
  descrizione:
    "Casi mortali e gravi dell'archivio Infor.MO INAIL 2010-2024: dinamica, settori, territori e profilo. Mortali, gravi o entrambi.",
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
