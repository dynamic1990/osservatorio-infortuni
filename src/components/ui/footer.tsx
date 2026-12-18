"use client";

import Link from "next/link";
import Image from "next/image";
import { IconMail } from "@/components/ui/icone";
import { LinkedInIcon } from "./social-icons";

const COLONNE: { titolo: string; link: { href: string; label: string }[] }[] = [
  {
    titolo: "Esplora",
    link: [
      { href: "/", label: "Quadro generale" },
      { href: "/temi", label: "Esplora per temi" },
      { href: "/cronaca-infortuni", label: "Cronaca di infortuni" },
      { href: "/analisi-delle-cause", label: "Analisi delle cause" },
      { href: "/malattie-professionali", label: "Malattie professionali" },
      { href: "/vigilanza", label: "Vigilanza" },
    ],
  },
  {
    titolo: "Strumenti",
    link: [
      { href: "/raccontare-per-non-ripetere", label: "Raccontare per non ripetere" },
      { href: "/bandi-e-finanziamenti", label: "Bandi e finanziamenti" },
      { href: "/calcolatore-costo-infortunio", label: "Costo dell'infortunio" },
      { href: "/report", label: "Report" },
    ],
  },
  {
    titolo: "Trasparenza",
    link: [
      { href: "/fonti", label: "Fonti e metodo" },
      { href: "/progetto", label: "Il progetto" },
      { href: "/privacy", label: "Privacy e cookie" },
    ],
  },
];

const BLU_LINKEDIN = "#0A66C2";

export function Footer() {
  return (
    <footer
      style={{
        background: "var(--color-raised)",
        borderTop: "1px solid var(--color-divider)",
        marginTop: "var(--space-6)",
        paddingTop: "var(--space-8)",
        paddingBottom: "var(--space-6)",
      }}
    >
      <div className="shell">
        <div className="footer-grid">
          {/* Colonna brand */}
          <div style={{ alignContent: "start" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "1rem", whiteSpace: "nowrap" }}>
              <Image src="/icon.png" alt="Logo Osservatorio Infortuni" width={32} height={32} style={{ borderRadius: 0, display: "block", flex: "0 0 auto" }} />
              <span>
                Osservatorio <span style={{ color: "var(--color-accent)" }}>Infortuni</span>
              </span>
            </div>
          </div>

          {/* Colonne link */}
          {COLONNE.map((col) => (
            <nav key={col.titolo} aria-label={col.titolo} style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
              <div
                style={{
                  fontFamily: "var(--font-numeric)",
                  fontSize: "var(--text-xs)",
                  fontWeight: 500,
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                  color: "var(--color-text-muted)",
                }}
              >
                {col.titolo}
              </div>
              <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    // I link sono nomi di pagina: la distanza la dà la loro
                    // altezza, non uno spazio vuoto in mezzo. Su mobile l'area
                    // toccabile resta 44px (regola in design-system.css), qui
                    // si stringe solo la riga di testo.
                    gap: 0,
                    lineHeight: 1.45,
                  }}
                >
                {col.link.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      style={{
                        color: "var(--color-text)",
                        textDecoration: "none",
                        fontSize: "0.875rem",
                        // Il nome della pagina è la cosa che si cerca nel
                        // footer: in grassetto si trova prima.
                        fontWeight: 600,
                        padding: "1px 0",
                        transition: "color 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-text)";
                      }}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Colonna contatti */}
          <div style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
            <div
              style={{
                fontFamily: "var(--font-numeric)",
                fontSize: "var(--text-xs)",
                fontWeight: 500,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "var(--color-text-muted)",
              }}
            >
              Contatti
            </div>
            <a
              href="https://www.linkedin.com/in/damiano-salvati"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5em",
                width: "fit-content",
                color: BLU_LINKEDIN,
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: 600,
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = "#004182";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = BLU_LINKEDIN;
              }}
            >
              <LinkedInIcon size={18} />
              Damiano Salvati
            </a>
            <a
              href="mailto:salvati.damiano@gmail.com"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5em",
                width: "fit-content",
                color: "var(--color-text)",
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: 400,
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-text)";
              }}
            >
              <IconMail aria-hidden="true" size={18} strokeWidth={2} style={{ flex: "0 0 auto" }} />
              salvati.damiano@gmail.com
            </a>
          </div>
        </div>


        <p style={{ fontSize: "0.75rem", lineHeight: 1.55, color: "var(--color-text-muted)", margin: "var(--space-4) 0 0", padding: "var(--space-4) 0 0", borderTop: "1px solid var(--color-divider)", width: "100%" }}>
          Codice rilasciato sotto licenza GNU AGPL-3.0. I dati provengono dalle fonti pubbliche citate (vedi Fonti) e restano soggetti alle licenze degli enti proprietari.
        </p>
      </div>
    </footer>
  );
}