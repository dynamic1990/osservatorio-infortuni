import { test, expect } from "@playwright/test";

const UA_BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";

const PDF = [
  {
    url: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne.pdf",
    nome: "01 Osservatorio Infortuni - Caduta in quota utilizzando cisterne.pdf",
  },
  {
    url: "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata.pdf",
    nome: "02 Osservatorio Infortuni - Elettrocuzione su linea creduta staccata in giardino.pdf",
  },
  {
    url: "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile.pdf",
    nome: "03 Osservatorio Infortuni - Schiacciamento da carro mobile pulendo il macchinario.pdf",
  },
  {
    url: "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea.pdf",
    nome: "04 Osservatorio Infortuni - Seppellimento in trincea non armata.pdf",
  },
  {
    url: "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna.pdf",
    nome: "05 Osservatorio Infortuni - Ustioni chimiche scaricando fenolo.pdf",
  },
];

function contentDisposition(nome: string): string {
  return `attachment; filename="${nome}"; filename*=UTF-8''${encodeURIComponent(nome)}`;
}

test("PDF schede: GET serve il file con Cache-Control no-store e URL .pdf invariato", async ({ request }) => {
  for (const { url, nome } of PDF) {
    const risposta = await request.get(url, { headers: { "user-agent": UA_BROWSER } });
    expect(risposta.status(), url).toBe(200);
    expect(risposta.headers()["content-type"]).toContain("application/pdf");
    expect(risposta.headers()["cache-control"]).toBe("no-store");
    expect(risposta.headers()["content-disposition"]).toBe(contentDisposition(nome));
    const corpo = await risposta.body();
    expect(corpo.length).toBeGreaterThan(100_000);
    expect(corpo.subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("PDF schede: HEAD e Range restituiscono il file senza errore", async ({ request }) => {
  const url = PDF[2].url;
  const testa = await request.head(url, { headers: { "user-agent": UA_BROWSER } });
  expect(testa.status()).toBe(200);
  expect(testa.headers()["content-type"]).toContain("application/pdf");
  expect(testa.headers()["content-disposition"]).toBe(contentDisposition(PDF[2].nome));
  expect(testa.headers()["cache-control"]).toBe("no-store");
  expect((await testa.body()).length).toBe(0);

  const completo = await request.get(url, { headers: { "user-agent": UA_BROWSER } });
  const parziale = await request.get(url, {
    headers: { "user-agent": UA_BROWSER, range: "bytes=0-99" },
  });
  expect(parziale.status()).toBe(200);
  expect((await parziale.body()).length).toBe((await completo.body()).length);
});

test("PDF schede: slug fuori allowlist torna 404", async ({ request }) => {
  const risposta = await request.get("/raccontare-per-non-ripetere/non-esiste.pdf", {
    headers: { "user-agent": UA_BROWSER },
  });
  expect(risposta.status()).toBe(404);
});

test("hub senza Upstash: le schede restano senza numero e senza zero inventato", async ({ page }) => {
  await page.goto("/raccontare-per-non-ripetere", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll(".scheda-card").length === 5);
  expect(await page.locator(".scheda-card-download").count()).toBe(0);
  await expect(page.getByText("Download serviti")).toHaveCount(0);
  expect(await page.locator(".schede-ordina").count()).toBe(0);
  await expect(page.locator(".schede-ordina-select")).toHaveCount(0);
});
