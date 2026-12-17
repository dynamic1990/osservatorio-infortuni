import { test, expect } from "@playwright/test";

/* Guardia sulla larghezza: le pagine dei report non devono mai scorrere in
   orizzontale. Il difetto che ha fatto nascere questo test: le tabelle dei due
   report nuovi hanno intestazioni in white-space: nowrap, quindi non possono
   restringersi; senza un contenitore che scorra, la colonna della griglia
   cresceva sul contenuto e portava la pagina a 601px su un telefono da 360.
   Le tabelle ora scorrono dentro .tabella-scroll, e la pagina no. */

const PAGINE = [
  "/report/il-riconoscimento",
  "/report/informo-come-classifica-i-fattori",
  "/report",
];

const LARGHEZZE = [375, 390, 414];

for (const percorso of PAGINE) {
  for (const larghezza of LARGHEZZE) {
    test(`${percorso} a ${larghezza}px non scorre in orizzontale`, async ({ page }) => {
      await page.setViewportSize({ width: larghezza, height: 812 });
      await page.goto(percorso);
      await page.waitForLoadState("networkidle");

      const misure = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));

      expect(
        misure.scrollWidth,
        `${percorso} a ${larghezza}px: la pagina e' larga ${misure.scrollWidth} su ${misure.clientWidth}`,
      ).toBeLessThanOrEqual(misure.clientWidth + 1);
    });
  }
}

test("le tabelle scorrono dentro il loro riquadro, non oltre il bordo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/report/il-riconoscimento");
  await page.waitForLoadState("networkidle");

  const riquadri = await page.locator(".tabella-scroll").all();
  expect(riquadri.length).toBeGreaterThan(0);

  const larghezza = await page.evaluate(() => document.documentElement.clientWidth);
  for (const riquadro of riquadri) {
    const box = await riquadro.boundingBox();
    expect(box, "riquadro senza geometria").not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(larghezza + 1);
  }
});
