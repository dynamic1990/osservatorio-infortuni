import type { Metadata } from "next";
import Link from "next/link";
import { briciole } from "@/lib/structured-data";
import { metaPagina } from "@/lib/seo";
import { PageHero } from "@/components/ui/page-hero";
import { IconArrowRight, IconDownload } from "@/components/ui/icone";
import { SCHEDE } from "@/data/schede";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

export const metadata: Metadata = metaPagina({
  percorso: "/raccontare-per-non-ripetere",
  titolo: TESTI_STRUMENTI.schede.hub.titolo,
  descrizione: TESTI_STRUMENTI.schede.hub.intro,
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

      <section aria-label="Schede disponibili">
        <div className="schede-lista">
          {SCHEDE.map((scheda) => (
            <article className="scheda-card" key={scheda.slug}>
              <div className="scheda-card-top">
                <span className="scheda-card-eyebrow">Scheda {scheda.numero}</span>
                {scheda.prototipo ? (
                  <span className="scheda-card-stato">
                    <span>{TESTI_STRUMENTI.schede.dettaglio.statoBadge}</span>
                    <span className="scheda-card-stato-nota">
                      {TESTI_STRUMENTI.schede.dettaglio.statoNota}
                    </span>
                  </span>
                ) : null}
              </div>
              <h2 className="scheda-card-title">
                <Link href={`/raccontare-per-non-ripetere/${scheda.slug}`}>{scheda.titolo}</Link>
              </h2>
              <p className="scheda-card-riga">{scheda.riga}</p>
              <p className="scheda-card-apertura">{scheda.apertura}</p>
              <div className="scheda-card-actions">
                <Link
                  href={`/raccontare-per-non-ripetere/${scheda.slug}`}
                  className="button button-primary"
                >
                  {TESTI_STRUMENTI.schede.hub.ctaDettaglio}{" "}
                  <IconArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                </Link>
                <a
                  href={scheda.pdf}
                  download
                  type="application/pdf"
                  className="button button-ghost"
                >
                  {scheda.pdfLabel}{" "}
                  <IconDownload size={16} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
