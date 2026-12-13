import Link from "next/link";

/**
 * Righe "Scarica i dati" per le pagine tematiche.
 *
 * I CSV sono gli stessi tre dichiarati come distribution nei Dataset
 * (src/lib/structured-data.ts): se cambia un nome qui e non li', il link
 * scarica un 404 mentre il JSON-LD promette un file che non c'e'. Per questo
 * i percorsi stanno in una lista sola, e questa lista e' quella dei file
 * generati da scripts/etl/esporta_serie_csv.py.
 */
const FILE = [
  { href: "/data/serie-nazionale.csv", nome: "Serie nazionale", nota: "un valore per anno, 2014-2025" },
  { href: "/data/serie-regioni.csv", nome: "Serie per regione", nota: "20 regioni, 2021-2025" },
  { href: "/data/serie-comparti.csv", nome: "Serie per comparto", nota: "sezioni ATECO, 2020-2025" },
];

export function ScaricaDati({ cosa = "questi dati" }: { cosa?: string }) {
  return (
    <div className="scarica-dati">
      <span className="scarica-dati-titolo">Scarica {cosa}</span>
      <ul>
        {FILE.map((f) => (
          <li key={f.href}>
            <Link href={f.href} prefetch={false}>
              {f.nome}
            </Link>
            <span className="scarica-dati-nota">{f.nota}</span>
          </li>
        ))}
      </ul>
      <p className="scarica-dati-nota">
        CSV separato da punto e virgola, codifica UTF-8 con BOM (si apre in Excel senza errori).
        Ogni riga porta la sua unità di misura e la sua fonte. I dati restano soggetti alle
        licenze degli enti che li pubblicano.
      </p>
    </div>
  );
}
