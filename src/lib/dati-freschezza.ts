import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

/**
 * Data di generazione di un artefatto, letta dal file stesso.
 *
 * Una sola funzione per la sitemap e per i dati strutturati: se la sitemap
 * dichiara lastmod 23 settembre e il JSON-LD dice 10 dicembre (o viceversa),
 * i due segnali si contraddicono. Il formato ISO 8601 e' quello che schema.org
 * vuole in dateModified.
 *
 * Restituisce undefined se il file manca o non porta una data: meglio nessuna
 * data di una data inventata.
 */
export function dataGenerazione(percorsoRelativo: string): string | undefined {
  const p = path.join(process.cwd(), percorsoRelativo);
  if (!existsSync(p)) return undefined;
  try {
    const raw = JSON.parse(readFileSync(p, "utf8")) as {
      generatedAt?: unknown;
      extractedAt?: unknown;
      meta?: { generatedAt?: unknown };
      stats?: { generatoIl?: unknown };
    };
    const iso =
      raw?.generatedAt ?? raw?.extractedAt ?? raw?.meta?.generatedAt ?? raw?.stats?.generatoIl;
    if (typeof iso !== "string") return undefined;
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  } catch {
    return undefined;
  }
}

/** Come `dataGenerazione` ma in Date, per la sitemap. */
export function dataGenerazioneDate(percorsoRelativo: string): Date | undefined {
  const iso = dataGenerazione(percorsoRelativo);
  return iso ? new Date(iso) : undefined;
}

/**
 * La data piu' recente tra piu' file.
 *
 * L'home non dipende da un dataset solo: la sua lastmod era quella delle
 * notizie, quindi un aggiornamento della serie annuale non la rendeva "nuova".
 * Prendere il massimo e' conservativo e onesto: la pagina e' aggiornata quando
 * lo e' il suo dato piu' fresco.
 */
export function dataPiuRecente(percorsi: string[]): string | undefined {
  let max: string | undefined;
  for (const p of percorsi) {
    const iso = dataGenerazione(p);
    if (!iso) continue;
    if (!max || iso > max) max = iso;
  }
  return max;
}

export function dataPiuRecenteDate(percorsi: string[]): Date | undefined {
  const iso = dataPiuRecente(percorsi);
  return iso ? new Date(iso) : undefined;
}
