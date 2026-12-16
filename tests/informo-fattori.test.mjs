import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gruppoStandard, menzioneAmbigua, GRUPPI } from "../src/lib/informo-standard.ts";

// I numeri qui sotto vengono dalla stessa funzione che usa la pagina: se la
// regola cambia, questi test cambiano insieme al report, e nessuno puo'
// pubblicare una tabella che non si riproduce.

const leggi = (p) => JSON.parse(readFileSync(new URL(`../src/data/generated/${p}`, import.meta.url), "utf8"));
const mortali = leggi("informo-mortali-analisi.json");
const gravi = leggi("informo-gravi-analisi.json");

function perEtichetta(analisi, dimensione) {
  const m = new Map();
  for (const annata of analisi.fattori[dimensione]) {
    for (const v of annata.voci) m.set(v.nome, (m.get(v.nome) ?? 0) + v.count);
  }
  return m;
}

function perGruppo(analisi) {
  const out = new Map(GRUPPI.map((g) => [g, { etichette: 0, casi: 0 }]));
  for (const [etichetta, n] of perEtichetta(analisi, "perStandard")) {
    const r = out.get(gruppoStandard(etichetta));
    r.etichette += 1;
    r.casi += n;
  }
  return out;
}

test("standard: la regola e' raggiungibile e copre le varianti di scrittura", () => {
  const atteso = [
    ["Legge - 81", "D.Lgs. 81/2008"],
    ["Legge - 81/08", "D.Lgs. 81/2008"],
    ["Legge - 81/2008", "D.Lgs. 81/2008"],
    ["Legge - DLgs 81/08", "D.Lgs. 81/2008"],
    ["Legge - DLGS81/08", "D.Lgs. 81/2008"],
    ["Legge - d.lgs.81/08", "D.Lgs. 81/2008"],
    ["Legge - D.lvo 81/2008", "D.Lgs. 81/2008"],
    ["Legge - DLG 81/08", "D.Lgs. 81/2008"],
    ["Legge - DLGS/81 - 70 - 2", "D.Lgs. 81/2008"],
    ["Legge - 81/o8 - 111", "D.Lgs. 81/2008"],
    ["Legge - 81-2008", "D.Lgs. 81/2008"],
    ["Legge - 81 - 136", "D.Lgs. 81/2008"],
    ["Legge - 2008 - 71 - 3", "D.Lgs. 81/2008"],
    ["Legge - codice strada", "Legge senza numero di articolo"],
    ["Legge", "Legge senza numero di articolo"],
    ["Legge - D.P.R. 177/2011 - 3", "Altro riferimento normativo"],
    ["Legge - 128/59 - 6 - 2", "Altro riferimento normativo"],
    ["Norma di buona tecnica - UNI EN 1501-1", "Norma di buona tecnica"],
    ["Standard autoprodotto", "Standard autoprodotto"],
    ["Non indicato", "Non indicato"],
  ];
  for (const [etichetta, gruppo] of atteso) {
    assert.equal(gruppoStandard(etichetta), gruppo, etichetta);
  }
});

test("standard: sei gruppi, nessuno vuoto", () => {
  assert.equal(GRUPPI.length, 6);
  for (const [nome, r] of perGruppo(mortali)) assert.ok(r.etichette > 0, `${nome} senza etichette`);
});

test("standard: i conteggi pubblicati nel report", () => {
  const m = perGruppo(mortali);
  const g = perGruppo(gravi);
  const atteso = {
    "D.Lgs. 81/2008": [3444, 2695],
    "Standard autoprodotto": [943, 702],
    "Norma di buona tecnica": [176, 201],
    "Legge senza numero di articolo": [181, 232],
    "Altro riferimento normativo": [68, 47],
    "Non indicato": [2548, 1891],
  };
  for (const [nome, [a, b]] of Object.entries(atteso)) {
    assert.equal(m.get(nome).casi, a, `${nome} mortali`);
    assert.equal(g.get(nome).casi, b, `${nome} gravi`);
  }
});

test("standard: il raggruppamento non perde nessun fattore", () => {
  for (const [analisi, nome] of [[mortali, "mortali"], [gravi, "gravi"]]) {
    const somma = [...perGruppo(analisi).values()].reduce((a, r) => a + r.casi, 0);
    assert.equal(somma, analisi.totFattori, `${nome}: ${somma} contro ${analisi.totFattori}`);
  }
});

test("standard: le etichette scritte a mano sono 1490 e 1163", () => {
  assert.equal(perEtichetta(mortali, "perStandard").size, 1490);
  assert.equal(perEtichetta(gravi, "perStandard").size, 1163);
});

test("standard: i casi con '81' non attribuibili sono dichiarati", () => {
  const conta = (analisi) => {
    let etichette = 0;
    let casi = 0;
    for (const [k, n] of perEtichetta(analisi, "perStandard")) {
      if (menzioneAmbigua(k)) {
        etichette += 1;
        casi += n;
      }
    }
    return { etichette, casi };
  };
  assert.deepEqual(conta(mortali), { etichette: 10, casi: 10 });
  assert.deepEqual(conta(gravi), { etichette: 4, casi: 4 });
});

test("dimensioni: ognuna chiude sul totale dei fattori", () => {
  for (const [analisi, nome] of [[mortali, "mortali"], [gravi, "gravi"]]) {
    for (const dim of ["perRuolo", "perModulazione", "perValutazione", "perTipo"]) {
      const somma = [...perEtichetta(analisi, dim).values()].reduce((a, b) => a + b, 0);
      assert.equal(somma, analisi.totFattori, `${nome} ${dim}: ${somma} contro ${analisi.totFattori}`);
    }
  }
});

test("valutazione: la casella 'non valutato' non e' un documento mancante", () => {
  const per = perEtichetta(mortali, "perValutazione");
  assert.ok(per.get("Fattore non valutato") < mortali.casiConFattori);
});
