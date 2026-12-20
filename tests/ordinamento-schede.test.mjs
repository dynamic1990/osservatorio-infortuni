import { test } from "node:test";
import assert from "node:assert/strict";
import {
  conteggiDisponibili,
  ordinaGruppiPerDownload,
  ordinaSchedePerDownload,
} from "../src/lib/ordinamento-schede.ts";

const GRUPPI = [
  { rischio: "a", schede: [{ slug: "uno" }, { slug: "due" }] },
  { rischio: "b", schede: [{ slug: "tre" }] },
  { rischio: "c", schede: [{ slug: "quattro" }] },
];

test("conteggiDisponibili è falso senza conteggi validi", () => {
  assert.equal(conteggiDisponibili(undefined), false);
  assert.equal(conteggiDisponibili({}), false);
  assert.equal(conteggiDisponibili({ uno: Number.NaN, due: -1 }), false);
  assert.equal(conteggiDisponibili({ uno: 0 }), true);
});

test("ordina le schede per download con ordine stabile a parità di conteggio", () => {
  const schede = [{ slug: "uno" }, { slug: "due" }, { slug: "tre" }, { slug: "quattro" }];
  const downloads = { uno: 5, due: 20, tre: 5, quattro: 1 };

  assert.deepEqual(
    ordinaSchedePerDownload(schede, downloads, "discendente").map((s) => s.slug),
    ["due", "uno", "tre", "quattro"],
  );
  assert.deepEqual(
    ordinaSchedePerDownload(schede, downloads, "ascendente").map((s) => s.slug),
    ["quattro", "uno", "tre", "due"],
  );
  assert.deepEqual(
    ordinaSchedePerDownload(schede, downloads, "predefinito").map((s) => s.slug),
    ["uno", "due", "tre", "quattro"],
  );
});

test("ordine predefinito invariato e fallback senza conteggi", () => {
  assert.deepEqual(
    ordinaGruppiPerDownload(GRUPPI, { uno: 99, tre: 1 }, "predefinito").map((g) => g.rischio),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    ordinaGruppiPerDownload(GRUPPI, undefined, "discendente").map((g) => g.rischio),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    ordinaGruppiPerDownload(GRUPPI, undefined, "discendente")[0].schede.map((s) => s.slug),
    ["uno", "due"],
  );
});

test("ordina gruppi e schede per download, mantenendo i pareggi nell'ordine attuale", () => {
  const downloads = { uno: 5, due: 20, tre: 5, quattro: 1 };

  const discendente = ordinaGruppiPerDownload(GRUPPI, downloads, "discendente");
  assert.deepEqual(discendente.map((g) => g.rischio), ["a", "b", "c"]);
  assert.deepEqual(discendente[0].schede.map((s) => s.slug), ["due", "uno"]);

  const ascendente = ordinaGruppiPerDownload(GRUPPI, downloads, "ascendente");
  assert.deepEqual(ascendente.map((g) => g.rischio), ["c", "a", "b"]);
  assert.deepEqual(ascendente[1].schede.map((s) => s.slug), ["uno", "due"]);
});
