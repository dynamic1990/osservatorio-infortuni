import { test, expect } from "@playwright/test";

/* Guardie sulla larghezza. Due difetti veri, due controlli.

   1. Scorrimento orizzontale. Le tabelle dei report hanno intestazioni in
      white-space: nowrap e non possono restringersi: senza un contenitore che
      scorra, la colonna della griglia cresceva sul contenuto e portava la
      pagina a 601px su un telefono da 360. Ora ogni tabella sta in
      .tabella-scroll e scorre dentro il proprio riquadro.

   2. Prosa che si stringe prima del contenitore. Fino al 17 dicembre 2026
      ogni blocco di prosa aveva un tetto suo, in ch o in px: il lede a 1120,
      le descrizioni dei report a 78ch (800px), le note dei grafici a 78ch
      (694), la riga della fascia report in home a 46rem (736). Su una colonna
      di 1312px il testo lasciava 192-784px di bianco a destra mentre i
      paragrafi di corpo riempivano: la pagina sembrava rotta. Ora la prosa
      usa la colonna del suo contenitore.

   Le due guardie girano a otto larghezze, da 1440 a 360, su tutte le pagine
   che hanno testo introduttivo. */

const LARGHEZZE = [1440, 1280, 1024, 768, 414, 390, 375, 360];

const PAGINE = [
  "/",
  "/temi",
  "/temi/andamento",
  "/temi/territori",
  "/temi/comparti",
  "/temi/persone",
  "/temi/gravita",
  "/temi/europa",
  "/cronaca-infortuni",
  "/analisi-delle-cause",
  "/malattie-professionali",
  "/vigilanza",
  "/report",
  "/report/il-riconoscimento",
  "/report/informo-come-classifica-i-fattori",
];

/* Blocchi di prosa che devono occupare la colonna del loro contenitore.
   I titoli non sono in elenco: un titolo corto e' una scelta di gerarchia,
   non un testo che si stringe. */
const PROSA =
  ".lede, .theme-desc, .chart-sub, .cronaca-limite, .cronaca-legenda-intro, " +
  ".nota-grafico-testo, .report-card-desc, .home-report-riga, " +
  ".doc-section-head p, .tema-panel-head p, .prose, .risposta-breve, " +
  ".approfondimento-corpo, .hero-copy p, .answer-box p";

type Misura = {
  percorso: string;
  larghezza: number;
  scrollWidth: number;
  clientWidth: number;
  stretti: { sel: string; w: number; cont: number }[];
};

const misure: Misura[] = [];

/* Dopo un cambio di larghezza i grafici Recharts rimisurano il loro
   contenitore con un frame di ritardo: misurando subito si legge ancora la
   larghezza precedente e la pagina sembra sforare (1336px su 1280, visto in
   CI il 17 dicembre 2026). Si aspetta che scrollWidth resti fermo per due
   controlli consecutivi, al massimo due secondi. */
async function assesta(page: import("@playwright/test").Page, larghezza: number) {
  await page.waitForFunction(
    (w) => Math.abs(document.documentElement.clientWidth - w) <= 20,
    larghezza,
  );
  let precedente = -1;
  for (let i = 0; i < 20; i++) {
    const ora = await page.evaluate(() => document.documentElement.scrollWidth);
    if (ora === precedente) return;
    precedente = ora;
    await page.waitForTimeout(100);
  }
}

for (const percorso of PAGINE) {
  test(`${percorso}: nessuno scorrimento orizzontale e prosa a tutta colonna`, async ({ page }) => {
    await page.setViewportSize({ width: LARGHEZZE[0], height: 900 });
    await page.goto(percorso);
    await page.waitForLoadState("networkidle");

    for (const larghezza of LARGHEZZE) {
      await page.setViewportSize({ width: larghezza, height: 900 });
      await assesta(page, larghezza);

      const esito = await page.evaluate((selettore) => {
        const de = document.documentElement;
        const stretti: { sel: string; w: number; cont: number }[] = [];

        for (const el of Array.from(document.querySelectorAll(selettore))) {
          const testo = (el.textContent ?? "").trim();
          if (testo.length < 90) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          const padre = el.parentElement;
          if (!padre) continue;
          const pr = padre.getBoundingClientRect();
          const pst = getComputedStyle(padre);
          const cont =
            pr.width - parseFloat(pst.paddingLeft) - parseFloat(pst.paddingRight);
          if (cont < 200) continue;
          if (cont - r.width > 2) {
            stretti.push({
              sel: el.tagName.toLowerCase() + (el.className ? "." + String(el.className).trim().split(/\s+/).join(".") : ""),
              w: Math.round(r.width),
              cont: Math.round(cont),
            });
          }
        }

        return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, stretti };
      }, PROSA);

      misure.push({ percorso, larghezza, ...esito });

      expect(
        esito.scrollWidth,
        `${percorso} a ${larghezza}px: la pagina e' larga ${esito.scrollWidth} su ${esito.clientWidth}`,
      ).toBeLessThanOrEqual(esito.clientWidth + 1);

      expect(
        esito.stretti,
        `${percorso} a ${larghezza}px: testo piu' stretto del contenitore`,
      ).toEqual([]);
    }
  });
}

test.afterAll(() => {
  /* Tabella delle misure nel log del job: serve a leggere i numeri veri di
     ogni larghezza senza aprire il browser. */
  const righe = misure.map(
    (m) => `${m.percorso}\t${m.larghezza}\t${m.scrollWidth}/${m.clientWidth}\t${m.stretti.length}`,
  );
  console.log("pagina\tlarghezza\tscroll/client\tblocchi stretti\n" + righe.join("\n"));
});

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
