"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@/components/ui/icone";
import { gruppiSchede, type RischioScheda } from "@/data/schede";
import { TESTI_STRUMENTI } from "@/lib/testi-strumenti";
import { exactNumber } from "@/lib/format";
import {
  conteggiDisponibili,
  ordinaGruppiPerDownload,
  type OrdinamentoDownload,
} from "@/lib/ordinamento-schede";

const GRUPPI = gruppiSchede();
const TOTALE = GRUPPI.reduce((totale, gruppo) => totale + gruppo.schede.length, 0);
type Filtro = RischioScheda | "tutte";
const EVENTO_FILTRO = "schede-filtro-cambio";

function filtroDaUrl(): Filtro {
  const rischio = new URLSearchParams(window.location.search).get("rischio");
  if (!rischio) return "tutte";
  return GRUPPI.some((gruppo) => gruppo.rischio === rischio)
    ? (rischio as RischioScheda)
    : "tutte";
}

function sottoscriviFiltro(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(EVENTO_FILTRO, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(EVENTO_FILTRO, callback);
  };
}

function filtroServer(): Filtro {
  return "tutte";
}

export function SchedeHub({ downloads }: { downloads?: Record<string, number> }) {
  const filtro = useSyncExternalStore(sottoscriviFiltro, filtroDaUrl, filtroServer);
  const [ordinamento, setOrdinamento] = useState<OrdinamentoDownload>("discendente");
  const mostraOrdina = conteggiDisponibili(downloads);
  const ordineAttivo: OrdinamentoDownload = mostraOrdina ? ordinamento : "predefinito";

  function scegliFiltro(nuovo: Filtro) {
    const params = new URLSearchParams(window.location.search);
    if (nuovo === "tutte") {
      params.delete("rischio");
    } else {
      params.set("rischio", nuovo);
    }
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(EVENTO_FILTRO));
  }

  const gruppiVisibili = ordinaGruppiPerDownload(
    GRUPPI.filter((gruppo) => filtro === "tutte" || gruppo.rischio === filtro),
    downloads,
    ordineAttivo,
  );

  return (
    <section aria-label="Schede disponibili">
      <div className="schede-toolbar">
        {TOTALE > 0 ? (
          <div className="schede-filtro">
            <label className="schede-filtro-etichetta" htmlFor="schede-rischio-select">
              {TESTI_STRUMENTI.schede.hub.filtroEtichetta}
            </label>
            <select
              id="schede-rischio-select"
              className="schede-filtro-select"
              value={filtro}
              onChange={(evento) => scegliFiltro(evento.target.value as Filtro)}
            >
              <option value="tutte">
                {`${TESTI_STRUMENTI.schede.hub.filtroTutte} (${TOTALE} ${
                  TOTALE === 1 ? "scheda" : "schede"
                })`}
              </option>
              {GRUPPI.map((gruppo) => (
                <option key={gruppo.rischio} value={gruppo.rischio}>
                  {`${gruppo.etichetta} (${gruppo.schede.length} ${
                    gruppo.schede.length === 1 ? "scheda" : "schede"
                  })`}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {mostraOrdina ? (
          <div className="schede-ordina">
            <label className="schede-ordina-etichetta" htmlFor="schede-ordina-select">
              {TESTI_STRUMENTI.schede.hub.ordinaPer}
            </label>
            <select
              id="schede-ordina-select"
              className="schede-ordina-select"
              value={ordinamento}
              onChange={(evento) => setOrdinamento(evento.target.value as OrdinamentoDownload)}
            >
              <option value="discendente">{TESTI_STRUMENTI.schede.hub.ordinaPiuScaricate}</option>
              <option value="ascendente">{TESTI_STRUMENTI.schede.hub.ordinaMenoScaricate}</option>
            </select>
          </div>
        ) : null}
      </div>

      <div className="schede-gruppi">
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
                  <Link
                    href={`/raccontare-per-non-ripetere/${scheda.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="scheda-card-cover-link"
                    aria-label={`Apri la scheda: ${scheda.titolo}`}
                  >
                    <Image
                      src={scheda.copertina}
                      alt={scheda.copertinaAlt}
                      width={1200}
                      height={800}
                      sizes="(max-width: 760px) 100vw, 50vw"
                      className="scheda-card-cover-img"
                    />
                  </Link>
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
                    <Link
                      href={`/raccontare-per-non-ripetere/${scheda.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {scheda.titolo}
                    </Link>
                  </h3>
                  <p className="scheda-card-riga">{scheda.riga}</p>
                  <p className="scheda-card-apertura">{scheda.apertura}</p>
                  {typeof downloads?.[scheda.slug] === "number" &&
                  Number.isFinite(downloads[scheda.slug]) &&
                  downloads[scheda.slug] >= 0 ? (
                    <p className="scheda-card-download">
                      {`${TESTI_STRUMENTI.schede.hub.downloadServiti}: ${exactNumber(
                        Math.trunc(downloads[scheda.slug]),
                      )}`}
                    </p>
                  ) : null}
                  <div className="scheda-card-actions">
                    <Link
                      href={`/raccontare-per-non-ripetere/${scheda.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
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
      </div>
    </section>
  );
}
