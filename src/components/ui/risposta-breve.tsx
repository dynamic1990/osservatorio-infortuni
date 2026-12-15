import type { ReactNode } from "react";

// Blocco risposta in apertura.
//
// Il problema che risolve: la pagina racconta il fenomeno, ma la risposta
// diretta alla domanda del titolo sta a metà pagina, dentro un grafico. Chi
// arriva da una ricerca, e soprattutto un motore di risposta che deve citare
// una fonte, trova prima il contorno che il numero.
//
// Il formato è fisso: entità, periodo, numero, fonte, in 40-100 parole. Non è
// un riassunto della pagina, è la frase che si può citare da sola senza il
// resto. Per questo la fonte sta dentro la frase e non in nota: un numero
// citato senza fonte, in un sito che promette "puoi controllare ogni cifra",
// è peggio di nessun numero.
//
// Perché non un `<aside>`: non è contenuto accessorio, è l'apertura del
// documento. Sta nel flusso, subito dopo la testata, prima dei grafici.

interface Props {
  /** La domanda a cui il blocco risponde, in forma di affermazione breve. */
  titolo?: string;
  children: ReactNode;
  /** Ancora per i link diretti, es. "risposta-territori". */
  id?: string;
}

export function RispostaBreve({ titolo = "In breve", children, id }: Props) {
  return (
    <section className="risposta-breve" aria-labelledby={id}>
      <h2 id={id}>{titolo}</h2>
      {children}
    </section>
  );
}
