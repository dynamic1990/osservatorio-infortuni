const UPSTASH_URL_ENV = "UPSTASH_REDIS_REST_URL";
const UPSTASH_TOKEN_ENV = "UPSTASH_REDIS_REST_TOKEN";
const CHIAVE_PREFIX = "downloads:";
const TIMEOUT_MS = 800;

const BOT_USER_AGENT =
  /(?:bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|preview|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|python-urllib|httpx|go-http-client|node-fetch|undici|axios|libwww|scrapy|validator|monitor|^node$)/i;

export { UPSTASH_URL_ENV, UPSTASH_TOKEN_ENV, CHIAVE_PREFIX, TIMEOUT_MS };

export function chiaveDownload(slug: string): string {
  return `${CHIAVE_PREFIX}${slug}`;
}

function configurazione(env: NodeJS.ProcessEnv = process.env) {
  const url = env[UPSTASH_URL_ENV]?.trim();
  const token = env[UPSTASH_TOKEN_ENV]?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function upstashConfigurato(env: NodeJS.ProcessEnv = process.env): boolean {
  return configurazione(env) !== null;
}

export function deveContareDownload(request: Pick<Request, "method" | "headers">): boolean {
  if (request.method.toUpperCase() !== "GET") return false;
  if (request.headers.get("range") !== null) return false;
  const userAgent = (request.headers.get("user-agent") ?? "").trim();
  if (!userAgent) return false;
  return !BOT_USER_AGENT.test(userAgent);
}

async function chiamaUpstash(comando: unknown[], timeoutMs: number): Promise<unknown | null> {
  const config = configurazione();
  if (!config) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const risposta = await fetch(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(comando),
      signal: controller.signal,
    });
    if (!risposta.ok) return null;
    const dati: unknown = await risposta.json();
    if (!dati || typeof dati !== "object" || !("result" in dati)) return null;
    return (dati as { result: unknown }).result;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function numeroNonNegativo(valore: unknown): number | null {
  if (typeof valore === "number" && Number.isFinite(valore) && valore >= 0) {
    return Math.trunc(valore);
  }
  if (typeof valore === "string" && /^\d+$/.test(valore.trim())) {
    return Number(valore.trim());
  }
  return null;
}

export async function incrementaDownload(slug: string, timeoutMs = TIMEOUT_MS): Promise<number | null> {
  const risultato = await chiamaUpstash(["INCR", chiaveDownload(slug)], timeoutMs);
  return numeroNonNegativo(risultato);
}

export async function leggiDownloads(
  slugs: string[],
  timeoutMs = TIMEOUT_MS,
): Promise<Record<string, number> | null> {
  if (slugs.length === 0) return {};
  if (!upstashConfigurato()) return null;

  const risultato = await chiamaUpstash(
    ["MGET", ...slugs.map((slug) => chiaveDownload(slug))],
    timeoutMs,
  );
  if (!Array.isArray(risultato) || risultato.length !== slugs.length) return null;

  const conteggi: Record<string, number> = {};
  for (let i = 0; i < slugs.length; i += 1) {
    const valore = risultato[i];
    if (valore === null || valore === undefined || valore === "") {
      conteggi[slugs[i]] = 0;
      continue;
    }
    const numero = numeroNonNegativo(valore);
    if (numero === null) return null;
    conteggi[slugs[i]] = numero;
  }
  return conteggi;
}
