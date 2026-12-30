import Link from "next/link";
import { LINK_CORRELATI, type PaginaLinkCorrelati } from "@/data/link-correlati";

// Rimandi contestuali tra pagine di contenuto. Non è una seconda navigazione
// del sito: è il filo che collega un dato, il report che lo spiega e il caso
// che mostra cosa succede. La lista resta un blocco di documento, con hairline
// e senza card, come le sezioni che la ospitano.
export function LinkCorrelati({ pagina }: { pagina: PaginaLinkCorrelati }) {
  const blocco = LINK_CORRELATI[pagina];

  return (
    <nav className="doc-section link-correlati" aria-label={blocco.titolo}>
      <div className="doc-section-head">
        <h2>{blocco.titolo}</h2>
        <p>{blocco.introduzione}</p>
      </div>
      <ul className="link-correlati-lista">
        {blocco.link.map((voce) => (
          <li key={voce.href}>
            <Link href={voce.href}>
              <span className="link-correlati-testo">
                <span className="link-correlati-titolo">{voce.titolo}</span>
                <span className="link-correlati-nota">{voce.descrizione}</span>
              </span>
              <span className="link-correlati-freccia" aria-hidden="true">
                &rarr;
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
