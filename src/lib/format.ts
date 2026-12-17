export function compactNumber(value?: number | string | null): string {
  if (value === undefined || value === null || value === "") return "0";
  const num = Number(value);
  if (isNaN(num)) return "0";
  if (num >= 1_000_000) return `${(num / 1_000_000).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 2 })} M`;
  if (num >= 1_000) return `${(num / 1_000).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: 1 })} k`;
  return num.toLocaleString("it-IT", { useGrouping: "always" });
}

/**
 * Milioni in stile redazionale: 4068773 -> "4,07 mln".
 *
 * Il sito scrive i milioni cosi' ("10,32 mln giornate perse"), non con la "M"
 * di compactNumber. Sotto il milione restituisce il numero esatto: meglio una
 * cifra leggibile che un arrotondamento che nasconde il valore.
 */
export function milioniIt(value?: number | string | null, cifre = 2): string {
  if (value === undefined || value === null || value === "") return "0";
  const num = Number(value);
  if (isNaN(num)) return "0";
  if (Math.abs(num) < 1_000_000) return num.toLocaleString("it-IT", { useGrouping: "always" });
  return `${(num / 1_000_000).toLocaleString("it-IT", {
    minimumFractionDigits: cifre,
    maximumFractionDigits: cifre,
  })} mln`;
}

export function exactNumber(value?: number | string | null): string {
  if (value === undefined || value === null || value === "") return "0";
  const num = Number(value);
  if (isNaN(num)) return "0";
  return num.toLocaleString("it-IT", { useGrouping: "always" });
}

export function percent(value?: number | string | null, digits = 1): string {
  if (value === undefined || value === null || value === "") return "0,0%";
  const num = Number(value);
  if (isNaN(num)) return "0,0%";
  return `${(num * 100).toLocaleString("it-IT", { useGrouping: "always", maximumFractionDigits: digits })}%`;
}

/**
 * Tasso per 1.000 abitanti/occupati, con decimali fissi e virgola italiana.
 *
 * Perche' serve: i valori arrivano gia' arrotondati a due decimali dal
 * dataset, ma JavaScript li stampa come `47.9` e `35.87`, cioe' con il punto
 * e con un numero diverso di decimali nella stessa lista. Su una pagina in
 * italiano il punto e' un separatore delle migliaia: `47.9` si legge
 * quarantasettemilanovecento. Con questa funzione: `47,90` e `35,87`.
 */
export function tasso(valore?: number | string | null, cifre = 2): string {
  if (valore === undefined || valore === null || valore === "") return "0,00";
  const num = Number(valore);
  if (isNaN(num)) return "0,00";
  return num.toLocaleString("it-IT", {
    useGrouping: "always",
    minimumFractionDigits: cifre,
    maximumFractionDigits: cifre,
  });
}

/**
 * Numero con decimali fissi e virgola italiana, per i casi in cui serve
 * mostrare il valore con una precisione dichiarata (quote, delta, medie).
 * `tasso` e questa condividono la regola: mai il punto decimale in pagina.
 */
export function decimale(n: number | string | null | undefined, cifre = 1): string {
  const num = Number(n);
  if (!Number.isFinite(num)) return (0).toFixed(cifre).replace(".", ",");
  return num.toLocaleString("it-IT", {
    useGrouping: "always",
    minimumFractionDigits: cifre,
    maximumFractionDigits: cifre,
  });
}

export function monthName(mese: number): string {
  const nomi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  return nomi[mese - 1] || `m${mese}`;
}

export function longDate(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}
