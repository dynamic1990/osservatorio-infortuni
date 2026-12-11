import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Esplora per temi | Osservatorio Infortuni sul Lavoro",
  description:
    "I dati sugli infortuni sul lavoro letti per tema: andamento nel tempo, territori, comparti produttivi, persone coinvolte, gravità delle lesioni, confronto europeo e cronaca. Ogni tema ha i suoi numeri di apertura e i suoi grafici, senza doverli cercare in una pagina unica.",
  alternates: { canonical: "/temi" },
};

interface Tema {
  href: string;
  eyebrow: string;
  titolo: string;
  descrizione: string;
  numeri: { valore: string; etichetta: string }[];
}

const TEMI: Tema[] = [
  {
    href: "/temi/andamento",
    eyebrow: "Tempo",
    titolo: "Come cambiano gli infortuni",
    descrizione:
      "Dodici anni di denunce e di casi mortali, con il tasso di incidenza normalizzato sugli occupati. La domanda è una sola: il fenomeno sta crescendo o calando, al netto di quanta gente lavora.",
    numeri: [
      { valore: mille(andamento.casi), etichetta: `denunce ${ANNO_CORRENTE}` },
      { valore: mille(andamento.mortali), etichetta: `casi mortali ${ANNO_CORRENTE}` },
    ],
  },
  {
    href: "/temi/territori",
    eyebrow: "Geografia",
    titolo: "Dove il rischio è più alto",
    descrizione:
      "Mappa e classifica regionale, macro-aree ISTAT e i limiti che rendono una graduatoria territoriale meno ovvia di quanto sembri. Il numero grezzo dice poco: conta il rapporto con chi lavora.",
    numeri: [
      { valore: decimale(territorio.indiceNazionale, 1), etichetta: `infortuni ogni 1.000 occupati (${territorio.anno})` },
      { valore: territorio.nomeMax, etichetta: "regione con l'incidenza più alta" },
    ],
  },
  {
    href: "/temi/comparti",
    eyebrow: "Economia",
    titolo: "Quali lavori fanno male",
    descrizione:
      "Incidenza e giornate perse per sezione ATECO, dal dettaglio per divisione alle cause ricorrenti nei casi Infor.MO. Edilizia, trasporti, agricoltura: dove il rischio è strutturale e non casuale.",
    numeri: [
      { valore: decimale(settoriTema.indiceMax.indiceIncidenza, 1), etichetta: `${settoriTema.indiceMax.nome}, ogni 1.000 occupati` },
      { valore: `${decimale(settoriTema.quotaSenzaSettore, 1)}%`, etichetta: "denunce senza settore attribuito" },
    ],
  },
  {
    href: "/temi/persone",
    eyebrow: "Chi",
    titolo: "Chi si infortuna",
    descrizione:
      "Genere, età, gestione assicurativa e tipo di indennizzo. E la coda grave del fenomeno: le menomazioni che diventano rendita, non solo giorni di assenza.",
    numeri: [
      { valore: `${decimale(persone.quotaMaschi ?? 0, 1)}%`, etichetta: "dei casi riguarda uomini" },
      { valore: mille(persone.rendita), etichetta: `rendite dirette (${persone.anno})` },
    ],
  },
  {
    href: "/temi/gravita",
    eyebrow: "Conseguenze",
    titolo: "Quanto pesa un infortunio",
    descrizione:
      "Grado di menomazione, durata dell'inabilità, stagionalità e giorni della settimana. La differenza tra un infortunio che si chiude in tre giorni e uno che cambia la vita.",
    numeri: [
      { valore: mille(persone.capitale), etichetta: "indennizzi in capitale" },
      { valore: mille(persone.rendita), etichetta: "rendite dirette" },
    ],
  },
  {
    href: "/temi/europa",
    eyebrow: "Confronto",
    titolo: "L'Italia in Europa",
    descrizione:
      "Il tasso standardizzato Eurostat mette i paesi sullo stesso denominatore. Serve a rispondere a una domanda scomoda: siamo messi peggio o solo più attenti a registrarli?",
    numeri: [
      { valore: decimale(benchmarkTema.italia ?? 0, 2), etichetta: `mortali ogni 100.000 occupati (${benchmarkTema.anno})` },
      { valore: `${benchmarkTema.posizione}° su ${benchmarkTema.totalePaesi}`, etichetta: "posizione italiana" },
    ],
  },
];

export default function TemiPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <ThemeHero
        eyebrow="Esplorazione per temi"
        titolo={
          <>
            Sei modi di guardare
            <br />
            gli stessi <em>numeri</em>
          </>
        }
        descrizione={`La home dà il quadro. Qui i dati si aprono per tema, uno alla volta: ogni pagina ha i suoi indicatori di apertura (${ANNO_CORRENTE} contro ${ANNO_PRECEDENTE}), i suoi grafici e i limiti dichiarati. Si sceglie la domanda, non il grafico.`}
      />

      <nav className="temi-grid" aria-label="Temi di esplorazione">
        {TEMI.map((t) => (
          <Link key={t.href} href={t.href} className="tema-card">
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
