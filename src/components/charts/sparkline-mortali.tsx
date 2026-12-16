import serieDecennale from "@/data/generated/inail-serie-decennale.json";

/* Micro-grafico della serie dei mortali 2014-2025, accanto al "3,3 al giorno".
 *
 * Perché esiste: la media giornaliera da sola non dice se quel valore è in
 * linea con la storia o è un picco. Dodici punti in 108x30 pixel lo dicono
 * senza rubare spazio al numero.
 *
 * Regole rispettate: nessuna animazione (i grafici non si animano), nessun
 * colore che porti significato da solo, e la provenienza resta scritta sotto
 * il numero: periodo e fonte sono già nella riga del pannello, qui si aggiunge
 * l'intervallo della serie.
 *
 * Il disegno è aria-hidden: il significato lo porta la didascalia in testo,
 * che un lettore di schermo legge come tutto il resto. */

type Riga = { anno: number; mortali: number | null };

const SERIE: Riga[] = (serieDecennale.serie as Riga[]).filter(
  (r) => typeof r.mortali === "number",
);

const VALORI = SERIE.map((r) => r.mortali as number);
const MIN = Math.min(...VALORI);
const MAX = Math.max(...VALORI);

const LARGHEZZA = 108;
const ALTEZZA = 30;
const MARGINE = 3; /* MUTAZIONE DI PROVA: sara' ripristinata */

function x(indice: number) {
  if (VALORI.length < 2) return LARGHEZZA / 2;
  return MARGINE + (indice * (LARGHEZZA - MARGINE * 2)) / (VALORI.length - 1);
}

function y(valore: number) {
  if (MAX === MIN) return ALTEZZA / 2;
  return ALTEZZA - MARGINE - ((valore - MIN) / (MAX - MIN)) * (ALTEZZA - MARGINE * 2);
}

export function SparklineMortali() {
  const punti = VALORI.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const primo = SERIE[0];
  const ultimo = SERIE[SERIE.length - 1];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
      <svg
        width={LARGHEZZA}
        height={ALTEZZA}
        viewBox={`0 0 ${LARGHEZZA} ${ALTEZZA}`}
        aria-hidden="true"
        focusable="false"
        style={{ flex: "0 0 auto", overflow: "visible" }}
      >
        <line
          x1={MARGINE}
          y1={ALTEZZA - MARGINE}
          x2={LARGHEZZA - MARGINE}
          y2={ALTEZZA - MARGINE}
          stroke="var(--color-divider)"
          strokeWidth={1}
        />
        <polyline
          points={punti}
          fill="none"
          stroke="var(--color-text-soft)"
          strokeWidth={1.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx={x(VALORI.length - 1)} cy={y(VALORI[VALORI.length - 1])} r={2.4} fill="var(--color-accent)" />
      </svg>
      <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", lineHeight: 1.3 }}>
        {primo.anno}–{ultimo.anno}: da {primo.mortali} a {ultimo.mortali} esiti mortali l&apos;anno
      </span>
    </div>
  );
}
