"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CircleDollarSign, Compass, Cross, ExternalLink, FileText, Home, Landmark, Menu, Newspaper, Search, UserSearch, Workflow, X } from "lucide-react";
import { GitHubIcon } from "./social-icons";

const VOCI = [
  { href: "/", label: "Quadro generale", icon: Home, group: "Esplora" },
  { href: "/temi", label: "Temi", icon: Compass, group: "Esplora" },
  { href: "/cronaca-infortuni", label: "Cronaca di infortuni", icon: Newspaper, group: "Esplora" },
  { href: "/analisi-delle-cause", label: "Analisi delle cause", icon: Workflow, group: "Esplora" },
  { href: "/malattie-professionali", label: "Malattie professionali", icon: Cross, group: "Esplora" },
  { href: "/vigilanza", label: "Vigilanza", icon: UserSearch, group: "Esplora" },
  { href: "/bandi-e-finanziamenti", label: "Bandi e finanziamenti", icon: Landmark, group: "Esplora" },
  { href: "/calcolatore-costo-infortunio", label: "Costo dell'infortunio", icon: CircleDollarSign, group: "Strumenti" },
  { href: "/report", label: "Report", icon: Newspaper, group: "Strumenti" },
  { href: "/fonti", label: "Fonti e metodo", icon: BookOpen, group: "Trasparenza" },
  { href: "/progetto", label: "Il progetto", icon: FileText, group: "Trasparenza" },
];

export function SiteNav({ variant = "top" }: { variant?: "top" | "bottom" }) {
  const pathname = usePathname();
  const [aperto, setAperto] = useState(false);

  const attiva = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Footer: link semplici, niente hamburger
  if (variant === "bottom") {
    return (
      <nav
        aria-label="Sezioni del sito"
        style={{
          background: "var(--color-raised)",
          borderTop: "1px solid var(--color-divider)",
          marginTop: "var(--space-8)",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "var(--space-1)",
            paddingTop: "var(--space-3)",
            paddingBottom: "var(--space-3)",
          }}
        >
          {VOCI.map((v) => (
            <Link
              key={v.href}
              href={v.href}
              className="btn-pill"
              aria-current={attiva(v.href) ? "page" : undefined}
              style={{
                textDecoration: "none",
                whiteSpace: "nowrap",
                ...(attiva(v.href)
                  ? {
                      background: "var(--color-text)",
                      color: "var(--color-raised)",
                      borderColor: "var(--color-text)",
                      fontWeight: 650,
                    }
                  : {
                      background: "var(--color-raised)",
                      color: "var(--color-text)",
                      borderColor: "var(--color-text)",
                    }),
              }}
            >
              <v.icon aria-hidden="true" size={17} strokeWidth={1.8} style={{ width: 20 }} />
              {v.label}
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  // Header: barra navy arrotondata (prototipo), logo originale invariato.
  // Desktop: navigazione orizzontale. Mobile: hamburger con drawer laterale.
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 50, paddingTop: 8, paddingBottom: 2 }}>
      <div className="shell">
        <div
          className="site-header"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "0 22px",
            minHeight: 76,
          }}
        >
        <Link
          href="/"
          onClick={() => setAperto(false)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-2)",
            fontWeight: 800,
            fontSize: "0.95rem",
            letterSpacing: "-0.01em",
            textDecoration: "none",
            whiteSpace: "nowrap",
            color: "#ffffff",
            flexShrink: 0,
          }}
        >
          <Image
            src="/logo-icon.png"
            alt=""
            width={28}
            height={28}
            priority
            aria-hidden
            style={{ display: "block", height: 28, width: "auto" }}
          />
          <span>
            Osservatorio <span style={{ color: "var(--color-accent)" }}>Infortuni</span>
          </span>
        </Link>

        {/* Navigazione orizzontale: solo desktop */}
        <nav
          aria-label="Navigazione principale"
          className="nav-desktop"
          style={{
            // Niente display inline: la visibilità la decide .nav-desktop in CSS,
            // altrimenti un display:flex qui sovrascrive il nascondiglio mobile
            // e la nav finisce schiacciata dentro la barra a 390px.
            alignItems: "center",
            gap: 2,
            flex: 1,
            justifyContent: "center",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          {VOCI.slice(0, 6).map((v) => (
            <Link
              key={v.href}
              href={v.href}
              aria-current={attiva(v.href) ? "page" : undefined}
              style={{
                fontSize: "0.76rem",
                fontWeight: 700,
                color: attiva(v.href) ? "#ffffff" : "rgba(255,255,255,0.78)",
                textDecoration: "none",
                padding: "8px 9px",
                borderRadius: 8,
                whiteSpace: "nowrap",
                background: attiva(v.href) ? "rgba(255,255,255,0.12)" : "transparent",
              }}
            >
              {v.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginLeft: "auto" }}>
          <button
            type="button"
            aria-label="Cerca nel sito (Ctrl+K)"
            title="Cerca nel sito (Ctrl+K)"
            onClick={() => window.dispatchEvent(new Event("osservatorio:apri-ricerca"))}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 34,
              height: 34,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.08)",
              cursor: "pointer",
              padding: 0,
              color: "#dbe7f1",
            }}
          >
            <Search aria-hidden="true" size={17} strokeWidth={1.9} />
          </button>
          <button
            aria-expanded={aperto}
            onClick={() => setAperto((a) => !a)}
            style={{
              display: "inline-flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 4,
              width: 34,
              height: 34,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.08)",
              cursor: "pointer",
              padding: 0,
              color: "#ffffff",
            }}
          >
            <Menu aria-hidden="true" size={18} strokeWidth={1.9} />
          </button>
        </div>
        </div>
      </div>

      {aperto && (
        <>
          <div
            onClick={() => setAperto(false)}
            aria-hidden="true"
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(26, 24, 23, 0.4)",
              zIndex: 90,
            }}
          />
          <nav
            aria-label="Sezioni del sito"
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "min(320px, 86vw)",
              background: "var(--color-raised)",
              zIndex: 100,
              borderLeft: "1px solid var(--color-divider)",
              boxShadow: "-16px 0 36px rgba(0,0,0,0.14)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "var(--space-3) var(--space-4)",
                borderBottom: "1px solid var(--color-divider)",
              }}
            >
              <div>
                <span style={{ fontWeight: 800, fontSize: "0.95rem", display: "block" }}>Esplora l&apos;osservatorio</span>
                <span style={{ color: "var(--color-text-muted)", fontSize: "0.75rem" }}>Dati, strumenti e metodo</span>
              </div>
              <button
                type="button"
                aria-label="Chiudi il menu"
                onClick={() => setAperto(false)}
                style={{ border: "none", background: "transparent", cursor: "pointer", fontSize: "1.2rem", color: "var(--color-text)", padding: 4 }}
              >
                <X aria-hidden="true" size={20} strokeWidth={1.8} />
              </button>
            </div>
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                overscrollBehavior: "contain",
                WebkitOverflowScrolling: "touch",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                gap: "14px",
                padding: "var(--space-1) var(--space-3)",
              }}
            >
              {["Esplora", "Strumenti", "Trasparenza"].map((group) => (
                <div key={group}>
                  <div style={{ color: "var(--color-text-muted)", fontSize: "0.7rem", fontWeight: 750, letterSpacing: "0.1em", textTransform: "uppercase", padding: "6px 12px 3px" }}>{group}</div>
                  {VOCI.filter((v) => v.group === group).map((v) => (
                <Link
                  key={v.href}
                  href={v.href}
                  onClick={() => setAperto(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    textDecoration: "none",
                    color: attiva(v.href) ? "var(--color-raised)" : "var(--color-text)",
                    background: attiva(v.href) ? "var(--color-text)" : "transparent",
                    fontWeight: attiva(v.href) ? 800 : 600,
                    padding: "6px 12px",
                    borderRadius: 8,
                    fontSize: "0.95rem",
                  }}
                >
                  <v.icon aria-hidden="true" size={18} strokeWidth={1.8} style={{ width: 22, opacity: attiva(v.href) ? 1 : 0.65 }} />
                  {v.label}
                </Link>
                  ))}
                </div>
              ))}
              <a
                href="https://github.com/dynamic1990/osservatorio-infortuni"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAperto(false)}
                style={{ display: "flex", alignItems: "center", gap: 8, margin: "auto 12px 0", padding: "2px 10px", border: "1px solid var(--color-text)", color: "var(--color-text)", textDecoration: "none", fontWeight: 700, fontSize: "0.85rem" }}
              >
                <GitHubIcon size={15} /> Codice sorgente su GitHub <ExternalLink aria-hidden="true" size={13} strokeWidth={1.8} style={{ marginLeft: "auto" }} />
              </a>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
