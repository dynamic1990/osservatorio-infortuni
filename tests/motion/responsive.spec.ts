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
  "/fonti",
  "/report",
  "/raccontare-per-non-ripetere",
  "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
  "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
  "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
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

test("hub: griglia a due colonne su desktop, una su mobile, due gruppi e copertine 3:2", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere");
  await page.waitForLoadState("networkidle");

  for (const larghezza of [1440, 768, 375]) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    await assesta(page, larghezza);

    const esito = await page.evaluate(() => {
      const gruppi = document.querySelector(".schede-gruppi")!;
      const gr = gruppi.getBoundingClientRect();
      const lede = document.querySelector(".page-hero .lede")!;
      const cards = Array.from(document.querySelectorAll(".scheda-card")).map((card) => {
        const cover = card.querySelector(".scheda-card-cover")!;
        const img = card.querySelector(".scheda-card-cover-img") as HTMLImageElement | null;
        const coverLink = card.querySelector(".scheda-card-cover-link") as HTMLAnchorElement | null;
        const titleLink = card.querySelector(".scheda-card-title a") as HTMLAnchorElement | null;
        const ctaLink = card.querySelector(".scheda-card-cta") as HTMLAnchorElement | null;
        const cta = ctaLink!.getBoundingClientRect();
        const azioni = card.querySelector(".scheda-card-actions")!.getBoundingClientRect();
        const titolo = card.querySelector(".scheda-card-title")!.getBoundingClientRect();
        const apertura = card.querySelector(".scheda-card-apertura")!.getBoundingClientRect();
        const cr = card.getBoundingClientRect();
        const cov = cover.getBoundingClientRect();
        const linkInfo = (el: HTMLAnchorElement | null) => el
          ? { href: el.getAttribute("href"), target: el.getAttribute("target"), rel: el.getAttribute("rel") }
          : null;
        return {
          height: cr.height,
          titleHeight: titolo.height,
          aperturaHeight: apertura.height,
          ctaTop: cta.top,
          actionsBottomGap: cr.bottom - azioni.bottom,
          width: cr.width,
          top: cr.top,
          title: card.querySelector(".scheda-card-title")?.textContent?.trim(),
          coverRatio: cov.width / cov.height,
          imgOk: Boolean(img && img.complete && img.naturalWidth > 0),
          naturalWidth: img?.naturalWidth ?? 0,
          alt: img?.alt ?? "",
          ctaHeight: cta.height,
          coverLink: linkInfo(coverLink),
          titleLink: linkInfo(titleLink),
          ctaLink: linkInfo(ctaLink),
        };
      });
      return {
        rischiTag: Array.from(document.querySelectorAll(".scheda-card-rischio")).map((el) => el.textContent?.trim()),
        righe: Array.from(document.querySelectorAll(".scheda-card-riga")).map((el) => el.textContent?.trim()),
        colonne: getComputedStyle(gruppi).gridTemplateColumns.split(" ").filter(Boolean).length,
        gridWidth: gr.width,
        cardCount: cards.length,
        cards,
        gruppi: Array.from(document.querySelectorAll(".schede-gruppo-titolo")).map((el) => el.textContent?.trim()),
        filtro: Boolean(document.querySelector(".schede-filtro-select")),
        filtroValore: (document.querySelector(".schede-filtro-select") as HTMLSelectElement | null)?.value ?? null,
        opzioni: Array.from(document.querySelectorAll(".schede-filtro-select option")).map((el) => ({
          value: el.getAttribute("value"),
          label: el.textContent?.trim(),
        })),
        ledeWrap: getComputedStyle(lede).textWrap,
        ledeWidth: lede.getBoundingClientRect().width,
      };
    });

    expect(esito.colonne, `colonne hub a ${larghezza}px`).toBe(larghezza <= 760 ? 1 : 2);
    expect(esito.cardCount).toBe(5);
    expect(esito.gruppi).toEqual([
      "Rischio caduta dall'alto",
      "Rischio Elettrico",
      "Rischio schiacciamento",
      "Rischio seppellimento",
      "Rischio chimico",
    ]);
    expect(esito.filtro).toBe(true);
    expect(esito.filtroValore).toBe("tutte");
    expect(esito.opzioni).toEqual([
      { value: "tutte", label: "Tutti i rischi (5 schede)" },
      { value: "caduta-dall-alto", label: "Rischio caduta dall'alto (1 scheda)" },
      { value: "rischio-elettrico", label: "Rischio Elettrico (1 scheda)" },
      { value: "schiacciamento", label: "Rischio schiacciamento (1 scheda)" },
      { value: "seppellimento", label: "Rischio seppellimento (1 scheda)" },
      { value: "rischio-chimico", label: "Rischio chimico (1 scheda)" },
    ]);
    expect(esito.ledeWrap).not.toBe("balance");
    if (larghezza === 1440) expect(esito.ledeWidth).toBeCloseTo(912, 0);
    expect(esito.cards.map((c) => c.title)).toEqual([
      "Sale su cisterne al posto del ponteggio: cade da cinque metri",
      "Spela un cavo su una linea creduta staccata: scarica fatale",
      "Pulisce il macchinario in funzione: il carro mobile lo schiaccia",
      "Lavora in una trincea non armata: il terreno lo seppellisce",
      "Scarica fenolo da un'autocisterna: il tubo si stacca e lo investe",
    ]);
    expect(esito.rischiTag).toEqual([
      "Rischio caduta dall'alto",
      "Rischio Elettrico",
      "Rischio schiacciamento",
      "Rischio seppellimento",
      "Rischio chimico",
    ]);
    expect(esito.righe).toEqual([
      "Infortunio mortale, dicembre 2024 · Costruzioni · Rischio caduta dall'alto",
      "Infortunio mortale · Luglio 2024 · Giardino privato · Rischio Elettrico",
      "Infortunio mortale · Maggio 2024 · Lavorazione del legno · Rischio schiacciamento",
      "Infortunio mortale · Febbraio 2024 · Cantiere in area agricola · Rischio seppellimento",
      "Infortunio mortale · Aprile 2024 · Trasporto merci pericolose · Rischio chimico",
    ]);
    expect(esito.cards.map((c) => c.alt)).toEqual([
      "Operaio con casco giallo su due cisterne IBC impilate posa un pannello bianco nel controsoffitto di un deposito.",
      "Operaio di spalle con casco giallo e tuta teal in un giardino privato accanto a una casa, tra siepi e prato.",
      "Operaio di spalle con casco giallo e tuta teal in un'officina che lavora il legno, vicino a un macchinario automatico.",
      "Operaio agricolo di spalle con casco giallo e tuta teal davanti a un fabbricato rurale in costruzione, con tubi impilati e campi coltivati sullo sfondo.",
      "Autista di autocisterna di spalle con casco giallo e tuta teal accanto a un'autocisterna bianca in un piazzale industriale, con serbatoi sullo sfondo.",
    ]);
    for (const card of esito.cards) {
      expect(card.coverLink).not.toBeNull();
      expect(card.titleLink).not.toBeNull();
      expect(card.ctaLink).not.toBeNull();
      expect(card.coverLink?.href).toBe(card.ctaLink?.href);
      expect(card.titleLink?.href).toBe(card.ctaLink?.href);
      for (const link of [card.coverLink, card.titleLink, card.ctaLink]) {
        expect(link?.target).toBe("_blank");
        expect(link?.rel).toContain("noopener");
        expect(link?.rel).toContain("noreferrer");
      }
    }
    for (const card of esito.cards) {
      expect(card.coverRatio).toBeGreaterThan(1.45);
      expect(card.coverRatio).toBeLessThan(1.55);
      expect(card.imgOk).toBe(true);
      expect(card.naturalWidth).toBeGreaterThanOrEqual(300);
      expect(card.ctaHeight).toBeGreaterThanOrEqual(44);
    }
    const altezze = esito.cards.map((c) => c.height);
    const altezzeTitolo = esito.cards.map((c) => c.titleHeight);
    const altezzeApertura = esito.cards.map((c) => c.aperturaHeight);
    expect(Math.max(...altezze) - Math.min(...altezze), `altezze card a ${larghezza}px`).toBeLessThanOrEqual(1);
    expect(Math.max(...altezzeTitolo) - Math.min(...altezzeTitolo), `altezze titolo a ${larghezza}px`).toBeLessThanOrEqual(1);
    expect(Math.max(...altezzeApertura) - Math.min(...altezzeApertura), `altezze apertura a ${larghezza}px`).toBeLessThanOrEqual(1);
    const marginiFooter = esito.cards.map((c) => c.actionsBottomGap);
    expect(Math.max(...marginiFooter) - Math.min(...marginiFooter), `footer allineato in basso a ${larghezza}px`).toBeLessThanOrEqual(1.5);
    if (larghezza > 760) {
      expect(Math.abs(esito.cards[0].width - esito.cards[1].width)).toBeLessThan(1);
      expect(Math.abs(esito.cards[0].top - esito.cards[1].top)).toBeLessThan(2);
      expect(Math.abs(esito.cards[0].ctaTop - esito.cards[1].ctaTop), `bottoni allineati a ${larghezza}px`).toBeLessThanOrEqual(1.5);
      expect(esito.cards[0].width).toBeLessThan(esito.gridWidth * 0.55);
      expect(Math.abs(esito.cards[2].width - esito.cards[0].width)).toBeLessThan(1);
      expect(esito.cards[2].top).toBeGreaterThan(esito.cards[0].top);
    } else {
      for (const card of esito.cards) {
        expect(card.width).toBeCloseTo(esito.gridWidth, 0);
      }
      expect(esito.cards[1].top).toBeGreaterThan(esito.cards[0].top);
      expect(esito.cards[2].top).toBeGreaterThan(esito.cards[1].top);
    }
  }
});

const SCHEDE_DETTAGLIO = [
  {
    slug: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
    file: "/raccontare-per-non-ripetere/schema-dinamica-19121.jpg",
    alt: "Schema numerato in quattro passaggi. 1) Il lavoratore sale su due cisterne impilate per raggiungere il soffitto, a circa 5 metri. 2) Sta posando un pannello di copertura del soffitto in un locale deposito. 3) Perde l'equilibrio e cade a terra. 4) Mancava un ponteggio o un trabattello idoneo per lavorare in quota in condizioni di sicurezza; il ponteggio è disegnato tratteggiato in rosso.",
    didascalia:
      "La dinamica in quattro passaggi: due cisterne come appoggio a circa cinque metri, il pannello posato, la caduta, il ponteggio che mancava.",
  },
  {
    slug: "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
    file: "/raccontare-per-non-ripetere/schema-dinamica-18583.jpg",
    alt: "Schema in quattro passaggi: scavi danneggiano due linee, una a 220 Vac e una a bassissima tensione; l'operaio collega a 26 V le elettrovalvole e ritiene staccati i cavi restanti; spelando un cavo riceve la scarica; un sezionatore tratteggiato in rosso indica le misure mancanti: sezionamento incompleto, verifica mancata, differenziale assente.",
    didascalia:
      "La dinamica in quattro passaggi: due linee danneggiate, i cavi creduti fuori tensione, la scarica mentre spela, la messa in sicurezza che mancava.",
  },
  {
    slug: "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
    file: "/raccontare-per-non-ripetere/schema-dinamica-19449.jpg",
    alt: "Schema in quattro passaggi: a fine turno l'addetto si appresta a pulire con la pistola ad aria compressa un macchinario automatico; mentre la macchina lavora in modalità automatica entra nella zona segregata da un varco ricavato nella recinzione; il carro mobile su binari lo schiaccia contro la colonna portante; un tratteggio rosso indica segregazione inadeguata e installazione/vigilanza, i due fattori determinanti di pari peso.",
    didascalia:
      "Quattro passaggi: la pulizia di fine turno con pistola ad aria compressa, l'ingresso dal varco mentre la macchina lavora in modalità automatica, il carro mobile su binari che lo schiaccia contro la colonna portante, i due fattori determinanti: segregazione inadeguata e installazione/vigilanza.",
  },
  {
    slug: "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea",
    file: "/raccontare-per-non-ripetere/schema-dinamica-20350.jpg",
    alt: "Schema in quattro passaggi: l'operaio sul fondo di uno scavo a trincea profondo 3,30 metri imbraca un tubo; vicino al ciglio è accatastato il materiale di scavo e la conduttura dell'acqua esplode; le pareti non armate crollano e l'operaio resta seppellito; un tratteggio rosso lungo le pareti indica l'assenza di armature, con i tre fattori determinanti INAIL: trincea non armata, materiale vicino al ciglio, esplosione della conduttura.",
    didascalia:
      "Quattro passaggi: l'operaio in trincea a 3,30 metri che imbraca un tubo, il materiale sul ciglio e l'esplosione della conduttura, il crollo delle pareti non armate, i tre fattori determinanti.",
  },
  {
    slug: "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna",
    file: "/raccontare-per-non-ripetere/schema-dinamica-20614.jpg",
    alt: "Schema in quattro passaggi: l'autocisterna arriva con circa 25 tonnellate di fenolo liquido e il conducente fa il campionamento con i DPI; durante lo scarico il tubo tocca il telaio e viene aggiunta una prolunga in ottone; la pompa parte, il fenolo gocciola dal raccordo e il conducente, senza maschera né tuta, colpisce il raccordo con un martello; il tubo si stacca e il fenolo lo investe. Un tratteggio rosso evidenzia il raccordo, la pompa e i DPI rimossi; quattro fattori determinanti e un modulatore peggiorativo.",
    didascalia:
      "Quattro passaggi: il campionamento con i DPI, il tubo troppo corto e la prolunga, il gocciolamento con l'intervento a martello senza DPI, il distacco del tubo e le ustioni chimiche.",
  },
];

test("dettaglio: schema al posto di Il punto di lavoro, dopo La sequenza, in una pagina A4", async ({ page }) => {
  test.setTimeout(60000);
  for (const scheda of SCHEDE_DETTAGLIO) {
    for (const larghezza of [1440, 375]) {
      await page.setViewportSize({ width: larghezza, height: 900 });
      await page.goto(scheda.slug, { waitUntil: "domcontentloaded" });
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

      expect(esito.ordine, `ordine schema ${scheda.slug} a ${larghezza}px`).toBe(true);
      expect(esito.imgOk, `schema caricato ${scheda.slug} a ${larghezza}px`).toBe(true);
      expect(esito.naturalWidth).toBe(1200);
      expect(esito.ratio).toBeGreaterThan(1.45);
      expect(esito.ratio).toBeLessThan(1.55);
      expect(esito.alt).toBe(scheda.alt);
      expect(esito.didascalia).toBe(scheda.didascalia);
      expect(esito.figuraCount).toBe(1);
      expect(esito.vizCount).toBe(0);
      expect(esito.imgRight).toBeLessThanOrEqual(esito.viewport + 1);
      expect(esito.zoomHref).toBe(scheda.file);
      expect(esito.zoomTarget).toBe("_blank");
      expect(esito.overflow).toBe(0);
      if (larghezza === 1440) {
        expect(esito.middleWidth).toBeGreaterThan(600);
        expect(esito.figureWidth).toBeLessThan(esito.middleWidth * 0.55);
        expect(esito.paginaAltezza, `una pagina A4 per ${scheda.slug}`).toBeLessThanOrEqual(1124);
        expect(esito.paginaAltezza).toBeGreaterThan(1118);
      } else {
        expect(Math.abs(esito.figureWidth - esito.middleWidth)).toBeLessThan(2);
        expect(esito.zoomHeight).toBeGreaterThanOrEqual(44);
      }
    }
  }
});

test("dettaglio 02: testi, fattori, controlli e nota di metodo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => {
    const img = document.querySelector(".scheda-schema-img") as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  await assesta(page, 1440);

  const esito = await page.evaluate(() => {
    const testo = (sel: string) => document.querySelector(sel)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return {
      h1: testo(".scheda-foglio h1"),
      worker: Array.from(document.querySelectorAll(".scheda-foglio .worker span")).map((el) => el.textContent?.trim()),
      storyParagraphs: document.querySelectorAll(".scheda-foglio .story p").length,
      figuraCount: document.querySelectorAll(".scheda-foglio .scheda-schema").length,
      vizCount: document.querySelectorAll(".scheda-foglio .viz").length,
      fattoriBadge: Array.from(document.querySelectorAll(".factor .badge")).map((el) => el.textContent?.trim()),
      fattoreModulatore: Boolean(document.querySelector(".factor .badge.modulatore")),
      fattoriCount: document.querySelectorAll(".factor").length,
      controlliTitolo: testo(".checks .checks-head .label"),
      controlliCount: document.querySelectorAll(".check").length,
      primoControllo: testo(".check p"),
      domanda: testo(".question p"),
      metodo: testo(".footer .method"),
      badgePrototipo: Boolean(document.querySelector(".scheda-stato-badge")),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(esito.h1).toBe("Spela un cavo su una linea creduta staccata: scarica fatale");
  expect(esito.worker).toEqual([
    "Un lavoratore",
    "Artigiano installatore di impianti elettrici",
    "Dipendente a tempo indeterminato",
    "Da 1 a 3 anni di anzianità",
  ]);
  expect(esito.storyParagraphs).toBe(2);
  expect(esito.figuraCount).toBe(1);
  expect(esito.vizCount).toBe(0);
  expect(esito.fattoriCount).toBe(3);
  expect(esito.fattoriBadge).toEqual([
    "Determinante",
    "Determinante",
    "Modulatore migliorativo, non causa",
  ]);
  expect(esito.fattoreModulatore).toBe(true);
  expect(esito.controlliTitolo).toBe("Cinque controlli prima di lavorare");
  expect(esito.controlliCount).toBe(5);
  expect(esito.primoControllo).toBe(
    "Tutte le sorgenti sono sezionate, o solo quella che qualcuno mi ha detto?",
  );
  expect(esito.domanda).toBe(
    "Perché è sembrato normale toccare un cavo sulla parola di un collega?",
  );
  expect(esito.metodo).toContain("scheda 18583, luglio 2024");
  expect(esito.metodo).toContain(
    "Fattori e modulatore sono riportati con la qualificazione data da INAIL.",
  );
  expect(esito.badgePrototipo).toBe(false);
  expect(esito.overflow).toBe(0);
});

test("dettaglio 03: testi, fattori, controlli e nota di metodo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => {
    const img = document.querySelector(".scheda-schema-img") as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  await assesta(page, 1440);

  const esito = await page.evaluate(() => {
    const testo = (sel: string) => document.querySelector(sel)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return {
      h1: testo(".scheda-foglio h1"),
      worker: Array.from(document.querySelectorAll(".scheda-foglio .worker span")).map((el) => el.textContent?.trim()),
      storyParagraphs: document.querySelectorAll(".scheda-foglio .story p").length,
      figuraCount: document.querySelectorAll(".scheda-foglio .scheda-schema").length,
      vizCount: document.querySelectorAll(".scheda-foglio .viz").length,
      fattoriIntro: testo(".factors-intro"),
      fattoriTitoli: Array.from(document.querySelectorAll(".factor h3")).map((el) => el.textContent?.replace(/\s+/g, " ").trim()),
      fattoriBadge: Array.from(document.querySelectorAll(".factor .badge")).map((el) => el.textContent?.trim()),
      fattoriCount: document.querySelectorAll(".factor").length,
      controlliTitolo: testo(".checks .checks-head .label"),
      controlliCount: document.querySelectorAll(".check").length,
      primoControllo: testo(".check p"),
      domanda: testo(".question p"),
      metodo: testo(".footer .method"),
      pdfHref: document.querySelector(".scheda-azioni a[download]")?.getAttribute("href"),
      badgePrototipo: Boolean(document.querySelector(".scheda-stato-badge")),
      doppioPuntoLavoro: /Il punto di lavoro/i.test(document.body.textContent ?? ""),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(esito.h1).toBe("Pulisce il macchinario in funzione: il carro mobile lo schiaccia");
  expect(esito.worker).toEqual([
    "Un lavoratore",
    "Addetto alla pulizia di un macchinario automatico",
    "Dipendente a tempo determinato",
    "Oltre 3 anni di anzianità",
  ]);
  expect(esito.storyParagraphs).toBe(3);
  expect(esito.figuraCount).toBe(1);
  expect(esito.vizCount).toBe(0);
  expect(esito.fattoriCount).toBe(2);
  expect(esito.fattoriBadge).toEqual(["Determinante"]);
  expect(esito.fattoriIntro).toBe(
    "INAIL indica due fattori determinanti, senza modulatori. Vanno letti insieme: la macchina e l'organizzazione pesano allo stesso modo.",
  );
  expect(esito.fattoriTitoli[1]).toBe(
    "Installazione dell'impianto e vigilanza: un unico fattore determinante",
  );
  expect(esito.controlliTitolo).toBe("Cinque controlli prima di lavorare");
  expect(esito.controlliCount).toBe(5);
  expect(esito.primoControllo).toBe(
    "La macchina è ferma e in sicurezza prima di iniziare la pulizia?",
  );
  expect(esito.domanda).toBe(
    "Se la macchina era protetta da griglie e interblocchi, perché entrare dal varco mentre lavorava sembrava normale?",
  );
  expect(esito.metodo).toContain("scheda 19449, maggio 2024");
  expect(esito.metodo).toContain(
    "Il catalogo classifica la mansione come «Altre mansioni»",
  );
  expect(esito.pdfHref).toBe(
    "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile.pdf",
  );
  expect(esito.badgePrototipo).toBe(false);
  expect(esito.doppioPuntoLavoro).toBe(false);
  expect(esito.overflow).toBe(0);
});

test("dettaglio 04: testi, fattori, controlli e nota di metodo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => {
    const img = document.querySelector(".scheda-schema-img") as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });

  const esito = await page.evaluate(() => {
    const testo = (sel: string) => document.querySelector(sel)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return {
      h1: testo(".scheda-foglio h1"),
      worker: Array.from(document.querySelectorAll(".scheda-foglio .worker span")).map((el) => el.textContent?.trim()),
      storyParagraphs: document.querySelectorAll(".scheda-foglio .story p").length,
      fattoriIntro: testo(".factors-intro"),
      fattoriTitoli: Array.from(document.querySelectorAll(".factor h3")).map((el) => el.textContent?.replace(/\s+/g, " ").trim()),
      fattoriBadge: Array.from(document.querySelectorAll(".factor .badge")).map((el) => el.textContent?.trim()),
      fattoriCount: document.querySelectorAll(".factor").length,
      controlliTitolo: testo(".checks .checks-head .label"),
      controlliCount: document.querySelectorAll(".check").length,
      primoControllo: testo(".check p"),
      domanda: testo(".question p"),
      metodo: testo(".footer .method"),
      pdfHref: document.querySelector(".scheda-azioni a[download]")?.getAttribute("href"),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(esito.h1).toBe("Lavora in una trincea non armata: il terreno lo seppellisce");
  expect(esito.worker).toEqual([
    "Un lavoratore",
    "Operaio agricolo specializzato",
    "Dipendente a tempo determinato",
    "Da 6 a 12 mesi di anzianità",
  ]);
  expect(esito.storyParagraphs).toBe(3);
  expect(esito.fattoriCount).toBe(3);
  expect(esito.fattoriBadge).toEqual(["Determinante", "Determinante", "Determinante"]);
  expect(esito.fattoriTitoli[0]).toContain("Trincea a sezione aperta senza armature");
  expect(esito.fattoriIntro).toBe(
    "INAIL indica tre fattori determinanti, senza modulatori. Sono tutti fattori ambientali e vanno letti insieme: trincea, ciglio e conduttura concorrono allo stesso evento.",
  );
  expect(esito.controlliTitolo).toBe("Cinque controlli prima di scendere");
  expect(esito.controlliCount).toBe(5);
  expect(esito.primoControllo).toBe("Le pareti della trincea sono armate per tutta la profondità?");
  expect(esito.domanda).toBe("Perché a 3,30 metri di profondità si è scesi in una trincea senza armature?");
  expect(esito.metodo).toContain("scheda 20350, febbraio 2024");
  expect(esito.metodo).toContain("tre fattori determinanti, nessun modulatore");
  expect(esito.pdfHref).toBe("/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea.pdf");
  expect(esito.overflow).toBe(0);
});

test("dettaglio 05: testi, fattori, controlli e nota di metodo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere/scarica-fenolo-autocisterna", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => {
    const img = document.querySelector(".scheda-schema-img") as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });

  const esito = await page.evaluate(() => {
    const testo = (sel: string) => document.querySelector(sel)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return {
      h1: testo(".scheda-foglio h1"),
      worker: Array.from(document.querySelectorAll(".scheda-foglio .worker span")).map((el) => el.textContent?.trim()),
      storyParagraphs: document.querySelectorAll(".scheda-foglio .story p").length,
      fattoriIntro: testo(".factors-intro"),
      fattoriTitoli: Array.from(document.querySelectorAll(".factor h3")).map((el) => el.textContent?.replace(/\s+/g, " ").trim()),
      fattoriBadge: Array.from(document.querySelectorAll(".factor .badge")).map((el) => el.textContent?.trim()),
      fattoriCount: document.querySelectorAll(".factor").length,
      fattoreModulatore: Boolean(document.querySelector(".factor .badge.modulatore")),
      controlliTitolo: testo(".checks .checks-head .label"),
      controlliCount: document.querySelectorAll(".check").length,
      primoControllo: testo(".check p"),
      domanda: testo(".question p"),
      metodo: testo(".footer .method"),
      pdfHref: document.querySelector(".scheda-azioni a[download]")?.getAttribute("href"),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(esito.h1).toBe("Scarica fenolo da un'autocisterna: il tubo si stacca e lo investe");
  expect(esito.worker).toEqual([
    "Un lavoratore",
    "Conducente di autocisterna",
    "Dipendente a tempo indeterminato",
    "Da 1 a 3 anni di anzianità",
  ]);
  expect(esito.storyParagraphs).toBe(3);
  expect(esito.fattoriCount).toBe(5);
  expect(esito.fattoriBadge).toEqual([
    "Determinante",
    "Determinante",
    "Determinante",
    "Determinante",
    "Modulatore peggiorativo",
  ]);
  expect(esito.fattoreModulatore).toBe(true);
  expect(esito.fattoriTitoli[0]).toContain("Tubazione di scarico troppo corta");
  expect(esito.fattoriTitoli[4]).toBe("DPI rimossi prima di intervenire Modulatore peggiorativo");
  expect(esito.controlliTitolo).toBe("Cinque controlli prima di scaricare");
  expect(esito.controlliCount).toBe(5);
  expect(esito.primoControllo).toBe(
    "Il tubo raggiunge il raccordo senza forzature e senza toccare il telaio?",
  );
  expect(esito.domanda).toBe(
    "Perché un gocciolamento si è provato a risolverlo con un martello, senza maschera né tuta?",
  );
  expect(esito.metodo).toContain("scheda 20614, aprile 2024");
  expect(esito.metodo).toContain("quattro fattori determinanti e un modulatore peggiorativo");
  expect(esito.metodo).toContain("Il catalogo non valorizza la mansione");
  expect(esito.pdfHref).toBe("/raccontare-per-non-ripetere/scarica-fenolo-autocisterna.pdf");
  expect(esito.overflow).toBe(0);
});

test("hub: filtro a discesa con conteggi, accessibile e aggiorna l'URL senza ricaricare", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere");
  await page.waitForLoadState("networkidle");

  const filtro = page.locator("#schede-rischio-select");
  await expect(filtro).toBeVisible();
  await expect(filtro).toHaveValue("tutte");
  await expect(page.locator(".schede-filtro-etichetta")).toHaveText("Filtra per rischio");
  await expect(filtro.locator("option")).toHaveText([
    "Tutti i rischi (5 schede)",
    "Rischio caduta dall'alto (1 scheda)",
    "Rischio Elettrico (1 scheda)",
    "Rischio schiacciamento (1 scheda)",
    "Rischio seppellimento (1 scheda)",
    "Rischio chimico (1 scheda)",
  ]);
  await expect(page.locator(".schede-filtro-btn")).toHaveCount(0);
  await expect(page.locator(".scheda-card")).toHaveCount(5);
  await expect(page.locator(".schede-gruppo-titolo")).toHaveText([
    "Rischio caduta dall'alto",
    "Rischio Elettrico",
    "Rischio schiacciamento",
    "Rischio seppellimento",
    "Rischio chimico",
  ]);

  await page.evaluate(() => {
    (window as unknown as { __senzaRicarica?: boolean }).__senzaRicarica = true;
  });
  await filtro.selectOption("caduta-dall-alto");
  await expect(filtro).toHaveValue("caduta-dall-alto");
  expect(new URL(page.url()).searchParams.get("rischio")).toBe("caduta-dall-alto");
  expect(
    await page.evaluate(() => (window as unknown as { __senzaRicarica?: boolean }).__senzaRicarica),
  ).toBe(true);
  await expect(page.locator(".scheda-card")).toHaveCount(1);
  await expect(page.locator(".schede-gruppo-titolo")).toHaveText(["Rischio caduta dall'alto"]);
  await expect(page.locator(".scheda-card-title")).toHaveText(
    "Sale su cisterne al posto del ponteggio: cade da cinque metri",
  );

  await filtro.selectOption("rischio-elettrico");
  await expect(filtro).toHaveValue("rischio-elettrico");
  expect(new URL(page.url()).searchParams.get("rischio")).toBe("rischio-elettrico");
  await expect(page.locator(".scheda-card")).toHaveCount(1);
  await expect(page.locator(".schede-gruppo-titolo")).toHaveText(["Rischio Elettrico"]);
  await expect(page.locator(".scheda-card-title")).toHaveText(
    "Spela un cavo su una linea creduta staccata: scarica fatale",
  );

  await filtro.selectOption("schiacciamento");
  await expect(filtro).toHaveValue("schiacciamento");
  expect(new URL(page.url()).searchParams.get("rischio")).toBe("schiacciamento");
  await expect(page.locator(".scheda-card")).toHaveCount(1);
  await expect(page.locator(".schede-gruppo-titolo")).toHaveText(["Rischio schiacciamento"]);
  await expect(page.locator(".scheda-card-title")).toHaveText(
    "Pulisce il macchinario in funzione: il carro mobile lo schiaccia",
  );

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(filtro).toHaveValue("schiacciamento");
  await expect(page.locator(".scheda-card")).toHaveCount(1);

  await filtro.selectOption("tutte");
  await expect(filtro).toHaveValue("tutte");
  expect(new URL(page.url()).searchParams.get("rischio")).toBeNull();
  await expect(page.locator(".scheda-card")).toHaveCount(5);
  await expect(page.locator(".schede-gruppo-titolo")).toHaveText([
    "Rischio caduta dall'alto",
    "Rischio Elettrico",
    "Rischio schiacciamento",
    "Rischio seppellimento",
    "Rischio chimico",
  ]);

  await page.goto("/raccontare-per-non-ripetere?rischio=spazi-confinati", {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator(".scheda-card")).toHaveCount(5);
  await expect(filtro).toHaveValue("tutte");
  await expect(filtro.locator("option")).toHaveCount(6);
});

test("hub: l'immagine della card apre la scheda in una nuova finestra", async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/raccontare-per-non-ripetere");
  const cover = page.locator(".scheda-card-cover-link").first();
  await expect(cover).toHaveAttribute("target", "_blank");
  await expect(cover).toHaveAttribute("rel", /noopener/);
  await expect(cover).toHaveAttribute("rel", /noreferrer/);
  const [nuovaPagina] = await Promise.all([
    context.waitForEvent("page"),
    cover.click(),
  ]);
  await nuovaPagina.waitForLoadState("domcontentloaded");
  await expect(nuovaPagina).toHaveURL(/\/raccontare-per-non-ripetere\/pannelli-al-soffitto-cisterne$/);
  await nuovaPagina.close();
});

test("fonti: cadenze, date e voci INAIL allineate ai dati pubblicati", async ({ page }) => {
  const fonti = async () => {
    await page.goto("/fonti", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelectorAll("section.doc-section dl").length > 0);
    return page.evaluate(() => {
      const sezioni = Array.from(document.querySelectorAll("section.doc-section"))
        .map((section) => {
          const area = section.querySelector("h2")?.textContent?.trim() ?? "";
          const campi: Record<string, string> = {};
          for (const voce of Array.from(section.querySelectorAll("dl > div"))) {
            const dt = voce.querySelector("dt")?.textContent?.trim() ?? "";
            const dd = voce.querySelector("dd")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
            if (dt) campi[dt] = dd;
          }
          return { area, campi };
        })
        .filter((s) => Object.keys(s.campi).length > 0);
      return {
        sezioni,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
  };

  for (const larghezza of [1440, 375]) {
    await page.setViewportSize({ width: larghezza, height: 900 });
    const esito = await fonti();
    expect(esito.overflow).toBe(0);
    expect(esito.sezioni.length).toBe(11);

    const perArea = (testo: string) =>
      esito.sezioni.find((s) => s.area === testo);

    const malattieMensili = perArea("Denunce di malattia professionale per regione");
    expect(malattieMensili?.campi.Cadenza).toBe("Mensile");
    expect(malattieMensili?.campi["Periodo pubblicato"]).toBe("Gennaio–ottobre 2025 e 2026");
    expect(malattieMensili?.campi.Freschezza).toContain("vintage 31/10/2026");

    const malattieDecessi = perArea("Decessi per malattia professionale");
    expect(malattieDecessi?.campi.Cadenza).toBe("Semestrale");
    expect(malattieDecessi?.campi["Periodo pubblicato"]).toBe("Decessi 2021–2025, rilevazione 30/04/2026");
    expect(malattieDecessi?.campi.Freschezza).toContain("rilevazione 30/04/2026");

    const malattieEsiti = perArea("Esiti delle malattie professionali");
    expect(malattieEsiti?.campi.Cadenza).toBe("Semestrale");
    expect(malattieEsiti?.campi.Copertura).toContain("rilevazione 30/04/2026");
    expect(malattieEsiti?.campi["Periodo pubblicato"]).toBe("Esiti 2021–2025, rilevazione 30/04/2026");

    const infortuniMensili = perArea("Denunce mensili per regione");
    expect(infortuniMensili?.campi.Cadenza).toBe("Mensile");
    expect(infortuniMensili?.campi["Periodo pubblicato"]).toBe("Gennaio–ottobre 2025 e 2026, tutte le 20 regioni");
    expect(infortuniMensili?.campi.Freschezza).toContain("vintage 31/10/2026");

    const infortuniSemestrali = perArea("Denunce semestrali, esiti e giornate");
    expect(infortuniSemestrali?.campi.Cadenza).toBe("Semestrale");
    expect(infortuniSemestrali?.campi["Periodo pubblicato"]).toBe("2021–2025, tutte le regioni (20/20)");
    expect(infortuniSemestrali?.campi.Copertura).toContain("rilevazione 30/04/2026");
    expect(infortuniSemestrali?.campi.Freschezza).toContain("rilevazione 30/04/2026");

    const inforMo = perArea("Casi mortali analizzati (Infor.MO)");
    expect(inforMo?.campi["Periodo pubblicato"]).toBe("Archivio Informo 2010–2024, casi con scheda di analisi");
  }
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
