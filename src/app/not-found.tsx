import Link from "next/link";
import type { Metadata } from "next";

// 404 in italiano, dentro il sistema di design.
//
// Prima usciva la pagina di default di Next: "This page could not be found",
// in inglese, fuori dalla testata e dal piè di pagina, senza ricerca né uscite.
// Chi arriva da un link vecchio o sbagliato trovava un vicolo cieco. Qui
// restano le sei uscite che contano (i temi) più la ricerca, che è il modo
// più breve per ritrovare un dato.

export const metadata: Metadata = {
  title: "Pagina non trovata",
  robots: { index: false, follow: false },
};

const USCITE = [
  { href: "/temi", etichetta: "Esplora per temi" },
  { href: "/report", etichetta: "I report" },
  { href: "/analisi-delle-cause", etichetta: "Analisi delle cause" },
  { href: "/malattie-professionali", etichetta: "Malattie professionali" },
  { href: "/vigilanza", etichetta: "Vigilanza" },
  { href: "/fonti", etichetta: "Fonti e metodo" },
];

export default function NotFound() {
  return (
    <div className="shell" style={{ paddingTop: "var(--space-8)", paddingBottom: "var(--space-12)" }}>
      <div className="page-hero" style={{ borderBottom: "none" }}>
        <p className="eyebrow">Errore 404</p>
        <h1>Questa pagina non esiste</h1>
        <p className="lede" style={{ maxWidth: "56ch" }}>
          L&apos;indirizzo può essere sbagliato, oppure la pagina è stata spostata: i vecchi
          percorsi <code>/territori</code> e <code>/comparti</code> ora vivono nella sezione temi.
          Da qui puoi arrivare ai dati in un passaggio.
        </p>

        <nav aria-label="Pagine principali" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", margin: "var(--space-5) 0 0" }}>
          {USCITE.map((u) => (
            <Link key={u.href} href={u.href} className="btn-pill">
              {u.etichetta}
            </Link>
          ))}
        </nav>

        <p style={{ margin: "var(--space-4) 0 0", fontSize: "0.9375rem", color: "var(--color-text-soft)" }}>
          Oppure cerca un dato, un settore, una regione dalla barra di ricerca{" "}
          <kbd style={{ fontFamily: "var(--font-numeric)", fontSize: "0.75rem", border: "1px solid var(--color-border)", padding: "1px 5px" }}>
            Ctrl
          </kbd>
          {" "}+{" "}
          <kbd style={{ fontFamily: "var(--font-numeric)", fontSize: "0.75rem", border: "1px solid var(--color-border)", padding: "1px 5px" }}>
            K
          </kbd>
          , presente in ogni pagina.
        </p>
      </div>
    </div>
  );
}
