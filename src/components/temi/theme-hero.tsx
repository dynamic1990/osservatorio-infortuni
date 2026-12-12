"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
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
  children?: ReactNode;
}

export function ThemeHero({ eyebrow, titolo, descrizione, kpi, children }: ThemeHeroProps) {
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
