// Scelta di consenso per Google Analytics.
//
// Il valore vive in localStorage: "granted" o "denied". Nessun cookie di
// consenso, nessuna chiamata di rete prima della scelta. La chiave cambia
// versione quando cambia il testo dell'informativa, cosi' la scelta vecchia
// non vale per una informativa diversa.
//
// Lo stato si legge con useSyncExternalStore: il server non conosce la
// scelta ("sconosciuto"), il client legge localStorage. Cosi' il banner non
// compare per chi ha gia' scelto e non serve un setState dentro un effect.

export const CONSENSO_CHIAVE = "osservatorio-consenso-analytics-v1";

export type Consenso = "granted" | "denied" | null;
export type ConsensoLetto = Consenso | "sconosciuto";

const ascoltatori = new Set<() => void>();

function notifica(): void {
  for (const ascoltatore of ascoltatori) ascoltatore();
}

export function consensoCorrente(): Consenso {
  if (typeof window === "undefined") return null;
  try {
    const valore = window.localStorage.getItem(CONSENSO_CHIAVE);
    return valore === "granted" || valore === "denied" ? valore : null;
  } catch {
    return null;
  }
}

export function consensoServer(): ConsensoLetto {
  return "sconosciuto";
}

export function iscriviConsenso(ascoltatore: () => void): () => void {
  ascoltatori.add(ascoltatore);
  const onStorage = (evento: StorageEvent) => {
    if (evento.key === CONSENSO_CHIAVE) ascoltatore();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    ascoltatori.delete(ascoltatore);
    window.removeEventListener("storage", onStorage);
  };
}

export function salvaConsenso(valore: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENSO_CHIAVE, valore);
    window.localStorage.setItem(`${CONSENSO_CHIAVE}-data`, new Date().toISOString());
  } catch {
    // Storage bloccato (navigazione privata o policy): la scelta vale per
    // questa visita, il banner non puo' ricordarla alla successiva.
  }
  notifica();
}

export function revocaConsenso(): void {
  // Revocare significa smettere di raccogliere, non tornare a "nessuna
  // scelta": salviamo "denied" cosi' il banner non ricompare da solo e GA
  // resta spento. Per riattivarlo si passa da /privacy.
  salvaConsenso("denied");
}
