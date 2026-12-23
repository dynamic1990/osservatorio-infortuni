import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  calcolaEsitoPratiche,
  calcolaQuotaVeicoloItinere,
  calcolaRecordElaborati,
} from "../src/lib/kpi.ts";
import { milioniIt } from "../src/lib/format.ts";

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
  assert.equal(r.respinte, 85904);
  assert.equal(r.definite, 584148);
  assert.equal(Number(r.tasso.toFixed(1)), 14.7);
  // Il numeratore sbagliato (N + F) darebbe 30,9%: qui deve restare N.
  assert.notEqual(Number(r.tasso.toFixed(1)), 32.2);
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

// Contatore "dati trattati" di /progetto.
//
// Fino al 17 dicembre 2026 la pagina dichiarava "~3,5 mln record INAIL
// elaborati" scritto a mano: nessun dataset lo produceva. Ora il valore e' la
// somma dei record contati dai due ETL (serie consolidata 2021-2025 +
// congiuntura mensile 2025-2026) e la formattazione passa da milioniIt().
test("progetto: i record trattati sono la somma dei due meta INAIL", () => {
  const serie = JSON.parse(
    fs.readFileSync(
      new URL("../src/data/generated/inail-infortuni-serie.meta.json", import.meta.url),
      "utf8"
    )
  );
  const mensile = JSON.parse(
    fs.readFileSync(
      new URL("../src/data/generated/inail-infortuni-mensile.meta.json", import.meta.url),
      "utf8"
    )
  );

  const r = calcolaRecordElaborati(serie.coverage.record, mensile.coverage.record);
  assert.equal(r.consolidati, serie.coverage.record);
  assert.equal(r.mensili, mensile.coverage.record);
  assert.equal(r.totale, serie.coverage.record + mensile.coverage.record);
  // Ogni meta dichiara un record per caso: se un giorno non fosse piu' vero,
  // la somma non sarebbe piu' "record letti" e la pagina andrebbe riscritta.
  assert.equal(serie.coverage.record, serie.coverage.casi);
  assert.equal(mensile.coverage.record, mensile.coverage.casi);
  assert.ok(r.totale > 4_000_000, `totale inatteso: ${r.totale}`);
  assert.equal(milioniIt(r.totale), "4,07 mln");
});

test("milioniIt: milioni in stile redazionale, esatto sotto il milione", () => {
  assert.equal(milioniIt(4068788), "4,07 mln");
  assert.equal(milioniIt(3052561), "3,05 mln");
  assert.equal(milioniIt(1016227), "1,02 mln");
  assert.equal(milioniIt(1000000), "1,00 mln");
  assert.equal(milioniIt(999999), "999.999");
  assert.equal(milioniIt(12345), "12.345");
  assert.equal(milioniIt(null), "0");
  assert.equal(milioniIt("4068788"), "4,07 mln");
});
