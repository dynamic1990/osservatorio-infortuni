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

test("KPI con filtro: nessun errore di idratazione e il numero resta leggibile", async ({ page }) => {
  const errori: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errori.push(msg.text());
  });
  page.on("pageerror", (err) => errori.push(err.message));

  // Il componente con il filtro modalità sta nella pagina Andamento: la
  // striscia KPI della home è testo del server e non cambia con un filtro.
  await page.goto("/temi/andamento");
  const numero = page.locator(".metric").first();
  await expect(numero).toContainText(/\d/);
  const prima = (await numero.textContent())?.trim();

  // Cambiare il filtro deve cambiare il numero senza rompere l'idratazione.
  await page.getByRole("button", { name: /In itinere/ }).first().click();
  await page.waitForTimeout(600);
  await expect(page.locator(".metric").first()).toContainText(/\d/);
  const dopo = (await page.locator(".metric").first().textContent())?.trim();
  expect(dopo).not.toBe(prima);

  expect(errori.join(" ")).not.toMatch(/418|hydrat|Minified React error/i);
});
