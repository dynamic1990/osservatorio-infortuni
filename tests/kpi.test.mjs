import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  calcolaEsitoPratiche,
  calcolaQuotaVeicoloItinere,
} from "../src/lib/kpi.ts";

const md = JSON.parse(
  fs.readFileSync(
    new URL("../src/data/generated/inail-multidimensionale.json", import.meta.url),
    "utf8"
  )
);
const anno = md.anniDisponibili.at(-1);
const dati = md.perAnno[anno];

test("persone: respinte, pratiche definite e tasso escono dal dataset", () => {
  const r = calcolaEsitoPratiche(dati.esito);
  assert.equal(r.respinte, 83168);
  assert.equal(r.definite, 572746);
  assert.equal(Number(r.tasso.toFixed(1)), 14.5);
  // Il numeratore sbagliato (N + F) darebbe 30,9%: qui deve restare N.
  assert.notEqual(Number(r.tasso.toFixed(1)), 30.9);
});

test("persone: il denominatore e' P + N + F e non il totale denunce", () => {
  const r = calcolaEsitoPratiche({ P: 10, N: 2, F: 8, I: 5 });
  assert.deepEqual(r, { respinte: 2, definite: 20, tasso: 10 });
});

test("itinere: quota veicoli calcolata e non riscritta a mano", () => {
  assert.equal(
    calcolaQuotaVeicoloItinere(dati.mezzo, dati.mezzoItinere),
    80.9
  );
  assert.equal(
    calcolaQuotaVeicoloItinere({ CON_MEZZO: 100 }, { CON_MEZZO: 68 }),
    68
  );
  assert.notEqual(
    calcolaQuotaVeicoloItinere(dati.mezzo, dati.mezzoItinere),
    98
  );
});
