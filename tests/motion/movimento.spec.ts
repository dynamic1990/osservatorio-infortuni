import { expect, test } from "@playwright/test";

/* Il sito deve animare i pannelli e le liste, e deve smettere di farlo per chi
   ha chiesto meno movimento. Questi test guardano il browser vero, non il CSS
   scritto a mano: contano le animazioni che il browser sta eseguendo. */

test("pannello Altro: entra con animazione, e resta fermo con movimento ridotto", async ({ page }) => {
  await page.goto("/");

  const pannello = page.locator(".menu-pannello");
  await page.getByRole("button", { name: /Altro/i }).click();
  await expect(pannello).toBeVisible();

  const animazione = await pannello.evaluate((el) => {
    const st = getComputedStyle(el);
    return { nome: st.animationName, durata: st.animationDuration };
  });
  expect(animazione.nome).toContain("pannello-entra");
  expect(animazione.durata).not.toBe("0s");
});

test("pannello Altro con prefers-reduced-motion: nessuna animazione", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const pannello = page.locator(".menu-pannello");
  await page.getByRole("button", { name: /Altro/i }).click();
  await expect(pannello).toBeVisible();

  const animazione = await pannello.evaluate((el) => {
    const st = getComputedStyle(el);
    return { nome: st.animationName, durata: st.animationDuration };
  });
  expect(animazione.nome).toBe("none");
});

test("Cronaca: cambiare filtro anima le voci; con movimento ridotto non parte nulla", async ({ page }) => {
  await page.goto("/cronaca-infortuni");
  await expect(page.locator(".cronaca-voce").first()).toBeVisible();

  // Con movimento normale il filtro deve produrre animazioni in corso.
  await page.getByLabel("Filtra per categoria").selectOption("mortale");
  const animazioni = await page.evaluate(() => document.getAnimations().length);
  expect(animazioni).toBeGreaterThan(0);

  // Con movimento ridotto AutoAnimate non deve animare niente.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".cronaca-voce").first()).toBeVisible();
  await page.getByLabel("Filtra per categoria").selectOption("grave");
  const animazioniRidotte = await page.evaluate(() => document.getAnimations().length);
  expect(animazioniRidotte).toBe(0);
});

test("KPI: l'HTML del server e il primo render dicono lo stesso numero", async ({ page, request }) => {
  const errori: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errori.push(msg.text());
  });
  page.on("pageerror", (err) => errori.push(err.message));

  // Il requisito vero non è "il numero cambia": è che il server e il client
  // producano lo stesso testo, altrimenti React butta via l'albero e torna
  // l'errore #418. Confronto l'HTML servito con il DOM dopo l'idratazione.
  const html = await (await request.get("/temi/andamento")).text();
  const trovato = html.match(/class="metric"[^>]*>\s*(?:<span[^>]*>)?([\d.,]+)/);
  expect(trovato, "numero del primo KPI non trovato nell'HTML del server").not.toBeNull();
  const dalServer = trovato![1];

  await page.goto("/temi/andamento");
  const primo = (await page.locator(".metric").first().innerText()).trim();
  expect(primo).toBe(dalServer);

  // Dopo il mount NumberFlow prende il posto del testo semplice: il numero
  // resta leggibile e non compare nessun errore di idratazione.
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".metric").first()).toContainText(/\d/);
  expect(errori.join(" ")).not.toMatch(/418|hydrat|Minified React error/i);
});
