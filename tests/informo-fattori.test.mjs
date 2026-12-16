import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leggi = (p) => JSON.parse(readFileSync(new URL(`../src/data/generated/${p}`, import.meta.url), "utf8"));
const mortali = leggi("informo-mortali-analisi.json");
const gravi = leggi("informo-gravi-analisi.json");

function somma(analisi, dimensione) {
  const m = new Map();
  for (const annata of analisi.fattori[dimensione]) {
    for (const v of annata.voci) m.set(v.nome, (m.get(v.nome) ?? 0) + v.count);
  }
  return m;
}

const LEGGE = /^legge\s*-\s*(.*)$/i;

function gruppoStandard(etichetta) {
  const n = etichetta.trim();
  if (n === "Non indicato") return "Non indicato";
  if (n.startsWith("Standard autoprodotto")) return "Standard autoprodotto";
  if (n.startsWith("Norma di")) return "Norma di buona tecnica";
  if (n === "Legge") return "Legge, articolo non specificato";
  const legge = LEGGE.exec(n);
  if (legge) {
    const resto = legge[1].trim();
    if (/^(81|2008)(\b|\/)/.test(resto) || /^d\.?\s*lgs\.?\s*81/i.test(resto)) return "D.Lgs. 81/2008";
    return "Altra legge o regolamento";
  }
  return "Altra legge o regolamento";
}

test("standard: le etichette grezze sono 1490 nei mortali e 1163 nei gravi", () => {
  assert.equal(somma(mortali, "perStandard").size, 1490);
  assert.equal(somma(gravi, "perStandard").size, 1163);
});

test("standard: il raggruppamento non perde nessun fattore", () => {
  for (const [analisi, nome] of [[mortali, "mortali"], [gravi, "gravi"]]) {
    const per = somma(analisi, "perStandard");
    const perGruppo = new Map();
    for (const [etichetta, n] of per) {
      const g = gruppoStandard(etichetta);
      perGruppo.set(g, (perGruppo.get(g) ?? 0) + n);
    }
    const totale = [...perGruppo.values()].reduce((a, b) => a + b, 0);
    assert.equal(totale, analisi.totFattori, `${nome}: ${totale} contro ${analisi.totFattori}`);
    assert.equal(perGruppo.size, 6, `${nome}: ${perGruppo.size} gruppi invece di 6`);
  }
});

test("standard: le chiavi di lettura non sono vuote", () => {
  const per = somma(mortali, "perStandard");
  const perGruppo = new Map();
  for (const [etichetta, n] of per) {
    const g = gruppoStandard(etichetta);
    perGruppo.set(g, (perGruppo.get(g) ?? 0) + n);
  }
  for (const [g, n] of perGruppo) assert.ok(n > 0, `${g} senza fattori`);
});

test("dimensioni: ogni fattore ha un ruolo e una modulazione", () => {
  for (const [analisi, nome] of [[mortali, "mortali"], [gravi, "gravi"]]) {
    for (const dim of ["perRuolo", "perModulazione", "perValutazione", "perTipo"]) {
      const per = somma(analisi, dim);
      const totale = [...per.values()].reduce((a, b) => a + b, 0);
      assert.equal(totale, analisi.totFattori, `${nome} ${dim}: ${totale} contro ${analisi.totFattori}`);
    }
  }
});

test("valutazione: la casella 'non valutato' non e' un documento mancante", () => {
  const per = somma(mortali, "perValutazione");
  const nonValutato = per.get("Fattore non valutato");
  assert.ok(nonValutato > 0);
  assert.ok(nonValutato < mortali.casiConFattori, "non puo' superare il numero di schede: e' un fattore, non una scheda");
});
