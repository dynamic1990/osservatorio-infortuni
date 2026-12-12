// Formattazione numerica per la homepage.
// Nota: Intl con locale "it-IT" applica minimumGroupingDigits=2 e quindi non
// separa i numeri a 4 cifre (1198 -> "1198"). Su una piattaforma di dati
// statistici il raggruppamento costante è più leggibile, quindi lo forziamo
// inserendo il separatore a mano sulla parte intera.

function raggruppa(intero: string): string {
  const negativo = intero.startsWith("-");
  const cifre = negativo ? intero.slice(1) : intero;
  const out = cifre.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return negativo ? `-${out}` : out;
}

export function mille(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return raggruppa(Math.round(n).toString());
}

export function decimale(n: number, cifre = 1): string {
  if (!Number.isFinite(n)) return "0";
  const arrotondato = n.toFixed(cifre);
  const [intero, dec] = arrotondato.split(".");
  return dec ? `${raggruppa(intero)},${dec}` : raggruppa(intero);
}
