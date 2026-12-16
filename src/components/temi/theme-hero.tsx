"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowLeft } from "@/components/ui/icone";
import { HeroSearch } from "@/components/home/hero-search";

// Intestazione delle pagine tematiche.
// Riprende la geometria del hero della home ma in versione ridotta: qui il
// lettore è già dentro un tema, quindi il titolo deve orientare, non vendere.
// I numeri che compaiono sono sempre "anno più recente vs anno precedente"
// (RULES.md Regola 2): l'apertura risponde a «come stiamo andando?».

export interface ThemeKpi {
  etichetta: string;
  valore: string;
  nota: string;
  direzione?: "su" | "giu" | "piatto";
}

interface ThemeHeroProps {
  eyebrow: string;
  titolo: ReactNode;
  descrizione: string;
  kpi?: ThemeKpi[];
  /**
   * Data ISO dell'ultimo aggiornamento del dataset che alimenta la pagina.
   * La stessa che la sitemap dichiara come lastmod e che il JSON-LD mette in
   * dateModified: se le tre divergono, una delle tre sta mentendo.
   */
  aggiornatoIl?: string;
  children?: ReactNode;
}

// "2026-12-10T22:48:54+00:00" -> "10 dicembre 2026". Il fuso e' quello
// italiano: una data di generazione a tarda sera UTC e' il giorno dopo a Roma.
function dataLeggibile(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  });
}

export function ThemeHero({ eyebrow, titolo, descrizione, kpi, aggiornatoIl, children }: ThemeHeroProps) {
  return (
    <header className="theme-hero">
      <div className="theme-hero-copy">
        <Link href="/temi" className="theme-back">
          <IconArrowLeft size={14} strokeWidth={2.2} aria-hidden />
          Tutti i temi
        </Link>
        <div className="eyebrow theme-eyebrow">{eyebrow}</div>
        <h1 className="theme-title">{titolo}</h1>
        <p className="theme-desc">{descrizione}</p>
        {aggiornatoIl && dataLeggibile(aggiornatoIl) && (
          <p className="theme-aggiornato">
            Dati aggiornati al{" "}
            <time dateTime={aggiornatoIl.slice(0, 10)}>{dataLeggibile(aggiornatoIl)}</time>
          </p>
        )}
        {children}
        <HeroSearch compatta />
      </div>

      {kpi && kpi.length > 0 && (
        <div className="theme-kpi-row">
          {kpi.map((k) => (
            <div className="theme-kpi" key={k.etichetta}>
              <span className="theme-kpi-label">{k.etichetta}</span>
              <strong>{k.valore}</strong>
              <span
                className={`theme-kpi-note${
                  k.direzione === "su" ? " is-up" : k.direzione === "giu" ? " is-down" : ""
                }`}
              >
                {k.nota}
              </span>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
