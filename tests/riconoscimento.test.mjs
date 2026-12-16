import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leggi = (p) => JSON.parse(readFileSync(new URL(`../src/data/generated/${p}`, import.meta.url), "utf8"));

const approfondimenti = leggi("inail-infortuni-approfondimenti.json");
const multidimensionale = leggi("inail-multidimensionale.json");
const serieDecennale = leggi("inail-serie-decennale.json");

const ufficiale = new Map(serieDecennale.serie.map((r) => [r.anno, r.totale]));

test("esiti: P+N+F+I e' il totale ufficiale, e la franchigia sta dentro", () => {
  for (const r of approfondimenti.dimensioni.esito) {
    const somma = r.P + r.N + r.F + r.I;
    assert.equal(somma, ufficiale.get(r.anno), `${r.anno}: ${somma} contro ${ufficiale.get(r.anno)}`);
    assert.ok(r.F > 0, `${r.anno}: franchigia assente, il perimetro e' cambiato`);
  }
});

test("esiti per modalita': lavoro + itinere ricompongono il totale nazionale", () => {
  for (const riga of approfondimenti.dimensioni.esito) {
    const m = multidimensionale.perAnno[String(riga.anno)];
    for (const chiave of ["P", "N", "F", "I"]) {
      const somma = (m.esitoLavoro[chiave] ?? 0) + (m.esitoItinere[chiave] ?? 0);
      assert.equal(somma, riga[chiave], `${riga.anno} ${chiave}: ${somma} contro ${riga[chiave]}`);
    }
  }
});

test("esiti per regione: le 20 regioni ricompongono il totale nazionale", () => {
  for (const anno of multidimensionale.anniDisponibili) {
    const regioni = multidimensionale.perAnno[String(anno)].regioni;
    assert.equal(regioni.length, 20, `${anno}: ${regioni.length} regioni`);
    if (!ufficiale.has(anno)) continue;
    const somma = regioni.reduce(
      (acc, r) => acc + (r.esito?.P ?? 0) + (r.esito?.N ?? 0) + (r.esito?.F ?? 0) + (r.esito?.I ?? 0),
      0,
    );
    assert.equal(somma, ufficiale.get(anno), `${anno}: ${somma} contro ${ufficiale.get(anno)}`);
  }
});

test("rigetto: una sola definizione, sui casi definiti", () => {
  const r = approfondimenti.dimensioni.esito.at(-1);
  const definiti = r.P + r.N + r.F;
  const suDefiniti = Math.round((r.N / definiti) * 1000) / 10;
  const suTotale = Math.round((r.N / (r.P + r.N + r.F + r.I)) * 1000) / 10;
  assert.equal(suDefiniti, 14.5, `rigetto sui definiti inatteso: ${suDefiniti}`);
  assert.notEqual(suDefiniti, suTotale, "con le pratiche aperte i due tassi devono divergere");
});
