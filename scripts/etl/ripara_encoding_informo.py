#!/usr/bin/env python3
"""Ripara il testo UTF-8 letto come Latin-1 nei dataset Infor.MO.

Uso: python3 scripts/etl/ripara_encoding_informo.py [--check]

Il difetto
----------
Otto file in ``public/data/`` contenevano 465 stringhe corrotte del tipo
``attivitÃ  industriali`` (invece di "attività industriali") e
``Altro (var. energia) â€¦`` (invece di "…"). È il risultato classico di un
UTF-8 decodificato come Latin-1: i byte di "à" (C3 A0) diventano i due
caratteri "Ã" + spazio unificatore. Il testo era già rotto quando i file sono
stati generati dai dettagli INAIL (``informo-*-dettaglio.json``, non
versionati), quindi qui si ripara l'output e non si rigenera nulla.

Perché non cambia i numeri
--------------------------
La riparazione tocca solo i valori di testo. Chiavi, conteggi, anni e codici
restano gli stessi byte: i gruppi (883) e le multi-testata (56) vengono dal
dataset della cronaca (``news-infortuni.json``), che questo script non apre.

La funzione è idempotente: su un file già pulito non cambia niente.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CARTELLE = (ROOT / "public" / "data", ROOT / "src" / "data" / "generated")
PREFISSI = ("informo-",)

# Marcatori di doppia codifica. "Ã" e "Â" seguiti da un byte di continuazione,
# e la sequenza "â€" che è il prefisso UTF-8 dei caratteri tipografici.
MARCATORI = ("\u00c3", "\u00c2", "\u00e2\u20ac")


def contiene_mojibake(testo: str) -> bool:
    return any(m in testo for m in MARCATORI)


def _accento_da_c3_spazio(testo: str) -> str:
    """Ripara "Ã " quando il byte di continuazione è diventato uno spazio.

    Nel corpus il byte 0xA0 (o 0x80) è stato sostituito da uno spazio: "à" e
    "À" arrivano entrambi come "Ã ". Il caso si decide dal contesto, perché
    "VELOCITÃ SOSTENUTA" è "VELOCITÀ SOSTENUTA" e "attivitÃ industriali" è
    "attività industriali".
    """
    uscita = []
    i = 0
    while i < len(testo):
        if testo[i] == "\u00c3" and i + 1 < len(testo) and testo[i + 1] == " ":
            precedente = next((c for c in reversed(testo[:i]) if c.isalpha()), "")
            uscita.append("\u00c0" if precedente.isupper() else "\u00e0")
            i += 1
            continue
        uscita.append(testo[i])
        i += 1
    return "".join(uscita)


def _decode(byte: bytes, originale: str) -> str:
    try:
        return byte.decode("utf-8")
    except UnicodeDecodeError:
        return originale


def _erre_c3(match: "re.Match[str]") -> str:
    return _decode(bytes([0xC3, ord(match.group(1))]), match.group(0))


def _erre_euro(match: "re.Match[str]") -> str:
    return _decode(bytes([0xE2, 0x80, ord(match.group(1))]), match.group(0))


def ripara_testo(testo: str) -> str:
    """Riporta una stringa doppiamente codificata al testo originale.

    Le sostituzioni sono per sequenza, non per stringa intera: la stessa voce
    può contenere un carattere già corretto ("…" vero) accanto a uno corrotto,
    e convertire l'intera stringa fallirebbe su quello corretto.

    1. "Ã" + byte di continuazione -> lettera accentata ("Ã¨" -> "è");
    2. "â€" + byte di continuazione -> carattere tipografico ("â€¦" -> "…");
    3. "Ã " -> "à"/"À": qui il byte di continuazione è stato trasformato in
       spazio a monte, quindi il carattere si deduce dal contesto.

    Se una sequenza non si decodifica resta com'è: meglio un testo sospetto che
    un testo distrutto.
    """
    if not contiene_mojibake(testo):
        return testo
    risultato = re.sub(r"\u00c3([\u0080-\u00bf])", _erre_c3, testo)
    risultato = re.sub(r"\u00e2\u20ac([\u0080-\u00bf])", _erre_euro, risultato)
    return _accento_da_c3_spazio(risultato)


def ripara_valore(valore):
    if isinstance(valore, str):
        return ripara_testo(valore)
    if isinstance(valore, list):
        return [ripara_valore(v) for v in valore]
    if isinstance(valore, dict):
        return {k: ripara_valore(v) for k, v in valore.items()}
    return valore


def conta_mojibake(valore) -> int:
    if isinstance(valore, str):
        return 1 if contiene_mojibake(valore) else 0
    if isinstance(valore, list):
        return sum(conta_mojibake(v) for v in valore)
    if isinstance(valore, dict):
        return sum(conta_mojibake(v) for v in valore.values())
    return 0


def file_da_controllare() -> list[Path]:
    uscita: list[Path] = []
    for cartella in CARTELLE:
        for percorso in sorted(cartella.glob("*.json")):
            if percorso.name.startswith(PREFISSI):
                uscita.append(percorso)
    return uscita


def _ripara_testo_grezzo(testo_file: str) -> str:
    """Ripara i marcatori direttamente nel testo del file JSON.

    Le sequenze cercate contengono caratteri che nel JSON possono comparire
    solo dentro una stringa, quindi sostituirle sul testo è sicuro quanto
    farlo sui valori; il JSON viene comunque riletto subito dopo per verifica.
    """
    risultato = re.sub(r"\u00c3([\u0080-\u00bf])", _erre_c3, testo_file)
    risultato = re.sub(r"\u00e2\u20ac([\u0080-\u00bf])", _erre_euro, risultato)
    return _accento_da_c3_spazio(risultato)


def main() -> int:
    solo_verifica = "--check" in sys.argv
    totale_prima = 0
    totale_dopo = 0
    modificati = 0
    for percorso in file_da_controllare():
        originale = percorso.read_text(encoding="utf-8")
        dati = json.loads(originale)
        prima = conta_mojibake(dati)
        totale_prima += prima
        if prima == 0:
            continue
        if solo_verifica:
            print(f"{percorso.name}: {prima} stringhe corrotte")
            continue
        # La riparazione si applica al testo del file, non al JSON riserializzato:
        # alcuni file non sono un re-dump byte per byte identico (separatori,
        # numeri, ordine) e riscriverli creerebbe un diff enorme per un accento.
        riparato_testo = _ripara_testo_grezzo(originale)
        riparato = json.loads(riparato_testo)  # se il JSON non è più valido, alza
        dopo = conta_mojibake(riparato)
        totale_dopo += dopo
        percorso.write_text(riparato_testo, encoding="utf-8")
        modificati += 1
        print(f"{percorso.name}: {prima} -> {dopo}")
    if solo_verifica:
        if totale_prima:
            print(f"TOTALE stringhe corrotte: {totale_prima}")
            return 1
        print("Nessuna stringa corrotta.")
        return 0
    print(f"File riscritti: {modificati}. Stringhe corrotte: {totale_prima} -> {totale_dopo}")
    return 0 if totale_dopo == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
