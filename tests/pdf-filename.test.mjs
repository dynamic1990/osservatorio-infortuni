import { test } from "node:test";
import assert from "node:assert/strict";
import { intestazioneContentDisposition } from "../src/lib/pdf-filename.ts";

const NOMI = [
  "01 Osservatorio Infortuni - Caduta in quota utilizzando cisterne.pdf",
  "02 Osservatorio Infortuni - Elettrocuzione su linea creduta staccata in giardino.pdf",
  "03 Osservatorio Infortuni - Schiacciamento da carro mobile pulendo il macchinario.pdf",
];

test("Content-Disposition usa filename leggibile e filename* UTF-8 per i nomi delle schede", () => {
  for (const nome of NOMI) {
    const header = intestazioneContentDisposition(nome);
    assert.equal(header, `attachment; filename="${nome}"; filename*=UTF-8''${encodeURIComponent(nome)}`);
  }
});

test("Content-Disposition gestisce accenti, apostrofi e caratteri vietati su Windows", () => {
  const header = intestazioneContentDisposition("03 Osservatorio Infortuni - Perché l'operaio è caduto: 1/2.pdf");
  assert.equal(
    header,
    "attachment; filename=\"03 Osservatorio Infortuni - Perche l'operaio e caduto_ 1_2.pdf\"; filename*=UTF-8''03%20Osservatorio%20Infortuni%20-%20Perch%C3%A9%20l%27operaio%20%C3%A8%20caduto%3A%201%2F2.pdf",
  );
  const soloSimboli = intestazioneContentDisposition('<>:"/\\|?*.pdf');
  assert.match(soloSimboli, /^attachment; filename="[\x20-\x7E]+"; filename\*=UTF-8''/);
});
