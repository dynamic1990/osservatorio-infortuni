import { test, expect } from "@playwright/test";

/* Guardie sulla larghezza. Due difetti veri, due controlli.

   1. Scorrimento orizzontale. Le tabelle dei report hanno intestazioni in
      white-space: nowrap e non possono restringersi: senza un contenitore che
      scorra, la colonna della griglia cresceva sul contenuto e portava la
      pagina a 601px su un telefono da 360. Ora ogni tabella sta in
      .tabella-scroll e scorre dentro il proprio riquadro.

   2. Prosa che si stringe prima della misura leggibile. Fino al 17 dicembre
      2026 ogni blocco aveva un tetto suo; poi `text-wrap: balance` sui
      paragrafi accorciava i righi per bilanciarli. Ora la prosa usa la
      colonna del contenitore fino a --prose-measure (57rem, 912px) e va a
      capo solo quando arriva a quella misura.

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
  "/raccontare-per-non-ripetere",
  "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
  "/report/il-riconoscimento",
  "/report/informo-come-classifica-i-fattori",
];

/* Blocchi di prosa: devono occupare la colonna del contenitore fino alla
   misura leggibile --prose-measure. I titoli non sono in elenco: un titolo
   corto e' una scelta di gerarchia, non un testo che si stringe. */
const PROSA =
  ".lede, .theme-desc, .chart-sub, .cronaca-limite, .cronaca-legenda-intro, " +
  ".nota-grafico-testo, .report-card-desc, " +
  ".doc-section-head p, .tema-panel-head p, .prose, .risposta-breve, " +
  ".approfondimento-corpo, .hero-copy p, .answer-box p";

type Misura = {
  percorso: string;
  larghezza: number;
  scrollWidth: number;
  clientWidth: number;
  stretti: { sel: string; w: number; atteso: number; cont: number }[];
  bilanciati: string[];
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
  test(`${percorso}: nessuno scorrimento orizzontale e prosa larga fino alla misura`, async ({ page }) => {
    await page.setViewportSize({ width: LARGHEZZE[0], height: 900 });
    await page.goto(percorso);
    await page.waitForLoadState("networkidle");

    for (const larghezza of LARGHEZZE) {
      await page.setViewportSize({ width: larghezza, height: 900 });
      await assesta(page, larghezza);

      const esito = await page.evaluate((selettore) => {
        const de = document.documentElement;
        const stretti: { sel: string; w: number; atteso: number; cont: number }[] = [];
        const bilanciati: string[] = [];
        const stileRadice = getComputedStyle(de);
        const rem = parseFloat(stileRadice.fontSize) || 16;
        const misuraRem = parseFloat(stileRadice.getPropertyValue("--prose-measure")) || 57;
        const misura = misuraRem * rem;

        for (const el of Array.from(document.querySelectorAll(selettore))) {
          const testo = (el.textContent ?? "").trim();
          if (testo.length < 90) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (getComputedStyle(el).textWrap === "balance") {
            bilanciati.push(el.tagName.toLowerCase() + (el.className ? "." + String(el.className).trim().split(/\s+/).join(".") : ""));
          }
          const padre = el.parentElement;
          if (!padre) continue;
          const pr = padre.getBoundingClientRect();
          const pst = getComputedStyle(padre);
          const cont =
            pr.width - parseFloat(pst.paddingLeft) - parseFloat(pst.paddingRight);
          if (cont < 200) continue;
          const atteso = Math.min(cont, misura);
          if (atteso - r.width > 2) {
            stretti.push({
              sel: el.tagName.toLowerCase() + (el.className ? "." + String(el.className).trim().split(/\s+/).join(".") : ""),
              w: Math.round(r.width),
              atteso: Math.round(atteso),
              cont: Math.round(cont),
            });
          }
        }

        return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, stretti, bilanciati };
      }, PROSA);

      misure.push({ percorso, larghezza, ...esito });

      expect(
        esito.scrollWidth,
        `${percorso} a ${larghezza}px: la pagina e' larga ${esito.scrollWidth} su ${esito.clientWidth}`,
      ).toBeLessThanOrEqual(esito.clientWidth + 1);

      expect(
        esito.stretti,
        `${percorso} a ${larghezza}px: testo piu' stretto della misura leggibile`,
      ).toEqual([]);

      expect(
        esito.bilanciati,
        `${percorso} a ${larghezza}px: paragrafo con text-wrap: balance`,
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

/* Fascia alta della home: il testo non deve mai finire sotto la card del
   numero. Il difetto vero, misurato il 17 dicembre 2026: a 1440 il paragrafo
   del lede entrava 40px dentro la card "3,3 morti sul lavoro al giorno", a
   1280 36px, a 1024 16px piu' 27px dei pulsanti, a 768 62px piu' il titolo e
   la firma. Il testo e' scuro, il fondo della card e' navy: quei pixel erano
   illeggibili. La card era position: absolute e niente riservava la sua
   colonna. Ora la fascia e' una griglia a due colonne e sotto i 900px la
   card va sotto il testo.
   La guardia misura i rettangoli veri del testo (Range, non il box del
   paragrafo: il box puo' essere largo anche quando le parole finiscono
   prima) contro il rettangolo della card. */
test("home: il testo della fascia alta non tocca la card del numero", async ({ page }) => {
  await page.setViewportSize({ width: LARGHEZZE[0], height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  for (const larghezza of LARGHEZZE) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    await assesta(page, larghezza);

    const esito = await page.evaluate(() => {
      const card = document.querySelector(".hero-umber");
      if (!card) return { manca: true as const };
      const cr = card.getBoundingClientRect();
      const pezzi = [
        ["titolo", ".hero-title"],
        ["testo", ".hero-copy p"],
        ["firma", ".hero-byline"],
        ["azioni", ".hero-actions"],
        ["occhiello", ".hero-copy .eyebrow"],
      ];
      const sovrapposti: { nome: string; px: string }[] = [];

      for (const [nome, sel] of pezzi) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects());
        if (rects.length === 0) continue;
        const box = rects.reduce(
          (a, r) => ({
            left: Math.min(a.left, r.left),
            right: Math.max(a.right, r.right),
            top: Math.min(a.top, r.top),
            bottom: Math.max(a.bottom, r.bottom),
          }),
          { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity },
        );
        const w = Math.min(box.right, cr.right) - Math.max(box.left, cr.left);
        const h = Math.min(box.bottom, cr.bottom) - Math.max(box.top, cr.top);
        if (w > 1 && h > 1) sovrapposti.push({ nome, px: `${Math.round(w)}x${Math.round(h)}` });
      }

      return { manca: false as const, sovrapposti };
    });

    expect(esito.manca, "la card .hero-umber non c'e' piu' nella home").toBe(false);
    if (esito.manca) continue;

    expect(
      esito.sovrapposti,
      `home a ${larghezza}px: testo sopra la card del numero`,
    ).toEqual([]);
  }
});

test("home: hero allineata alla shell e card strumenti scure con contrasto AA", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  for (const larghezza of [1440, 768, 375]) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    await assesta(page, larghezza);

    const esito = await page.evaluate(() => {
      const r = (selettore: string) =>
        document.querySelector(selettore)!.getBoundingClientRect();
      const heroCopy = r(".hero-copy");
      const heroVisual = r(".hero-visual");
      const tools = r(".home-tools");
      const tema = document.querySelector(".shortcut");
      const cards = Array.from(document.querySelectorAll(".tool-card"));

      const rgb = (valore: string): [number, number, number] => {
        const m = valore.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
        return [m[0], m[1], m[2]];
      };
      const luminanza = ([r, g, b]: [number, number, number]) => {
        const f = (c: number) => {
          const x = c / 255;
          return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const contrasto = (a: string, b: string) => {
        const l1 = luminanza(rgb(a));
        const l2 = luminanza(rgb(b));
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      return {
        diffSinistra: Math.abs(heroCopy.left - tools.left),
        diffDestra: Math.abs(heroVisual.right - tools.right),
        temaBg: tema ? getComputedStyle(tema).backgroundColor : "",
        card: cards.map((card) => {
          const cs = getComputedStyle(card);
          const titolo = card.querySelector(".tool-card-title")!;
          const desc = card.querySelector(".tool-card-desc")!;
          const icona = card.querySelector(".tool-card-icon")!;
          const ics = getComputedStyle(icona);
          const icsChild = icona.querySelector("svg") ? getComputedStyle(icona.querySelector("svg")!) : ics;
          return {
            bg: cs.backgroundColor,
            bgLuminanza: luminanza(rgb(cs.backgroundColor)),
            titolo: contrasto(getComputedStyle(titolo).color, cs.backgroundColor),
            desc: contrasto(getComputedStyle(desc).color, cs.backgroundColor),
            icona: contrasto(icsChild.color, ics.backgroundColor),
          };
        }),
      };
    });

    expect(esito.diffSinistra, `hero non allineata a sinistra a ${larghezza}px`).toBeLessThanOrEqual(1.5);
    expect(esito.diffDestra, `pannello hero non allineato a destra a ${larghezza}px`).toBeLessThanOrEqual(1.5);
    expect(esito.card.length).toBe(4);
    for (const c of esito.card) {
      expect(c.bg).not.toBe(esito.temaBg);
      expect(c.bgLuminanza).toBeLessThan(0.06);
      expect(c.titolo).toBeGreaterThanOrEqual(4.5);
      expect(c.desc).toBeGreaterThanOrEqual(4.5);
      expect(c.icona).toBeGreaterThanOrEqual(3);
    }
  }
});

test("hub: griglia a due colonne su desktop, una su mobile, copertina 3:2", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere");
  await page.waitForLoadState("networkidle");

  for (const larghezza of [1440, 768, 375]) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    await assesta(page, larghezza);

    const esito = await page.evaluate(() => {
      const griglia = document.querySelector(".schede-lista")!;
      const card = document.querySelector(".scheda-card")!;
      const cover = document.querySelector(".scheda-card-cover")!;
      const img = document.querySelector(".scheda-card-cover-img") as HTMLImageElement | null;
      const cta = document.querySelector(".scheda-card-cta")!.getBoundingClientRect();
      const gr = griglia.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      const coverRect = cover.getBoundingClientRect();
      const lede = document.querySelector(".page-hero .lede")!;
      return {
        colonne: getComputedStyle(griglia).gridTemplateColumns.split(" ").filter(Boolean).length,
        cardWidth: cr.width,
        gridWidth: gr.width,
        cardCount: document.querySelectorAll(".scheda-card").length,
        gruppi: Array.from(document.querySelectorAll(".schede-gruppo-titolo")).map((el) => el.textContent?.trim()),
        filtro: Boolean(document.querySelector(".schede-filtro")),
        chips: Array.from(document.querySelectorAll(".schede-filtro-btn")).map((el) => ({
          label: el.querySelector("span")?.textContent?.trim(),
          count: el.querySelector(".schede-filtro-conteggio")?.textContent?.trim(),
          pressed: el.getAttribute("aria-pressed"),
        })),
        ledeWrap: getComputedStyle(lede).textWrap,
        ledeWidth: lede.getBoundingClientRect().width,
        title: document.querySelector(".scheda-card-title")?.textContent?.trim(),
        coverRatio: coverRect.width / coverRect.height,
        imgOk: Boolean(img && img.complete && img.naturalWidth > 0),
        naturalWidth: img?.naturalWidth ?? 0,
        alt: img?.alt ?? "",
        ctaHeight: cta.height,
      };
    });

    expect(esito.colonne, `colonne hub a ${larghezza}px`).toBe(larghezza <= 760 ? 1 : 2);
    if (larghezza > 760) {
      expect(esito.cardWidth).toBeLessThan(esito.gridWidth * 0.55);
    } else {
      expect(esito.cardWidth).toBeCloseTo(esito.gridWidth, 0);
    }
    expect(esito.cardCount).toBe(1);
    expect(esito.gruppi).toEqual(["Caduta dall'alto"]);
    expect(esito.filtro).toBe(true);
    expect(esito.chips).toEqual([
      { label: "Tutti", count: "1", pressed: "true" },
      { label: "Caduta dall'alto", count: "1", pressed: "false" },
    ]);
    expect(esito.ledeWrap).not.toBe("balance");
    if (larghezza === 1440) expect(esito.ledeWidth).toBeCloseTo(912, 0);
    expect(esito.title).toBe("Sale su cisterne al posto del ponteggio: cade da cinque metri");
    expect(esito.coverRatio).toBeGreaterThan(1.45);
    expect(esito.coverRatio).toBeLessThan(1.55);
    expect(esito.imgOk).toBe(true);
    expect(esito.naturalWidth).toBeGreaterThanOrEqual(300);
    expect(esito.alt).toBe(
      "Operaio con casco giallo su due cisterne IBC impilate posa un pannello bianco nel controsoffitto di un deposito.",
    );
    expect(esito.ctaHeight).toBeGreaterThanOrEqual(44);
  }
});

test("dettaglio: schema al posto di Il punto di lavoro, dopo La sequenza, in una pagina A4", async ({ page }) => {
  const alt =
    "Schema numerato in quattro passaggi. 1) Il lavoratore sale su due cisterne impilate per raggiungere il soffitto, a circa 5 metri. 2) Sta posando un pannello di copertura del soffitto in un locale deposito. 3) Perde l'equilibrio e cade a terra. 4) Mancava un ponteggio o un trabattello idoneo per lavorare in quota in condizioni di sicurezza; il ponteggio è disegnato tratteggiato in rosso.";
  const didascalia =
    "La dinamica in quattro passaggi: due cisterne come appoggio a circa cinque metri, il pannello posato, la caduta, il ponteggio che mancava.";

  for (const larghezza of [1440, 375]) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    await page.goto("/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => {
      const img = document.querySelector(".scheda-schema-img") as HTMLImageElement | null;
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    await assesta(page, larghezza);

    const esito = await page.evaluate(() => {
      const figure = document.querySelector(".scheda-foglio .middle .scheda-schema")!;
      const img = figure.querySelector("img") as HTMLImageElement;
      const didascaliaEl = figure.querySelector("figcaption span")!;
      const zoom = figure.querySelector(".scheda-schema-zoom") as HTMLAnchorElement;
      const story = document.querySelector(".scheda-foglio .story")!;
      const sequence = document.querySelector(".scheda-foglio .sequence")!;
      const factors = document.querySelector(".scheda-foglio .factors")!;
      const middle = document.querySelector(".scheda-foglio .middle")!;
      const middleRect = middle.getBoundingClientRect();
      const fr = figure.getBoundingClientRect();
      const ir = img.getBoundingClientRect();
      const zr = zoom.getBoundingClientRect();
      const pagina = document.querySelector(".scheda-foglio-pagina") as HTMLElement;
      const ordine = [story, sequence, figure, factors].every((el, i, arr) =>
        i === 0 ? true : Boolean(arr[i - 1].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
      );
      return {
        ordine,
        imgOk: img.complete && img.naturalWidth > 0,
        naturalWidth: img.naturalWidth,
        ratio: ir.width / ir.height,
        alt: img.alt,
        didascalia: didascaliaEl.textContent?.trim(),
        figuraCount: document.querySelectorAll(".scheda-foglio .scheda-schema").length,
        vizCount: document.querySelectorAll(".scheda-foglio .viz").length,
        figureWidth: fr.width,
        middleWidth: middleRect.width,
        imgRight: ir.right,
        viewport: document.documentElement.clientWidth,
        zoomHref: zoom.getAttribute("href"),
        zoomTarget: zoom.getAttribute("target"),
        zoomHeight: zr.height,
        paginaAltezza: pagina.getBoundingClientRect().height,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

    expect(esito.ordine, `ordine schema a ${larghezza}px`).toBe(true);
    expect(esito.imgOk, `schema caricato a ${larghezza}px`).toBe(true);
    expect(esito.naturalWidth).toBe(1536);
    expect(esito.ratio).toBeGreaterThan(1.45);
    expect(esito.ratio).toBeLessThan(1.55);
    expect(esito.alt).toBe(alt);
    expect(esito.didascalia).toBe(didascalia);
    expect(esito.figuraCount).toBe(1);
    expect(esito.vizCount).toBe(0);
    expect(esito.imgRight).toBeLessThanOrEqual(esito.viewport + 1);
    expect(esito.zoomHref).toBe("/raccontare-per-non-ripetere/schema-dinamica-19121.webp");
    expect(esito.zoomTarget).toBe("_blank");
    expect(esito.overflow).toBe(0);
    if (larghezza === 1440) {
      expect(esito.middleWidth).toBeGreaterThan(600);
      expect(esito.figureWidth).toBeLessThan(esito.middleWidth * 0.55);
      expect(esito.paginaAltezza).toBeLessThanOrEqual(1124);
      expect(esito.paginaAltezza).toBeGreaterThan(1118);
    } else {
      expect(Math.abs(esito.figureWidth - esito.middleWidth)).toBeLessThan(2);
      expect(esito.zoomHeight).toBeGreaterThanOrEqual(44);
    }
  }
});

test("hub: filtro rischio visibile, accessibile e aggiorna l'URL senza ricaricare", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere");
  await page.waitForLoadState("networkidle");

  const chip = (testo: string) => page.locator(".schede-filtro-btn").filter({ hasText: testo });
  const tutti = chip("Tutti");
  const caduta = chip("Caduta dall'alto");

  await expect(page.locator(".schede-filtro-btn")).toHaveCount(2);
  await expect(tutti).toHaveAttribute("aria-pressed", "true");
  await expect(caduta).toHaveAttribute("aria-pressed", "false");

  await page.evaluate(() => {
    (window as unknown as { __senzaRicarica?: boolean }).__senzaRicarica = true;
  });
  await caduta.click();
  await expect(caduta).toHaveAttribute("aria-pressed", "true");
  await expect(tutti).toHaveAttribute("aria-pressed", "false");
  expect(new URL(page.url()).searchParams.get("rischio")).toBe("caduta-dall-alto");
  expect(
    await page.evaluate(() => (window as unknown as { __senzaRicarica?: boolean }).__senzaRicarica),
  ).toBe(true);
  const segno = await caduta.evaluate((el) => getComputedStyle(el, "::before").content);
  expect(segno).not.toBe("none");
  await expect(page.locator(".scheda-card")).toHaveCount(1);

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(chip("Caduta dall'alto")).toHaveAttribute("aria-pressed", "true");

  await chip("Tutti").click();
  await expect(chip("Tutti")).toHaveAttribute("aria-pressed", "true");
  expect(new URL(page.url()).searchParams.get("rischio")).toBeNull();
  await expect(page.locator(".scheda-card")).toHaveCount(1);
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
