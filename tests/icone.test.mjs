/* Guardia sulle icone, dopo il passaggio a Phosphor.
 *
 * Il 16 dicembre il set è cambiato e l'adattatore in src/components/ui/icone.tsx
 * tiene i nomi di prima. Se qualcuno rinomina un'icona lì dentro, o se un file
 * torna a importare la vecchia libreria, questi test lo dicono subito invece di
 * farlo scoprire alla build. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RADICE = "src";
const ADATTATORE = "src/components/ui/icone.tsx";

function fileSorgente(cartella) {
  const trovati = [];
  for (const voce of readdirSync(cartella, { withFileTypes: true })) {
    const percorso = join(cartella, voce.name);
    if (voce.isDirectory()) trovati.push(...fileSorgente(percorso));
    else if (/\.(ts|tsx)$/.test(voce.name)) trovati.push(percorso);
  }
  return trovati;
}

function nomiEsportati() {
  const testo = readFileSync(ADATTATORE, "utf8");
  const nomi = new Set();
  for (const m of testo.matchAll(/export\s+const\s+(Icon[A-Za-z0-9]+)\s*=/g)) nomi.add(m[1]);
  return nomi;
}

function importDallAdattatore() {
  const usi = new Map();
  for (const file of fileSorgente(RADICE)) {
    const testo = readFileSync(file, "utf8");
    for (const m of testo.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@\/components\/ui\/icone"/g)) {
      for (const pezzo of m[1].split(",")) {
        const nome = pezzo.trim().split(/\s+as\s+/)[0].trim();
        if (!nome) continue;
        if (!usi.has(nome)) usi.set(nome, []);
        usi.get(nome).push(file);
      }
    }
  }
  return usi;
}

test("ogni icona importata esiste nell'adattatore", () => {
  const esportati = nomiEsportati();
  const rotti = [];
  for (const [nome, file] of importDallAdattatore()) {
    if (!esportati.has(nome)) rotti.push(`${nome} (${file[0]})`);
  }
  assert.deepEqual(rotti, [], `import di icone inesistenti: ${rotti.join(", ")}`);
});

test("l'adattatore esporta tutte le icone che il sito usa", () => {
  assert.ok(importDallAdattatore().size > 0, "nessun file importa dall'adattatore: il test non sta guardando niente");
});

test("nessun file importa ancora la vecchia libreria di icone", () => {
  const vecchi = fileSorgente(RADICE).filter((f) => readFileSync(f, "utf8").includes("@tabler/icons-react"));
  assert.deepEqual(vecchi, [], `file che usano ancora Tabler: ${vecchi.join(", ")}`);
});
