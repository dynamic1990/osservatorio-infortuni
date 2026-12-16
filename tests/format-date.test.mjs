// Test delle date della cronaca.
//
// Il difetto: l'HTML della Cronaca è statico (ISR, 24 ore) e conteneva un
// "oggi" calcolato alla build. Il giorno dopo il server diceva "oggi 15" e il
// client ricalcolava "ieri 15": errore di idratazione React #418 e data falsa
// per chi non esegue JavaScript. Qui si verifica che:
//  - prima del mount l'etichetta sia assoluta (identica su server e client);
//  - dopo il mount compaiano "oggi" e "ieri" solo quando è vero;
//  - la data non cambi con il fuso orario del processo.

import { test } from "node:test";
import assert from "node:assert/strict";
import { formatData, etichettaGiorno, giorniDiCalendario } from "../src/lib/format-date.ts";

test("prima del mount l'etichetta è assoluta, mai relativa", () => {
  // 15 dicembre, "oggi" è il 16: senza mount non deve uscire né oggi né ieri.
  const etichetta = etichettaGiorno("2026-12-15T10:00:00+01:00", "2026-12-16T09:00:00+01:00", false);
  assert.equal(etichetta, "dic 2026");
  assert.ok(!etichetta.includes("oggi"));
  assert.ok(!etichetta.includes("ieri"));
});

test("dopo il mount: oggi, ieri, poi il mese", () => {
  const oggi = "2026-12-16T09:00:00+01:00";
  assert.equal(etichettaGiorno("2026-12-16T00:30:00+01:00", oggi, true), "oggi");
  assert.equal(etichettaGiorno("2026-12-15T23:30:00+01:00", oggi, true), "ieri");
  assert.equal(etichettaGiorno("2026-12-14T10:00:00+01:00", oggi, true), "dic 2026");
});

test("la data segue il fuso italiano, non quello del processo", () => {
  // 00:30 del 15 dicembre in Italia è ancora il 14 in UTC: sul server (UTC)
  // questa data diventava il giorno prima, e il browser la mostrava diversa.
  assert.equal(formatData("2026-12-15T00:30:00+01:00"), "15 dic 2026");
});

test("i giorni si contano di calendario, non di 24 ore", () => {
  // 23:30 del 15 e 00:30 del 16 distano un'ora ma sono due giorni.
  assert.equal(giorniDiCalendario("2026-12-15T23:30:00+01:00", "2026-12-16T00:30:00+01:00"), 1);
  // 01:00 e 23:00 dello stesso giorno sono zero giorni.
  assert.equal(giorniDiCalendario("2026-12-16T01:00:00+01:00", "2026-12-16T23:00:00+01:00"), 0);
});

test("una data non valida non produce 'oggi' per caso", () => {
  assert.equal(giorniDiCalendario("non-una-data", "2026-12-16T09:00:00+01:00"), 0);
  assert.equal(formatData("non-una-data"), "non-una-data");
});
