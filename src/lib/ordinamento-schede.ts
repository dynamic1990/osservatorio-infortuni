export type OrdinamentoDownload = "predefinito" | "discendente" | "ascendente";

interface SchedaOrdinabile {
  slug: string;
}

interface GruppoOrdinabile<T extends SchedaOrdinabile> {
  schede: T[];
}

export function conteggioDownload(
  slug: string,
  downloads: Record<string, number> | undefined,
): number | null {
  const valore = downloads?.[slug];
  if (typeof valore !== "number" || !Number.isFinite(valore) || valore < 0) return null;
  return Math.trunc(valore);
}

export function conteggiDisponibili(downloads: Record<string, number> | undefined): boolean {
  if (!downloads) return false;
  return Object.keys(downloads).some((slug) => conteggioDownload(slug, downloads) !== null);
}

export function ordinaSchedePerDownload<T extends SchedaOrdinabile>(
  schede: readonly T[],
  downloads: Record<string, number> | undefined,
  ordine: OrdinamentoDownload,
): T[] {
  if (ordine === "predefinito" || !downloads) return [...schede];
  return schede
    .map((scheda, indice) => ({
      scheda,
      indice,
      valore: conteggioDownload(scheda.slug, downloads) ?? 0,
    }))
    .sort((a, b) => {
      if (a.valore !== b.valore) {
        return ordine === "discendente" ? b.valore - a.valore : a.valore - b.valore;
      }
      return a.indice - b.indice;
    })
    .map((voce) => voce.scheda);
}

export function ordinaGruppiPerDownload<T extends SchedaOrdinabile, G extends GruppoOrdinabile<T>>(
  gruppi: readonly G[],
  downloads: Record<string, number> | undefined,
  ordine: OrdinamentoDownload,
): G[] {
  if (ordine === "predefinito" || !downloads) {
    return gruppi.map((gruppo) => ({ ...gruppo, schede: [...gruppo.schede] }));
  }
  return gruppi
    .map((gruppo, indice) => {
      const schede = ordinaSchedePerDownload(gruppo.schede, downloads, ordine);
      const prima = schede[0];
      const valore = prima ? (conteggioDownload(prima.slug, downloads) ?? 0) : 0;
      return { gruppo: { ...gruppo, schede }, indice, valore };
    })
    .sort((a, b) => {
      if (a.valore !== b.valore) {
        return ordine === "discendente" ? b.valore - a.valore : a.valore - b.valore;
      }
      return a.indice - b.indice;
    })
    .map((voce) => voce.gruppo);
}
