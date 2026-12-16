// Nota di un grafico, chiusa di default.
//
// Il problema che risolve: sotto ogni grafico c'erano fino a 750 caratteri di
// metodologia, perimetro, fonte e avvertenze. Sono informazioni necessarie e
// vanno tenute, ma lette sempre spezzavano il ritmo della pagina: chi scorre
// incontrava un muro di testo e saltava, insieme alla nota, anche il grafico
// dopo. Chiuse, restano una riga che dice di che cosa parlano.
//
// Perche' <details> e non un bottone con stato: e' nativo. Funziona senza
// JavaScript e i browser aprono il blocco da soli quando la ricerca interna
// alla pagina (Ctrl+F) trova una corrispondenza dentro. Con un div nascosto
// via CSS o `hidden` quel testo sarebbe irraggiungibile proprio nel momento
// in cui serve, cioe' quando lo si sta cercando.
//
// Nessun "use client": non c'e' stato. Le icone Tabler sono SVG, si
// renderizzano sul server come tutto il resto.

import { IconChevronDown, IconInfoCircle } from "@/components/ui/icone";

interface Props {
  /** Testo del riepilogo: dice di cosa parla la nota, non "Leggi di più". */
  titolo?: string;
  children: React.ReactNode;
  /** Apre la nota al primo render: solo per avvertenze che falsano il dato. */
  aperta?: boolean;
}

export function NotaGrafico({ titolo = "Come leggere questo grafico", children, aperta = false }: Props) {
  return (
    <details className="nota-grafico" open={aperta}>
      <summary className="nota-grafico-toggle">
        <IconInfoCircle size={15} strokeWidth={1.8} aria-hidden />
        <span>{titolo}</span>
        <IconChevronDown className="nota-grafico-freccia" size={15} strokeWidth={1.8} aria-hidden />
      </summary>
      <div className="nota-grafico-testo">{children}</div>
    </details>
  );
}
