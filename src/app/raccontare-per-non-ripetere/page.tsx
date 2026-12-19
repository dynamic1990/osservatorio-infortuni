import type { Metadata } from "next";
import { briciole } from "@/lib/structured-data";
import { metaPagina } from "@/lib/seo";
import { PageHero } from "@/components/ui/page-hero";
import { SchedeHub } from "@/components/schede/schede-hub";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

export const metadata: Metadata = metaPagina({
  percorso: "/raccontare-per-non-ripetere",
  titolo: TESTI_STRUMENTI.schede.hub.titolo,
  descrizione: TESTI_STRUMENTI.schede.hub.metaDescrizione,
  tipo: "website",
});

export default function RaccontarePerNonRipeterePage() {
  return (
    <div
      className="shell"
      style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            briciole("/raccontare-per-non-ripetere", TESTI_STRUMENTI.schede.nomeSezione),
          ),
        }}
      />
      <PageHero
        eyebrow={TESTI_STRUMENTI.schede.hub.occhiello}
        titolo={TESTI_STRUMENTI.schede.hub.titolo}
        lede={TESTI_STRUMENTI.schede.hub.intro}
      />

      <SchedeHub />
    </div>
  );
}
