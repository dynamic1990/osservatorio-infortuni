import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  CHIAVE_PREFIX,
  TIMEOUT_MS,
  UPSTASH_TOKEN_ENV,
  UPSTASH_URL_ENV,
  chiaveDownload,
  deveContareDownload,
  incrementaDownload,
  leggiDownloads,
  upstashConfigurato,
} from "../src/lib/download-counter.ts";

const UA_BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
const URL_ENV = process.env[UPSTASH_URL_ENV];
const TOKEN_ENV = process.env[UPSTASH_TOKEN_ENV];
const fetchOriginale = globalThis.fetch;

function richiesta(method = "GET", headers = {}) {
  return new Request("https://www.osservatorioinfortuni.it/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile.pdf", {
    method,
    headers,
  });
}

function rispostaJson(corpo, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "content-type": "application/json" },
  });
}

beforeEach(() => {
  delete process.env[UPSTASH_URL_ENV];
  delete process.env[UPSTASH_TOKEN_ENV];
  globalThis.fetch = fetchOriginale;
});

afterEach(() => {
  if (URL_ENV === undefined) delete process.env[UPSTASH_URL_ENV];
  else process.env[UPSTASH_URL_ENV] = URL_ENV;
  if (TOKEN_ENV === undefined) delete process.env[UPSTASH_TOKEN_ENV];
  else process.env[UPSTASH_TOKEN_ENV] = TOKEN_ENV;
  globalThis.fetch = fetchOriginale;
});

test("chiave aggregata downloads:<slug>", () => {
  assert.equal(CHIAVE_PREFIX, "downloads:");
  assert.equal(chiaveDownload("pulizia-macchinario-carro-mobile"), "downloads:pulizia-macchinario-carro-mobile");
});

test("deve contare solo GET reali senza Range e con UA non bot", () => {
  assert.equal(deveContareDownload(richiesta("GET", { "user-agent": UA_BROWSER })), true);
  assert.equal(deveContareDownload(richiesta("HEAD", { "user-agent": UA_BROWSER })), false);
  assert.equal(deveContareDownload(richiesta("GET", { "user-agent": UA_BROWSER, range: "bytes=0-99" })), false);
  assert.equal(deveContareDownload(richiesta("GET", { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" })), false);
  assert.equal(deveContareDownload(richiesta("GET", { "user-agent": "curl/8.11.1" })), false);
  assert.equal(deveContareDownload(richiesta("GET", { "user-agent": "Mozilla/5.0 HeadlessChrome/152.0" })), false);
  assert.equal(deveContareDownload(richiesta("GET", {})), false);
});

test("upstashConfigurato è falso senza entrambe le variabili", () => {
  assert.equal(upstashConfigurato(), false);
  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io";
  assert.equal(upstashConfigurato(), false);
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  assert.equal(upstashConfigurato(), true);
});

test("incrementaDownload invia solo INCR atomico con la chiave aggregata", async () => {
  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io/";
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  let chiamata;
  globalThis.fetch = async (url, init) => {
    chiamata = { url, init };
    return rispostaJson({ result: 7 });
  };

  const risultato = await incrementaDownload("pulizia-macchinario-carro-mobile");
  assert.equal(risultato, 7);
  assert.equal(chiamata.url, "https://example.upstash.io");
  assert.equal(chiamata.init.method, "POST");
  assert.equal(chiamata.init.headers.Authorization, "Bearer token-di-prova");
  assert.deepEqual(JSON.parse(chiamata.init.body), ["INCR", "downloads:pulizia-macchinario-carro-mobile"]);
  assert.equal(chiamata.init.body.includes("Mozilla"), false);
  assert.equal(chiamata.init.signal instanceof AbortSignal, true);
});

test("incrementaDownload fallisce in modo aperto se Redis manca o risponde male", async () => {
  let chiamate = 0;
  globalThis.fetch = async () => {
    chiamate += 1;
    return rispostaJson({ result: 1 });
  };
  assert.equal(await incrementaDownload("pulizia-macchinario-carro-mobile"), null);
  assert.equal(chiamate, 0);

  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io";
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  globalThis.fetch = async () => rispostaJson({ error: "boom" }, 503);
  assert.equal(await incrementaDownload("pulizia-macchinario-carro-mobile"), null);

  globalThis.fetch = async () => {
    throw new Error("rete giù");
  };
  assert.equal(await incrementaDownload("pulizia-macchinario-carro-mobile"), null);

  globalThis.fetch = async () => rispostaJson({ result: "non-un-numero" });
  assert.equal(await incrementaDownload("pulizia-macchinario-carro-mobile"), null);
});

test("incrementaDownload rispetta il timeout breve", async () => {
  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io";
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  globalThis.fetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    });
  const inizio = Date.now();
  const risultato = await incrementaDownload("pulizia-macchinario-carro-mobile", 30);
  assert.equal(risultato, null);
  assert.ok(Date.now() - inizio >= 20);
  assert.equal(TIMEOUT_MS, 800);
});

test("leggiDownloads legge i conteggi aggregati con MGET e converte null in zero", async () => {
  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io";
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  let corpo;
  globalThis.fetch = async (_url, init) => {
    corpo = JSON.parse(init.body);
    return rispostaJson({ result: [5, "12", null] });
  };
  const conteggi = await leggiDownloads(["uno", "due", "tre"]);
  assert.deepEqual(conteggi, { uno: 5, due: 12, tre: 0 });
  assert.deepEqual(corpo, ["MGET", "downloads:uno", "downloads:due", "downloads:tre"]);
});

test("leggiDownloads torna null se manca Upstash o la risposta non è valida", async () => {
  let chiamate = 0;
  globalThis.fetch = async () => {
    chiamate += 1;
    return rispostaJson({ result: [] });
  };
  assert.equal(await leggiDownloads(["uno"]), null);
  assert.equal(chiamate, 0);

  process.env[UPSTASH_URL_ENV] = "https://example.upstash.io";
  process.env[UPSTASH_TOKEN_ENV] = "token-di-prova";
  globalThis.fetch = async () => rispostaJson({ result: ["boh"] });
  assert.equal(await leggiDownloads(["uno"]), null);

  globalThis.fetch = async () => rispostaJson({ result: [] });
  assert.equal(await leggiDownloads(["uno"]), null);
});
