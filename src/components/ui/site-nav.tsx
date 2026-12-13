"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconBook,
  IconCoin,
  IconCompass,
  IconFirstAidKit,
  IconExternalLink,
  IconFileText,
  IconHome,
  IconBuildingBank,
  IconMenu2,
  IconNews,
  IconSearch,
  IconUserSearch,
  IconSitemap,
  IconX,
} from "@tabler/icons-react";
import { GitHubIcon } from "./social-icons";

// Le voci sono raggruppate per la domanda a cui rispondono, non per reparto.
// "Esplora" sono i dati, "Strumenti" le cose che si usano (calcolatore,
// report), "Trasparenza" il metodo. La barra in alto mostra le sei voci di
// esplora; tutto il resto sta dietro un'unica voce dichiarata, "Altro".
//
// Prima l'unico modo per arrivare a Report, Bandi, Fonti e Progetto era un
// bottone con tre linee e nessuna parola: quattro sezioni del sito esistevano
// solo per chi indovinava che l'icona le conteneva. Un menu si annuncia.
const VOCI = [
  { href: "/", label: "Quadro generale", short: "Quadro", icon: IconHome, group: "Esplora" },
  { href: "/temi", label: "Temi", icon: IconCompass, group: "Esplora" },
  { href: "/cronaca-infortuni", label: "Cronaca di infortuni", short: "Cronaca", icon: IconNews, group: "Esplora" },
  { href: "/analisi-delle-cause", label: "Analisi delle cause", short: "Cause", icon: IconSitemap, group: "Esplora" },
  { href: "/malattie-professionali", label: "Malattie professionali", short: "Malattie", icon: IconFirstAidKit, group: "Esplora" },
  { href: "/vigilanza", label: "Vigilanza", icon: IconUserSearch, group: "Esplora" },
  { href: "/report", label: "Report", icon: IconFileText, group: "Strumenti" },
  { href: "/calcolatore-costo-infortunio", label: "Costo dell'infortunio", icon: IconCoin, group: "Strumenti" },
  { href: "/bandi-e-finanziamenti", label: "Bandi e finanziamenti", icon: IconBuildingBank, group: "Strumenti" },
  { href: "/fonti", label: "Fonti e metodo", icon: IconBook, group: "Trasparenza" },
  { href: "/progetto", label: "Il progetto", icon: IconFileText, group: "Trasparenza" },
];

const GRUPPI = ["Esplora", "Strumenti", "Trasparenza"] as const;

// Le sei voci che restano in barra: le domande sul fenomeno. Report e
// strumenti stanno nel menu, dove c'è spazio per la descrizione.
const PRIMARIE = VOCI.filter((v) => v.group === "Esplora");

export function SiteNav({ variant = "top" }: { variant?: "top" | "bottom" }) {
  const pathname = usePathname();
  // Il menu si chiude quando cambia la pagina. Non si fa con un effetto:
  // un setState sincrono dentro useEffect provoca un render a cascata, e la
  // regola di React lo vieta esplicitamente. Si tiene la rotta accanto allo
  // stato e si corregge durante il render: e' il pattern previsto per
  // "lo stato dipende da un valore esterno che cambia".
  const [menuState, setMenuState] = useState({ aperto: false, path: pathname });
  const aperto = menuState.aperto;
  if (menuState.path !== pathname) {
    setMenuState({ aperto: false, path: pathname });
  }
  const setAperto = (v: boolean | ((a: boolean) => boolean)) =>
    setMenuState((st) => ({
      ...st,
      aperto: typeof v === "function" ? v(st.aperto) : v,
    }));
  const pannelloRef = useRef<HTMLDivElement>(null);
  const bottoneRef = useRef<HTMLButtonElement>(null);

  const attiva = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Il menu contiene una sezione attiva? Allora la voce "Altro" si accende:
  // senza questo, chi è su /report vede la barra senza nessuna voce attiva e
  // pensa di essere fuori dal sito.
  const attivaNelMenu = VOCI.some((v) => v.group !== "Esplora" && attiva(v.href));

  // Con il pannello aperto: Esc chiude, e il focus resta dentro finché è
  // aperto. Un drawer che si può chiudere solo col mouse è un drawer rotto.
  useEffect(() => {
    if (!aperto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottoneRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !pannelloRef.current) return;
      const focusabili = pannelloRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusabili.length === 0) return;
      const primo = focusabili[0];
      const ultimo = focusabili[focusabili.length - 1];
      if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primo.focus();
      } else if (e.shiftKey && document.activeElement === primo) {
        e.preventDefault();
        ultimo.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      pannelloRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    }, 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [aperto]);

  // Blocca lo scroll della pagina sotto il pannello: su iOS il fondo scorre
  // comunque e il menu sembra staccarsi.
  useEffect(() => {
    if (!aperto) return;
    const prec = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prec;
    };
  }, [aperto]);

  // Footer: link semplici, niente pannello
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
          className="shell"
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
                      fontWeight: 600,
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

  return (
    <header className="site-header-wrap">
      <div className="shell">
        <div className="site-header">
          <Link href="/" className="brand" aria-label="Osservatorio Infortuni, torna al quadro generale">
            <Image
              src="/logo-icon.png"
              alt=""
              width={36}
              height={36}
              priority
              aria-hidden
              style={{ display: "block", height: 36, width: "auto" }}
            />
            <span>
              Osservatorio <span style={{ color: "var(--color-accent)" }}>Infortuni</span>
            </span>
          </Link>

          <nav aria-label="Navigazione principale" className="nav-desktop">
            {PRIMARIE.map((v) => (
              <Link
                key={v.href}
                href={v.href}
                aria-current={attiva(v.href) ? "page" : undefined}
                className={`nav-link${attiva(v.href) ? " is-active" : ""}`}
              >
                {v.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Cerca nel sito (Ctrl+K)"
              title="Cerca nel sito (Ctrl+K)"
              onClick={() => window.dispatchEvent(new Event("osservatorio:apri-ricerca"))}
            >
              <IconSearch aria-hidden="true" size={17} strokeWidth={1.9} />
            </button>
            <button
              ref={bottoneRef}
              type="button"
              className={`nav-more-btn${attivaNelMenu ? " is-active" : ""}`}
              aria-expanded={aperto}
              aria-controls="menu-sezioni"
              onClick={() => setAperto((a) => !a)}
            >
              {aperto ? (
                <IconX aria-hidden="true" size={17} strokeWidth={1.9} />
              ) : (
                <IconMenu2 aria-hidden="true" size={17} strokeWidth={1.9} />
              )}
              <span>{aperto ? "Chiudi" : "Altro"}</span>
            </button>
          </div>
        </div>
      </div>

      {aperto && (
        <>
          <div className="menu-backdrop" onClick={() => setAperto(false)} aria-hidden="true" />
          <div
            id="menu-sezioni"
            ref={pannelloRef}
            className="menu-pannello"
            role="dialog"
            aria-modal="true"
            aria-label="Tutte le sezioni"
          >
            <div className="menu-testata">
              <div>
                <span className="menu-titolo">Tutte le sezioni</span>
                <span className="menu-sottotitolo">Dati, strumenti e metodo</span>
              </div>
              <button
                type="button"
                className="nav-icon-btn"
                aria-label="Chiudi il menu"
                onClick={() => setAperto(false)}
              >
                <IconX aria-hidden="true" size={20} strokeWidth={1.8} />
              </button>
            </div>

            <div className="menu-corpo">
              {GRUPPI.map((gruppo) => (
                <div key={gruppo} className="menu-gruppo">
                  <div className="menu-gruppo-titolo">{gruppo}</div>
                  {VOCI.filter((v) => v.group === gruppo).map((v) => (
                    <Link
                      key={v.href}
                      href={v.href}
                      onClick={() => setAperto(false)}
                      className={`menu-voce${attiva(v.href) ? " is-active" : ""}`}
                      aria-current={attiva(v.href) ? "page" : undefined}
                    >
                      <v.icon aria-hidden="true" size={18} strokeWidth={1.8} />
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
                className="menu-github"
              >
                <GitHubIcon size={15} />
                Codice sorgente su GitHub
                <IconExternalLink aria-hidden="true" size={13} strokeWidth={1.8} style={{ marginLeft: "auto" }} />
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
