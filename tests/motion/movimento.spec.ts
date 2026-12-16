import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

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

test("KPI: il numero servito dal server resta quello che si legge", async ({ page, request }) => {
  const errori: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errori.push(msg.text());
  });
  page.on("pageerror", (err) => errori.push(err.message));

  // Il requisito vero non è "il numero cambia": è che il valore servito dal
  // server non diventi un altro dopo l'idratazione, e che React non butti via
  // l'albero (errore #418).
  //
  // Qui si guarda il testo della pagina, non il primo nodo: NumberFlow
  // sostituisce il proprio span quando parte, quindi inseguire "il primo
  // render" è una corsa contro un nodo che viene rimpiazzato.
  const html = await (await request.get("/temi/andamento")).text();
  const trovato = html.match(/class="metric"[^>]*>\s*(?:<span[^>]*>)?([\d.,]+)/);
  expect(trovato, "numero del primo KPI non trovato nell'HTML del server").not.toBeNull();
  const dalServer = trovato![1];

  // Con movimento ridotto il componente renderizza testo semplice anche dopo
  // il mount: il confronto server/client diventa deterministico invece di
  // rincorrere la ruota di cifre di NumberFlow, che nel DOM contiene tutte le
  // cifre da 0 a 9 e nasconde quella vera.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/temi/andamento");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("body")).toContainText(dalServer);

  expect(errori.join(" ")).not.toMatch(/418|hydrat|Minified React error/i);
});

test("micro-serie dei mortali: i 12 punti corrispondono al dato", async ({ page }) => {
  // La formula sta nel componente: se qualcuno cambia un punto, un margine o
  // l'ordine dei valori, questo test deve accorgersene. Ricalcolo i punti dal
  // JSON con le stesse costanti e li confronto con il polyline disegnato.
  const serie = JSON.parse(
    readFileSync("src/data/generated/inail-serie-decennale.json", "utf8"),
  ).serie.filter((r: { mortali: number | null }) => typeof r.mortali === "number");
  const valori = serie.map((r: { mortali: number }) => r.mortali);
  const min = Math.min(...valori);
  const max = Math.max(...valori);
  const [LARGHEZZA, ALTEZZA, MARGINE] = [108, 30, 2];

  const x = (i: number) => MARGINE + (i * (LARGHEZZA - MARGINE * 2)) / (valori.length - 1);
  const y = (v: number) => ALTEZZA - MARGINE - ((v - min) / (max - min)) * (ALTEZZA - MARGINE * 2);
  const attesi = valori.map((v: number, i: number) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);

  await page.goto("/temi/andamento");
  const disegnati = await page.locator('svg:has(polyline) polyline').first().getAttribute("points");

  expect(valori).toHaveLength(12);
  expect(disegnati?.trim().split(/\s+/)).toEqual(attesi);
});
