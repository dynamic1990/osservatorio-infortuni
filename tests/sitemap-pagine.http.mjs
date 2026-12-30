// Verifica end-to-end di sitemap, pagine indicizzabili e link interni.
//
// Gira dopo `npm run build` (npm run test:sitemap): legge il build reale,
// avvia `next start` su una porta libera e confronta /sitemap.xml con tutte
// le rotte HTML generate da Next. Non si accontenta di controllare il file
// sorgente: una pagina che risponde 200 con canonical sbagliato o che manca
// dalla sitemap fa fallire il test.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const ORIGIN = "https://www.osservatorioinfortuni.it";
const SITEMAP_URL = `${ORIGIN}/sitemap.xml`;
const REDIRECT_ROUTES = new Set(["/casi-mortali", "/comparti", "/territori", "/stato-fonti"]);

let server;
let baseUrl;
let manifestRoutes;
let sitemap;
let pageCache = new Map();

function portaAperta() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function attendiServer(url) {
  const fine = Date.now() + 30_000;
  while (Date.now() < fine) {
    try {
      const r = await fetch(url, { redirect: "manual" });
      if (r.status < 500) return;
    } catch {
      // il server non ha ancora aperto la porta
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("next start non ha risposto in 30 secondi");
}

function analizzaSitemap(xml) {
  const urlset = xml.match(/<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/);
  assert.ok(urlset, "sitemap senza namespace sitemap 0.9");
  const voci = [];
  for (const blocco of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = blocco[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = blocco[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    assert.ok(loc, "voce di sitemap senza <loc>");
    voci.push({ loc, lastmod });
  }
  assert.equal((xml.match(/<url>/g) ?? []).length, voci.length, "blocchi <url> malformati");
  return voci;
}

function normalizzaUrl(url) {
  const u = new URL(url);
  const path = u.pathname.length > 1 ? u.pathname.replace(/\/$/, "") : u.pathname;
  return `${u.origin}${path === "/" ? "/" : path}`;
}

function canonicalDi(html) {
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\brel=["']canonical["']/i.test(tag)) continue;
    return tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
  }
  return undefined;
}

function robotsDi(html) {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\bname=["']robots["']/i.test(tag)) continue;
    return tag.match(/\bcontent=["']([^"']+)["']/i)?.[1] ?? "";
  }
  return "";
}

function mainDi(html) {
  return html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
}

function linkInterniDi(html) {
  const out = new Set();
  const main = mainDi(html);
  for (const m of main.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
    let href = m[1].replace(/&amp;/g, "&").trim();
    if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    let url;
    try {
      url = new URL(href, ORIGIN);
    } catch {
      continue;
    }
    if (url.origin !== ORIGIN) continue;
    let path = url.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    if (path === "/__nextjs_original-stack-frame") continue;
    out.add(path);
  }
  return out;
}

function jsonLdDi(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      out.push(JSON.parse(m[1]));
    } catch {
      // un JSON-LD illeggibile non deve passare inosservato: lo segnala il test
      throw new Error(`JSON-LD non valido nella pagina: ${m[1].slice(0, 80)}`);
    }
  }
  return out;
}

function trovaArticoli(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => trovaArticoli(n, out));
  else if (node && typeof node === "object") {
    if (node["@type"] === "Article") out.push(node);
    for (const v of Object.values(node)) trovaArticoli(v, out);
  }
  return out;
}

async function leggiPagina(path) {
  if (pageCache.has(path)) return pageCache.get(path);
  const url = path === "/" ? `${baseUrl}/` : `${baseUrl}${path}`;
  const res = await fetch(url, { redirect: "manual" });
  const html = await res.text();
  const out = { status: res.status, type: res.headers.get("content-type") ?? "", html };
  pageCache.set(path, out);
  return out;
}

before(async () => {
  assert.ok(existsSync(join(ROOT, ".next", "prerender-manifest.json")), "build assente: esegui prima npm run build");
  const prerender = JSON.parse(readFileSync(join(ROOT, ".next", "prerender-manifest.json"), "utf8"));
  manifestRoutes = Object.keys(prerender.routes)
    .filter((r) => !r.startsWith("/_"))
    .filter((r) => !/\.[a-z0-9]+$/i.test(r))
    .sort();

  const port = await portaAperta();
  baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = join(ROOT, "node_modules", "next", "dist", "bin", "next");
  server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  let erroreServer = "";
  server.stderr.on("data", (d) => (erroreServer += d.toString()));
  try {
    await attendiServer(`${baseUrl}/sitemap.xml`);
  } catch (e) {
    throw new Error(`${e.message}\n${erroreServer}`);
  }

  const xmlRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(xmlRes.status, 200);
  assert.match(xmlRes.headers.get("content-type") ?? "", /xml/);
  sitemap = analizzaSitemap(await xmlRes.text());
});

after(() => {
  if (server) server.kill("SIGTERM");
});

test("sitemap valida, senza duplicati, solo URL www sul percorso pulito", () => {
  assert.equal(sitemap.length, 32, `attesi 32 URL di contenuto, trovati ${sitemap.length}`);
  const visti = new Set();
  for (const { loc, lastmod } of sitemap) {
    assert.ok(loc.startsWith(`${ORIGIN}/`), `host non canonico: ${loc}`);
    const path = new URL(loc).pathname;
    assert.ok(!visti.has(loc), `URL duplicato: ${loc}`);
    visti.add(loc);
    assert.ok(path === "/" || !path.endsWith("/"), `barra finale: ${loc}`);
    assert.ok(!/\.[a-z0-9]+$/i.test(path), `asset statico nella sitemap: ${loc}`);
    assert.ok(!REDIRECT_ROUTES.has(path), `redirect nella sitemap: ${loc}`);
    assert.ok(lastmod, `lastmod mancante per ${loc}`);
    const t = Date.parse(lastmod);
    assert.ok(Number.isFinite(t), `lastmod non valido per ${loc}: ${lastmod}`);
    assert.ok(t <= Date.now() + 24 * 3600 * 1000, `lastmod nel futuro per ${loc}: ${lastmod}`);
  }
});

test("sitemap e pagine generate coincidono: nessuna mancante, nessuna extra", async () => {
  const daSitemap = new Map(sitemap.map((v) => [new URL(v.loc).pathname, v]));
  const pagineIndicizzabili = new Set();
  const noindex = [];

  for (const path of manifestRoutes) {
    const r = await leggiPagina(path);
    if (r.status !== 200 || !r.type.includes("text/html")) continue;
    const robots = robotsDi(r.html);
    if (/noindex/i.test(robots)) {
      noindex.push(path);
      continue;
    }
    pagineIndicizzabili.add(path);
  }

  const mancanti = [...pagineIndicizzabili].filter((p) => !daSitemap.has(p));
  const extra = [...daSitemap.keys()].filter((p) => !pagineIndicizzabili.has(p));
  assert.deepEqual(mancanti, [], `pagine di contenuto assenti dalla sitemap: ${mancanti.join(", ")}`);
  assert.deepEqual(extra, [], `URL nella sitemap senza pagina indicizzabile 200: ${extra.join(", ")}`);
  assert.deepEqual(noindex, ["/design-system"], "noindex inatteso fuori dal riferimento interno");
  assert.deepEqual(
    [...pagineIndicizzabili].filter((p) => p.startsWith("/raccontare-per-non-ripetere/")).sort(),
    [
      "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
      "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
      "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
      "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna",
      "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea",
    ],
    "le cinque schede devono essere tutte indicizzabili",
  );
});

test("ogni URL della sitemap risponde 200 con canonical self e index,follow", async () => {
  for (const { loc, lastmod } of sitemap) {
    const path = new URL(loc).pathname;
    const r = await leggiPagina(path);
    assert.equal(r.status, 200, `${loc}: HTTP ${r.status}`);
    assert.match(r.type, /text\/html/, `${loc}: non è HTML`);
    assert.equal(normalizzaUrl(canonicalDi(r.html) ?? ""), normalizzaUrl(loc), `${loc}: canonical diverso`);
    const robots = robotsDi(r.html);
    assert.match(robots, /\bindex\b/i, `${loc}: robots senza index (${robots})`);
    assert.match(robots, /\bfollow\b/i, `${loc}: robots senza follow (${robots})`);
    assert.ok(!/noindex/i.test(robots), `${loc}: noindex inatteso`);

    if (/^\/report\/[^/]+$/.test(path) && path !== "/report") {
      const articoli = jsonLdDi(r.html).flatMap((n) => trovaArticoli(n));
      assert.ok(articoli.length > 0, `${loc}: manca Article JSON-LD`);
      const dataModifica = articoli[0].dateModified;
      assert.ok(dataModifica, `${loc}: Article senza dateModified`);
      assert.equal(
        lastmod.slice(0, 10),
        String(dataModifica).slice(0, 10),
        `${loc}: lastmod ${lastmod} diverso da dateModified ${dataModifica}`,
      );
    }
  }
});

test("robots.txt valido e collega la sitemap www", async () => {
  const r = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(r.status, 200);
  const txt = await r.text();
  assert.match(txt, /User-Agent:\s*\*/i);
  assert.match(txt, /Allow:\s*\//i);
  assert.doesNotMatch(txt, /Disallow:\s*\/\s*$/m);
  assert.ok(txt.includes(`Sitemap: ${SITEMAP_URL}`), "robots.txt senza la sitemap www");
});

test("nessun link interno verso vecchi redirect e ogni pagina ha almeno 2 link interni", async () => {
  const contenuti = new Set(sitemap.map((v) => new URL(v.loc).pathname));
  const inbound = new Map([...contenuti].map((p) => [p, new Set()]));
  const versoRedirect = [];

  for (const path of contenuti) {
    const r = await leggiPagina(path);
    for (const href of linkInterniDi(r.html)) {
      if (REDIRECT_ROUTES.has(href)) versoRedirect.push(`${path} -> ${href}`);
      if (href !== path && contenuti.has(href)) inbound.get(href).add(path);
    }
  }

  assert.deepEqual(versoRedirect, [], `link verso redirect storici: ${versoRedirect.join(", ")}`);
  assert.equal(inbound.get("/")?.size, 2, "la home deve avere almeno 2 sorgenti interne");

  const scarse = [...inbound.entries()]
    .filter(([, fonti]) => fonti.size < 2)
    .map(([p, fonti]) => `${p} (${fonti.size}: ${[...fonti].join(", ") || "nessuna"})`);
  assert.deepEqual(scarse, [], `pagine con meno di 2 link interni da altre pagine: ${scarse.join("; ")}`);
});
