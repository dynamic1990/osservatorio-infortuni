import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import { briciole } from "@/lib/structured-data";
import type { CSSProperties } from "react";
import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
import { ThemeHero } from "@/components/temi/theme-hero";
import {
  andamento,
  territorio,
  settoriTema,
  persone,
  benchmarkTema,
  ANNO_CORRENTE,
  ANNO_PRECEDENTE,
} from "@/lib/temi";
import { mille, decimale } from "@/components/home/format-home";

export const revalidate = 86_400;

export const metadata: Metadata = metaPagina({
  percorso: "/temi",
  titolo: "Esplora per temi",
  descrizione:
    "Gli infortuni sul lavoro letti per tema: andamento nel tempo, territori, comparti produttivi, persone coinvolte, gravità delle lesioni e confronto europeo. Ogni tema ha i propri indicatori di apertura e i propri grafici.",
  tipo: "website",
});

interface Tema {
  href: string;
  eyebrow: string;
  /** Colore della serie a cui il tema appartiene. Deve stare in PALETTE
      (src/lib/palette.ts) e superare 4,5:1 su bianco: un'etichetta colorata
      che non si legge e' peggio di una grigia. */
  colore: string;
  titolo: string;
  descrizione: string;
  numeri: { valore: string; etichetta: string }[];
}

const TEMI: Tema[] = [
  {
    href: "/temi/andamento",
    eyebrow: "Tempo",
    colore: "#1b5162",
    titolo: "Come cambiano gli infortuni",
    descrizione:
      "Dodici anni di denunce e di casi mortali, con il tasso di incidenza calcolato sugli occupati. Serve a separare il fenomeno dall'andamento dell'occupazione: più denunce possono voler dire più lavoro, non più rischio.",
    numeri: [
      { valore: mille(andamento.casi), etichetta: `denunce ${ANNO_CORRENTE}` },
      { valore: mille(andamento.mortali), etichetta: `casi mortali ${ANNO_CORRENTE}` },
    ],
  },
  {
    href: "/temi/territori",
    eyebrow: "Geografia",
    colore: "#2f6f9e",
    titolo: "Dove il rischio è più alto",
    descrizione:
      "Mappa e classifica regionale, macro-aree ISTAT, e i motivi per cui una graduatoria territoriale va letta con cautela. La quota di denunce senza settore attribuito cambia molto da regione a regione.",
    numeri: [
      { valore: decimale(territorio.indiceNazionale, 1), etichetta: `infortuni ogni 1.000 occupati (${territorio.anno})` },
      { valore: territorio.nomeMax, etichetta: "regione con l'incidenza più alta" },
    ],
  },
  {
    href: "/temi/comparti",
    eyebrow: "Economia",
    colore: "#8a5c14",
    titolo: "Quali lavori fanno male",
    descrizione:
      "Incidenza e giornate perse per sezione ATECO, con il dettaglio per divisione e le cause ricorrenti nei casi Infor.MO. Il denominatore è diverso per ogni settore: gli occupati del settore, non quelli nazionali.",
    numeri: [
      { valore: decimale(settoriTema.indiceMax.indiceIncidenza, 1), etichetta: `${settoriTema.indiceMax.nome}, ogni 1.000 occupati` },
      { valore: `${decimale(settoriTema.quotaSenzaSettore, 1)}%`, etichetta: "denunce senza settore attribuito" },
    ],
  },
  {
    href: "/temi/persone",
    eyebrow: "Chi",
    colore: "#5b4b8a",
    titolo: "Chi si infortuna",
    descrizione:
      "Genere, età, gestione assicurativa e tipo di indennizzo. Il profilo cambia molto tra chi ha meno di sei mesi di esperienza e chi lavora da vent'anni.",
    numeri: [
      { valore: `${decimale(persone.quotaMaschi ?? 0, 1)}%`, etichetta: "dei casi riguarda uomini" },
      { valore: mille(persone.rendita), etichetta: `rendite dirette (${persone.anno})` },
    ],
  },
  {
    href: "/temi/gravita",
    eyebrow: "Conseguenze",
    colore: "#bd2b26",
    titolo: "Quanto pesa un infortunio",
    descrizione:
      "Grado di menomazione, durata dell'inabilità, stagionalità e giorni della settimana. Tre giorni di assenza e una rendita al 16% occupano la stessa riga in un database. Per chi le subisce non sono la stessa cosa.",
    numeri: [
      { valore: mille(persone.capitale), etichetta: "indennizzi in capitale" },
      { valore: mille(persone.rendita), etichetta: "rendite dirette" },
    ],
  },
  {
    href: "/temi/europa",
    eyebrow: "Confronto",
    colore: "#00875c",
    titolo: "L'Italia in Europa",
    descrizione:
      "Il tasso standardizzato Eurostat (ESAW) mette i paesi sullo stesso denominatore demografico. Senza, il confronto internazionale misura soprattutto differenze nelle regole di denuncia.",
    numeri: [
      { valore: decimale(benchmarkTema.italia ?? 0, 2), etichetta: `mortali ogni 100.000 occupati (${benchmarkTema.anno})` },
      { valore: `${benchmarkTema.posizione}° su ${benchmarkTema.totalePaesi}`, etichetta: "posizione italiana" },
    ],
  },
];

export default function TemiPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole("/temi", "Esplora per temi")) }}
      />
      <ThemeHero
        eyebrow="Esplorazione per temi"
        titolo={
          <>
            Gli stessi dati,
            <br />
            sei <em>domande</em>
          </>
        }
        descrizione={`La home dà il quadro generale. Qui ogni tema apre una parte: andamento, territori, comparti, persone, conseguenze, confronto europeo. Ogni pagina parte dal confronto ${ANNO_CORRENTE} contro ${ANNO_PRECEDENTE} e dichiara i limiti del dato che mostra.`}
      />

      <nav className="temi-grid" aria-label="Temi di esplorazione">
        {TEMI.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="tema-card"
            style={{ "--tema-colore": t.colore } as CSSProperties}
          >
            <span className="tema-eyebrow">{t.eyebrow}</span>
            <span className="tema-title">{t.titolo}</span>
            <span className="tema-desc">{t.descrizione}</span>
            <span className="tema-numbers">
              {t.numeri.map((n) => (
                <span key={n.etichetta}>
                  <strong>{n.valore}</strong>
                  <small>{n.etichetta}</small>
                </span>
              ))}
            </span>
            <span className="tema-arrow" aria-hidden="true">
              <IconArrowUpRight size={16} strokeWidth={2.2} />
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
