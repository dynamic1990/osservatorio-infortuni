import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { briciole } from "@/lib/structured-data";
import { metaPagina } from "@/lib/seo";
import { IconArrowLeft, IconDownload } from "@/components/ui/icone";
import { Scheda19121 } from "@/components/schede/scheda-ritorno-19121";
import { Scheda18583 } from "@/components/schede/scheda-elettrico-18583";
import { Scheda19449 } from "@/components/schede/scheda-schiacciamento-19449";
import { Scheda20350 } from "@/components/schede/scheda-seppellimento-20350";
import { Scheda20614 } from "@/components/schede/scheda-chimico-20614";
import { getScheda, SCHEDE } from "@/data/schede";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

const COMPONENTI: Record<string, ComponentType> = {
  "pannelli-al-soffitto-cisterne": Scheda19121,
  "scarica-elettrica-linea-creduta-staccata": Scheda18583,
  "pulizia-macchinario-carro-mobile": Scheda19449,
  "seppellito-nello-scavo-trinicea": Scheda20350,
  "scarica-fenolo-autocisterna": Scheda20614,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return SCHEDE.map((scheda) => ({ slug: scheda.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scheda = getScheda(slug);
  if (!scheda) return {};
  return metaPagina({
    percorso: `/raccontare-per-non-ripetere/${scheda.slug}`,
    titolo: scheda.titolo,
    descrizione: `${scheda.riga}. ${scheda.apertura}`,
    tipo: "article",
  });
}

export default async function SchedaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scheda = getScheda(slug);
  if (!scheda) notFound();
  const Articolo = COMPONENTI[scheda.slug];
  if (!Articolo) notFound();

  return (
    <div
      className="shell scheda-pagina"
      style={{ paddingTop: "var(--space-2)", paddingBottom: "var(--space-12)" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            briciole(
              `/raccontare-per-non-ripetere/${scheda.slug}`,
              `${TESTI_STRUMENTI.schede.nomeSezione} · Scheda ${scheda.numero}`,
            ),
          ),
        }}
      />

      <div className="scheda-intestazione">
        <Link href="/raccontare-per-non-ripetere" className="scheda-back">
          <IconArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          {TESTI_STRUMENTI.schede.dettaglio.ritorno}
        </Link>
        <div className="scheda-azioni">
          {scheda.prototipo ? (
            <div className="scheda-stato">
              <span className="scheda-stato-badge">
                {TESTI_STRUMENTI.schede.dettaglio.statoBadge}
              </span>
              <span className="scheda-stato-nota">
                {TESTI_STRUMENTI.schede.dettaglio.statoNota}
              </span>
            </div>
          ) : null}
          <a
            href={scheda.pdf}
            download
            type="application/pdf"
            className="button button-primary"
          >
            {scheda.pdfLabel}{" "}
            <IconDownload size={16} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="scheda-anteprima">
        <Articolo />
      </div>
    </div>
  );
}
