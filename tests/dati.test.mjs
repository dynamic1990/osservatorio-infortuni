// Test di coerenza dei dataset pubblicati.
//
// Prima questo comando eseguiva zero test (`tests/*.test.mjs` non esisteva):
// la CI era verde senza aver verificato nulla. Questi controlli leggono gli
// artifact reali e verificano le invarianti che le pagine danno per scontate.
// Se un ETL cambia perimetro o rompe un totale, il test fallisce.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = (p) => JSON.parse(readFileSync(new URL(`../src/data/generated/${p}`, import.meta.url), "utf8"));

const viste = load("inail-infortuni-viste.json");
const temporale = load("inail-infortuni-temporale.json");
const multidim = load("inail-multidimensionale.json");
const decennale = load("inail-serie-decennale.json");
const malattie = load("malattie-professionali.json");
const esiti = load("malattie-esiti.json");
const informo = load("informo-mortali-analisi.json");
const news = load("news-infortuni.json");
const congiunturale = load("inail-congiunturale-pari-perimetro.json");
const occupati = load("occupati-regione.json");

test("viste: la serie annuale coincide con la somma delle regioni", () => {
  const somma = new Map();
  for (const r of viste.serieAnnualeRegioni) {
    for (const a of r.anni) somma.set(a.anno, (somma.get(a.anno) ?? 0) + a.casi);
  }
  for (const s of viste.serieAnnuale) {
    assert.equal(somma.get(s.anno), s.casi, `anno ${s.anno}`);
  }
});

test("viste: copertura completa di 20 regioni e totale record coerente", () => {
  assert.equal(viste.coverage.regioni, 20);
  assert.equal(viste.serieAnnualeRegioni.length, 20);
  const totale = viste.serieAnnuale.reduce((acc, s) => acc + s.casi, 0);
  assert.equal(totale, viste.coverage.casi);
});

test("temporale: lavoro + itinere = totale, per ogni anno", () => {
  for (const r of temporale.serieAnnuale) {
    assert.equal(r.lavoro + r.itinere, r.totale, `anno ${r.anno} regione ${r.regione}`);
  }
});

test("multidimensionale: ogni ripartizione somma al totale dell'anno", () => {
  for (const anno of multidim.anniDisponibili) {
    const a = multidim.perAnno[anno];
    const somme = {
      regioni: a.regioni.reduce((x, r) => x + r.totale, 0),
      ateco: a.atecoMacro.reduce((x, s) => x + s.casi, 0),
      generi: Object.values(a.generi).reduce((x, v) => x + v, 0),
      fasceEta: Object.values(a.fasceEta).reduce((x, v) => x + v, 0),
      mensile: Object.values(a.mensile).reduce((x, v) => x + v, 0),
    };
    for (const [nome, valore] of Object.entries(somme)) {
      assert.equal(valore, a.totale, `${anno} ${nome}`);
    }
  }
});

test("multidimensionale: gli occupati per regione coincidono con il denominatore", () => {
  for (const anno of multidim.anniDisponibili) {
    for (const r of multidim.perAnno[anno].regioni) {
      const rif = occupati.regioni[r.regione]?.[anno];
      if (rif == null) continue;
      assert.ok(
        Math.abs(r.occupati - rif * 1000) < 1500,
        `${anno} regione ${r.regione}: ${r.occupati} vs ${rif * 1000}`
      );
    }
  }
});

test("decennale: 2014-2025 senza buchi e indice coerente con casi/occupati", () => {
  assert.equal(decennale.serie.length, 12);
  assert.equal(decennale.serie[0].anno, 2014);
  assert.equal(decennale.serie.at(-1).anno, 2025);
  for (const s of decennale.serie) {
    assert.ok(s.totale > 0, `anno ${s.anno}`);
    const atteso = (s.totale / s.occupati) * 1000;
    assert.ok(Math.abs(atteso - s.indice) < 0.02, `indice ${s.anno}`);
  }
});

test("decennale: dal 2021 i casi coincidono con la serie consolidata", () => {
  const daViste = new Map(viste.serieAnnuale.map((s) => [s.anno, s.casi]));
  for (const s of decennale.serie) {
    if (s.anno < 2021) continue;
    assert.equal(s.totale, daViste.get(s.anno), `anno ${s.anno}`);
  }
});

test("congiunturale: i mesi 1-9 sommati danno il totale nazionale", () => {
  const n = congiunturale.nazionale;
  const tot25 = congiunturale.perMese.reduce((x, m) => x + m.tot2025, 0);
  const tot26 = congiunturale.perMese.reduce((x, m) => x + m.tot2026, 0);
  assert.equal(tot25, n.totale.anno2025);
  assert.equal(tot26, n.totale.anno2026);
  for (const m of congiunturale.perMese) {
    assert.equal(m.lav2025 + m.iti2025, m.tot2025, `2025 mese ${m.mese}`);
    assert.equal(m.lav2026 + m.iti2026, m.tot2026, `2026 mese ${m.mese}`);
  }
});

test("congiunturale: copertura completa delle 20 regioni", () => {
  assert.equal(Object.keys(congiunturale.perRegione).length, 20);
});

test("malattie: le quote delle categorie sommano ai casi del periodo", () => {
  const casi = malattie.categorie.reduce((x, c) => x + c.casi, 0);
  assert.equal(casi, malattie.nazionale.totale);
  const sommaQuote = malattie.categorie.reduce((x, c) => x + c.quota, 0);
  assert.ok(Math.abs(sommaQuote - 100) < 0.5, `quote: ${sommaQuote}`);
});

test("malattie: anno2025 + anno2026 delle categorie = casi totali", () => {
  for (const c of malattie.categorie) {
    assert.equal(c.anno2025 + c.anno2026, c.casi, c.key);
  }
});

test("esiti: riconosciute + rigettate + in istruttoria = denunce, per anno", () => {
  // Per gli anni passati il dataset espone solo il conteggio ricostruito dalle
  // tre componenti; il 2025 ha anche il campo `denunce` esplicito, che deve
  // coincidere con la somma e con il valore della Relazione annuale INAIL.
  const attese = { 2021: 55198, 2022: 60623, 2023: 72575, 2024: 88338, 2025: 98312 };
  for (const a of esiti.denuncePerAnno) {
    const somma = a.riconosciute + a.rigettate + a.inIstruttoria;
    assert.equal(somma, attese[Number(a.anno)], `anno ${a.anno}`);
    if (a.denunce !== undefined) assert.equal(a.denunce, somma, `campo denunce ${a.anno}`);
  }
  const a2025 = esiti["2025"];
  assert.equal(a2025.riconosciute + a2025.rigettate + a2025.inIstruttoria, a2025.denunce);
  // Il totale annuale 2025 (98.312) viene dalle definizioni di istruttoria, non
  // dai protocolli mensili del dataset malattie (che coprono gen-set). Sono due
  // fonti diverse dello stesso fenomeno: qui si verifica solo che il 2025 sia
  // coerente internamente, non che coincida con la finestra congiunturale.
});

test("Infor.MO: quota calcolata su perimetro omogeneo, non su perimetri diversi", () => {
  assert.equal(informo.casiPeriodo, informo.serie.filter((s) => s.anno >= 2014).reduce((x, s) => x + s.casiAnalizzati, 0));
  const totNaz = informo.serie.filter((s) => s.anno >= 2014).reduce((x, s) => x + (s.mortaliNazionali ?? 0), 0);
  assert.equal(informo.totaleMortaliNazionali, totNaz);
  assert.ok(Math.abs(informo.quotaPeriodo - (informo.casiPeriodo / informo.totaleMortaliNazionali) * 100) < 0.1);
});

test("cronaca: nessun articolo duplicato per link e nessun evento estero isolato", () => {
  const links = news.notizie.map((n) => n.link);
  assert.equal(new Set(links).size, links.length, "link duplicati");
  const ids = news.notizie.map((n) => n.eventGroupId);
  assert.equal(new Set(ids).size, ids.length, "eventGroupId duplicati");
  // Un evento estero è ammesso solo se il titolo contiene anche un luogo
  // italiano (lavoratore italiano all'estero, contesto italiano).
  for (const n of news.notizie) {
    // Confini di parola obbligatori: senza, "cascina" matcherebbe "Cina".
    const estero = /\b(Turchia|Belgio|Austria|Cina|India|Brasile|Germania)\b/i.test(n.titolo);
    assert.ok(!estero || n.provincia || n.regione, `evento estero senza luogo italiano: ${n.titolo}`);
  }
});

test("cronaca: la copertura dichiarata corrisponde alle date presenti", () => {
  const date = news.notizie.map((n) => Date.parse(n.data)).filter((t) => !Number.isNaN(t));
  const giorni = Math.floor((Math.max(...date) - Math.min(...date)) / 86_400_000) + 1;
  assert.ok(Math.abs(giorni - news.copertura.giorni) <= 1, `${giorni} vs ${news.copertura.giorni}`);
});

// --- Qualità del dato dichiarata in home (sezione "Dove il dato va letto con cautela") ---
// Le tre misure sotto alimentano testi pubblici: se un ETL smette di popolarle,
// la sezione mostrerebbe zeri senza che nessuno se ne accorga.

test("multidimensionale: ogni regione ha l'esito amministrativo completo", () => {
  for (const anno of multidim.anniDisponibili) {
    for (const r of multidim.perAnno[anno].regioni) {
      assert.ok(r.esito && typeof r.esito === "object", `${anno} regione ${r.regione}: esito mancante`);
      const somma = Object.values(r.esito).reduce((x, v) => x + v, 0);
      assert.equal(somma, r.totale, `${anno} regione ${r.regione}: esiti ${somma} vs totale ${r.totale}`);
    }
  }
});

test("multidimensionale: tasso di rigetto = soli esiti negativi (N), franchigia esclusa", () => {
  // Decodifica ufficiale INAIL (DefinizioneAmministrativa.csv):
  //   P = Positivo · F = Franchigia · I = In istruttoria · N = Negativo
  // F non e' "in fase di definizione": e' un infortunio RICONOSCIUTO con menomazione
  // sotto il 6%, senza indennizzo. Sommarlo a N (formula usata fino al 15/11/2026)
  // gonfiava il dato nazionale dal 13,8% al 30,9% e creava un falso divario territoriale.
  for (const anno of multidim.anniDisponibili) {
    const a = multidim.perAnno[anno];
    for (const r of a.regioni) {
      const atteso = r.totale > 0 ? (r.esito.N ?? 0) / r.totale * 100 : 0;
      assert.ok(Math.abs((r.tassoRigetto ?? 0) - atteso) < 0.15, `${anno} regione ${r.regione}: ${r.tassoRigetto} vs ${atteso}`);
      assert.ok(r.tassoRigetto >= 0 && r.tassoRigetto <= 100, `${anno} regione ${r.regione}: fuori scala`);
      // La franchigia deve essere esposta separata e coerente con F.
      const attesaFr = r.totale > 0 ? (r.esito.F ?? 0) / r.totale * 100 : 0;
      assert.ok(Math.abs((r.tassoFranchigia ?? 0) - attesaFr) < 0.15, `${anno} regione ${r.regione}: franchigia ${r.tassoFranchigia} vs ${attesaFr}`);
    }
  }
});

test("multidimensionale: franchigia (F) e' la soglia dei 3 giorni, non la menomazione", () => {
  // Due istituti si chiamano "franchigia" e non vanno confusi:
  //  - F = franchigia LEGALE (assenza <=3 giorni, art. 54 D.Lgs. 81/2008)
  //  - franchigia sulla MENOMAZIONE (<6%): nessun codice, resta dentro P con NE
  // Verificato sui microdati: nessun caso F ha grado di menomazione tra 1 e 5,
  // mentre i gradi 1-5 compaiono solo dentro P. Se F fosse la franchigia sulla
  // menomazione, i casi F avrebbero tutti un grado basso. Non ce l'hanno.
  const a = multidim.perAnno["2025"];
  const e = a.esito;
  // Identita' contabile: P+F+N+I = totale
  assert.equal(e.P + e.F + e.N + e.I, a.totale, "esiti non sommano al totale");
  // La franchigia e' una quota rilevante ma non dominante del totale.
  assert.ok(a.tassoFranchigia > 5 && a.tassoFranchigia < 40, `franchigia nazionale sospetta: ${a.tassoFranchigia}%`);
  // La franchigia non eroga indennizzi: NE >= F + N + I
  assert.ok(a.indennizzo.NE >= e.F + e.N + e.I, "NE inferiore alla somma di F+N+I");
});

test("multidimensionale: rigetto e franchigia non si sovrappongono", () => {
  // Se qualcuno reintroducesse la somma N+F dentro tassoRigetto, questo test
  // lo intercetta: la somma dei due tassi non puo' superare il 100% e il
  // rigetto nazionale deve restare sotto il 20% (valore reale 13,8% nel 2025).
  const a = multidim.perAnno["2025"];
  assert.ok(a.tassoRigetto < 20, `rigetto nazionale 2025 sospetto: ${a.tassoRigetto}%`);
  for (const r of a.regioni) {
    const somma = (r.tassoRigetto ?? 0) + (r.tassoFranchigia ?? 0);
    assert.ok(somma <= 100, `${r.regione}: rigetto+franchigia = ${somma}%`);
  }
});

test("multidimensionale: il perimetro franchigia e' coerente e non nasconde mortali", () => {
  // Il filtro "Perimetro" della UI separa denunce (prognosi >3 gg) e comunicazioni
  // (assenza <=3 gg, codice F). Se questi campi fossero incoerenti il filtro
  // mostrerebbe numeri sbagliati senza errori visibili.
  for (const anno of multidim.anniDisponibili) {
    const a = multidim.perAnno[anno];
    if (!a.franchigia) continue;
    // 1. La franchigia coincide con l'esito F: sono lo stesso insieme.
    assert.equal(a.franchigia.totale, a.esito.F, `${anno}: franchigia != esito F`);
    // 2. Lavoro + itinere = totale franchigia.
    assert.equal(
      a.franchigia.lavoro + a.franchigia.itinere,
      a.franchigia.totale,
      `${anno}: franchigia lavoro+itinere != totale`,
    );
    // 3. Nessun mortale in franchigia: sotto i 3 giorni non si muore.
    //    Coerente con la norma e verificato sui microdati 2020-2025.
    assert.equal(a.franchigia.mortali, 0, `${anno}: mortali in franchigia = ${a.franchigia.mortali}`);
    // 4. Per ogni regione la franchigia non puo' superare il totale.
    for (const r of a.regioni) {
      assert.ok(r.franchigia, `${anno} regione ${r.regione}: franchigia mancante`);
      assert.ok(
        r.franchigia.totale <= r.totale,
        `${anno} regione ${r.regione}: franchigia ${r.franchigia.totale} > totale ${r.totale}`,
      );
      assert.ok(
        r.franchigia.lavoro <= r.lavoro && r.franchigia.itinere <= r.itinere,
        `${anno} regione ${r.regione}: franchigia supera la componente`,
      );
    }
    // 5. La somma regionale ricostruisce il nazionale.
    const somma = a.regioni.reduce((acc, r) => acc + r.franchigia.totale, 0);
    assert.equal(somma, a.franchigia.totale, `${anno}: somma regionale ${somma} != nazionale ${a.franchigia.totale}`);
  }
});

test("multidimensionale: la quota di casi senza settore è calcolata sul totale regionale", () => {
  for (const anno of multidim.anniDisponibili) {
    const a = multidim.perAnno[anno];
    let ndTotale = 0;
    for (const r of a.regioni) {
      ndTotale += r.settoreND ?? 0;
      const atteso = r.totale > 0 ? ((r.settoreND ?? 0) / r.totale) * 100 : 0;
      assert.ok(Math.abs((r.quotaSettoreND ?? 0) - atteso) < 0.15, `${anno} regione ${r.regione}: quota ${r.quotaSettoreND} vs ${atteso}`);
    }
    // La somma regionale deve coincidere con il settore ND dell'aggregato ATECO nazionale
    const ndAteco = a.atecoMacro.find((m) => m.key === "ND")?.casi ?? 0;
    assert.equal(ndTotale, ndAteco, `${anno}: ND regioni ${ndTotale} vs ND ATECO ${ndAteco}`);
  }
});

// --- Giornate perse -------------------------------------------------------
//
// La sezione "Quanto lavoro si perde" poggia su un artefatto con una stima.
// Una stima senza invarianti e' un numero inventato con un formato carino:
// questi controlli verificano che il valore osservato coincida con la fonte
// gia' pubblicata, che il 2025 resti dichiarato come aperto, e che la stima
// non finisca fuori da un ordine di grandezza plausibile.

const giornate = load("giornate-perse.json");

test("giornate perse: l'osservato coincide con il multidimensionale", () => {
  for (const riga of giornate.serie) {
    const anno = multidim.perAnno[riga.anno];
    assert.ok(anno, `anno ${riga.anno} assente dal multidimensionale`);
    assert.equal(riga.giorni, anno.giorni, `anno ${riga.anno}: giornate diverse tra i due artefatti`);
    assert.equal(riga.casiConGiorni, anno.casiConGiorni, `anno ${riga.anno}: casi con giornate diversi`);
    assert.equal(riga.occupati, anno.occupati, `anno ${riga.anno}: occupati diversi`);
  }
});

test("giornate perse: lavoro + itinere ricostruisce il totale", () => {
  for (const riga of giornate.serie) {
    assert.equal(riga.giorniLavoro + riga.giorniItinere, riga.giorni, `anno ${riga.anno}`);
    assert.ok(riga.casiConGiorni <= riga.casi, `anno ${riga.anno}: più casi con giornate che casi`);
  }
});

test("giornate perse: la durata media e' coerente con giornate e casi", () => {
  for (const riga of giornate.serie) {
    const atteso = riga.giorni / riga.casiConGiorni;
    assert.ok(Math.abs(riga.durataMedia - atteso) < 0.02, `anno ${riga.anno}: ${riga.durataMedia} vs ${atteso}`);
  }
});

test("giornate perse: l'ultimo anno resta dichiarato come aperto e stimato", () => {
  const ultimo = giornate.serie[giornate.serie.length - 1];
  assert.ok(ultimo.quotaAperti > 1, "l'ultimo anno non risulta aperto: la sezione perderebbe l'avvertenza");
  assert.ok(ultimo.giorniStimati > ultimo.giorni, "la stima non supera l'osservato");
  // La stima non deve raddoppiare il dato: se lo fa, il metodo e' rotto.
  assert.ok(ultimo.giorniStimati < ultimo.giorni * 1.3, "stima fuori scala");
});

test("giornate perse: il backtest dichiara un errore piccolo e coerente", () => {
  assert.ok(giornate.backtest.length >= 2, "servono almeno due anni di controprova");
  for (const b of giornate.backtest) {
    assert.ok(Math.abs(b.errorePerc) < 5, `${b.anno}: errore ${b.errorePerc}% troppo alto per pubblicare la stima`);
    assert.ok(b.deltaDaCasiAperti > 0, `${b.anno}: la chiusura delle pratiche non aggiunge giornate`);
    // Le due componenti devono ricomporre il delta totale.
    assert.equal(b.deltaDaCasiAperti + b.deltaDaRevisioni, b.deltaTotale, `${b.anno}: componenti non sommano`);
  }
});

test("giornate perse: la stima usa la durata misurata nel backtest", () => {
  const ultimo = giornate.serie[giornate.serie.length - 1];
  const media = giornate.backtest.reduce((a, b) => a + b.giorniPerCasoGiaAperto, 0) / giornate.backtest.length;
  const atteso = Math.round(ultimo.giorni + ultimo.casiAperti * media);
  assert.equal(ultimo.giorniStimati, atteso, `stima ${ultimo.giorniStimati}, attesa ${atteso} con ${media.toFixed(2)} gg/caso`);
  assert.equal(giornate.copertura.metodoAggregato.giorni, atteso, "il metodo aggregato non coincide con la serie");
  assert.ok(ultimo.giorniStimati <= giornate.copertura.intervallo.maxGiorni, "la stima supera il proprio intervallo empirico");
});

test("giornate perse: l'intervallo contiene tutte le stime", () => {
  const { intervallo, stimeEmpiriche, metodoAggregato } = giornate.copertura;
  const stime = [...stimeEmpiriche.map((s) => s.giorni), metodoAggregato.giorni];
  assert.equal(intervallo.minGiorni, Math.min(...stime));
  assert.equal(intervallo.maxGiorni, Math.max(...stime));
  assert.ok(giornate.copertura.osservato.giorni <= intervallo.minGiorni, "l'osservato deve stare sotto l'intervallo");
});
