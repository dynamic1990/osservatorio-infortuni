"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@/components/ui/icone";
import { gruppiSchede, type RischioScheda } from "@/data/schede";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";

const GRUPPI = gruppiSchede();
const MOSTRA_FILTRO = GRUPPI.length > 1;
type Filtro = RischioScheda | "tutte";

export function SchedeHub() {
  const [filtro, setFiltro] = useState<Filtro>("tutte");
  const gruppiVisibili = GRUPPI.filter(
    (gruppo) => filtro === "tutte" || gruppo.rischio === filtro,
  );

  return (
    <section aria-label="Schede disponibili">
      {MOSTRA_FILTRO ? (
        <div
          className="schede-filtro"
          role="group"
          aria-label={TESTI_STRUMENTI.schede.hub.filtroEtichetta}
        >
          <button
            type="button"
            className="schede-filtro-btn"
            aria-pressed={filtro === "tutte"}
            onClick={() => setFiltro("tutte")}
          >
            {TESTI_STRUMENTI.schede.hub.filtroTutte}
          </button>
          {GRUPPI.map((gruppo) => (
            <button
              type="button"
              className="schede-filtro-btn"
              key={gruppo.rischio}
              aria-pressed={filtro === gruppo.rischio}
              onClick={() => setFiltro(gruppo.rischio)}
            >
              {gruppo.etichetta}
            </button>
          ))}
        </div>
      ) : null}

      {gruppiVisibili.map((gruppo) => (
        <section
          className="schede-gruppo"
          key={gruppo.rischio}
          aria-labelledby={`gruppo-${gruppo.rischio}`}
        >
          <h2 className="schede-gruppo-titolo" id={`gruppo-${gruppo.rischio}`}>
            {gruppo.etichetta}
          </h2>
          <div className="schede-lista">
            {gruppo.schede.map((scheda) => (
              <article className="scheda-card" key={scheda.slug}>
                <div className="scheda-card-cover">
                  <Image
                    src={scheda.copertina}
                    alt={scheda.copertinaAlt}
                    width={1200}
                    height={800}
                    sizes="(max-width: 760px) 100vw, 50vw"
                    className="scheda-card-cover-img"
                  />
                </div>
                <div className="scheda-card-body">
                  <div className="scheda-card-top">
                    <span className="scheda-card-rischio">{gruppo.etichetta}</span>
                    {scheda.prototipo ? (
                      <span className="scheda-card-stato-badge">
                        {TESTI_STRUMENTI.schede.dettaglio.statoBadge}
                      </span>
                    ) : null}
                  </div>
                  {scheda.prototipo ? (
                    <p className="scheda-card-stato-nota">
                      {TESTI_STRUMENTI.schede.dettaglio.statoNota}
                    </p>
                  ) : null}
                  <span className="scheda-card-eyebrow">Scheda {scheda.numero}</span>
                  <h3 className="scheda-card-title">
                    <Link href={`/raccontare-per-non-ripetere/${scheda.slug}`}>
                      {scheda.titolo}
                    </Link>
                  </h3>
                  <p className="scheda-card-riga">{scheda.riga}</p>
                  <p className="scheda-card-apertura">{scheda.apertura}</p>
                  <div className="scheda-card-actions">
                    <Link
                      href={`/raccontare-per-non-ripetere/${scheda.slug}`}
                      className="button button-primary scheda-card-cta"
                    >
                      {TESTI_STRUMENTI.schede.hub.ctaDettaglio}{" "}
                      <IconArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
