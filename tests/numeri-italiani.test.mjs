// Test di regressione sulla formattazione numerica italiana.
//
// Bug trovato il 14 dicembre 2026: nelle pagine report i conteggi erano
// scritti come `104.020`. In JavaScript il punto e' il separatore decimale,
// quindi quel letterale vale 104,02 e la tabella pubblicava "104,02" al posto
// di "104.020". Lo stesso su 15.400, 80.280, 1.000.
//
// Regola: nel codice i conteggi si scrivono senza separatori (104020) e la
// formattazione italiana si applica in uscita con toLocaleString("it-IT") o
// con le funzioni di src/lib/format.ts. In pagina: virgola per i decimali,
// punto per le migliaia.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC = fileURLToPath(new URL("../src", import.meta.url));

function fileSorgente(dir) {
  const out = [];
  for (const voce of readdirSync(dir)) {
    const p = join(dir, voce);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...fileSorgente(p));
    else if (/\.(ts|tsx)$/.test(voce)) out.push(p);
  }
  return out;
}

test("nessun letterale numerico usa il punto come separatore delle migliaia", () => {
  const colpevoli = [];
  for (const file of fileSorgente(SRC)) {
    const codice = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(
      file,
      codice,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const visita = (nodo) => {
      if (ts.isNumericLiteral(nodo)) {
        const grezzo = nodo.getText(sf);
        // Parte intera >= 1 e tre cifre dopo il punto: e' un conteggio
        // scritto all'italiana dentro il codice. 0.002 e simili sono
        // decimali veri e restano validi.
        if (/^[1-9]\d{0,2}\.\d{3}$/.test(grezzo)) {
          const { line } = sf.getLineAndCharacterOfPosition(nodo.getStart(sf));
          colpevoli.push(`${relative(SRC, file)}:${line + 1} -> ${grezzo}`);
        }
      }
      ts.forEachChild(nodo, visita);
    };
    visita(sf);
  }
  assert.deepEqual(
    colpevoli,
    [],
    `Conteggi scritti con il punto: in JavaScript sono decimali.\nScrivili senza separatori (es. 104020) e formatta in uscita.\n${colpevoli.join("\n")}`,
  );
});

test("le funzioni di formato producono virgola decimale e punto delle migliaia", async () => {
  const { exactNumber, decimale, tasso } = await import("../src/lib/format.ts");
  assert.equal(exactNumber(104020), "104.020");
  assert.equal(exactNumber(1000), "1.000");
  assert.equal(decimale(104.02, 2), "104,02");
  assert.equal(tasso(21.48), "21,48");
  assert.equal(exactNumber("51198"), "51.198");
});

test("le stringhe non contengono un separatore di troppo", () => {
  // Il 14 dicembre 2026 una riscrittura automatica dei letterali ha
  // trasformato "1,11 mld" in "1,11, mld": il numero era giusto, la frase no.
  // Il test sui letterali non lo vede, perche' era dentro una stringa.
  const colpevoli = [];
  for (const file of fileSorgente(SRC)) {
    const codice = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(
      file,
      codice,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const visita = (nodo) => {
      const testo =
        ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo) ? nodo.text : null;
      if (testo && /[1-9][0-9]*,[0-9]{1,2},\s/.test(testo)) {
        const { line } = sf.getLineAndCharacterOfPosition(nodo.getStart(sf));
        colpevoli.push(`${relative(SRC, file)}:${line + 1} -> ${testo}`);
      }
      ts.forEachChild(nodo, visita);
    };
    visita(sf);
  }
  assert.deepEqual(colpevoli, [], `Separatore doppio in una stringa:\n${colpevoli.join("\n")}`);
});
