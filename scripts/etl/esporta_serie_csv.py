#!/usr/bin/env python3
"""Esporta le serie annuali in CSV, per chi vuole i numeri in un foglio.

Perche' serve: il sito pubblica un Dataset e ne dichiara la licenza, ma i
dati scaricabili erano solo JSON di dettaglio. Un ricercatore, un giornalista
o un RSPP che vuole rifare due conti apre un CSV, non un JSON annidato.

Regola 1 del progetto rispettata: una riga per anno, nessun aggregato
multi-anno. Le colonne sono anno, valore, unita' di misura, fonte.

I file finiscono in public/data e vengono rigenerati dagli stessi artefatti
che alimentano le pagine: nessun numero scritto qui.
"""
from __future__ import annotations

import csv
import json
from pathlib import Path

RADICE = Path(__file__).resolve().parents[2]
GEN = RADICE / "src" / "data" / "generated"
OUT = RADICE / "public" / "data"

FONTE_NAZ = "INAIL Open Data (denunce e casi mortali), ISTAT/Eurostat (occupati 15-64)"
FONTE_REG = "INAIL Open Data (denunce e casi mortali), Eurostat lfst_r_lfe2emp (occupati)"
FONTE_SET = "INAIL Open Data (denunce e casi mortali), Eurostat NACE A-U (occupati)"

NOMI_REGIONE = {
    "01": "Piemonte", "02": "Valle d'Aosta", "03": "Lombardia", "04": "Trentino-Alto Adige",
    "05": "Veneto", "06": "Friuli-Venezia Giulia", "07": "Liguria", "08": "Emilia-Romagna",
    "09": "Toscana", "10": "Umbria", "11": "Marche", "12": "Lazio", "13": "Abruzzo",
    "14": "Molise", "15": "Campania", "16": "Puglia", "17": "Basilicata", "18": "Calabria",
    "19": "Sicilia", "20": "Sardegna",
}


def numero(valore: float | int) -> str:
    """Numero nel formato italiano.

    Il file e' separato da punto e virgola, quindi la virgola decimale non
    rompe le colonne, ed e' quello che Excel italiano si aspetta: un "22.19"
    scritto cosi' viene letto come testo o come 2219. I conteggi restano
    interi, i tassi con la virgola.
    """
    if isinstance(valore, int) or (isinstance(valore, float) and valore.is_integer()):
        return str(int(valore))
    return f"{valore:.2f}".replace(".", ",")


def scrivi(percorso: Path, intestazione: list[str], righe: list[list[object]]) -> None:
    percorso.parent.mkdir(parents=True, exist_ok=True)
    # newline="" e' obbligatorio: senza, Windows raddoppia le andate a capo.
    # utf-8-sig fa aprire il file a Excel senza errori di codifica sulle
    # lettere accentate, che qui sono ovunque.
    with percorso.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(intestazione)
        w.writerows(righe)
    print(f"[ok] {percorso.relative_to(RADICE)} ({len(righe)} righe)")


def serie_nazionale() -> None:
    d = json.loads((GEN / "inail-serie-decennale.json").read_text(encoding="utf-8"))
    righe: list[list[object]] = []
    for r in d["serie"]:
        anno = r["anno"]
        righe.append([anno, numero(r["totale"]), "denunce", FONTE_NAZ])
        righe.append([anno, numero(r["mortali"]), "casi mortali", FONTE_NAZ])
        if r.get("occupati"):
            righe.append([anno, numero(r["occupati"]), "occupati", "ISTAT/Eurostat, RCFL"])
        if r.get("indice") is not None:
            righe.append([anno, numero(r["indice"]), "infortuni ogni 1.000 occupati", FONTE_NAZ])
    scrivi(
        OUT / "serie-nazionale.csv",
        ["anno", "valore", "unita_misura", "fonte"],
        righe,
    )


def serie_regioni() -> None:
    d = json.loads((GEN / "inail-indice-incidenza.json").read_text(encoding="utf-8"))
    righe: list[list[object]] = []
    for r in sorted(d["perRegione"], key=lambda x: (x["anno"], x["regione"])):
        nome = NOMI_REGIONE.get(r["regione"], r["regione"])
        righe.append([r["anno"], nome, numero(r["casi"]), "denunce", FONTE_REG])
        righe.append([r["anno"], nome, numero(r["mortali"]), "casi mortali", FONTE_REG])
        if r.get("indice") is not None:
            righe.append([r["anno"], nome, numero(r["indice"]), "infortuni ogni 1.000 occupati", FONTE_REG])
    scrivi(
        OUT / "serie-regioni.csv",
        ["anno", "territorio", "valore", "unita_misura", "fonte"],
        righe,
    )


def serie_comparti() -> None:
    d = json.loads((GEN / "inail-multidimensionale.json").read_text(encoding="utf-8"))
    righe: list[list[object]] = []
    note = {"2025": "stima: occupati di settore proiettati dai totali"}
    for anno in d["anniDisponibili"]:
        blocco = d["perAnno"].get(anno)
        if not blocco:
            continue
        for voce in blocco.get("atecoMacro", []):
            if voce.get("key") == "ND":
                continue  # il non attribuito non e' un comparto
            nota = note.get(anno)
            # La nota sulla stima vale solo per l'incidenza: denunce e mortali
            # del 2025 sono osservati, gli occupati di settore no. Attaccarla a
            # tutte le righe renderebbe "stimati" anche i conteggi veri.
            fonte_inc = FONTE_SET + (f" - {nota}" if nota else "")
            righe.append([anno, voce["nome"], numero(voce.get("casi", 0)), "denunce", FONTE_SET])
            righe.append([anno, voce["nome"], numero(voce.get("mortali", 0)), "casi mortali", FONTE_SET])
            if voce.get("indiceIncidenza") is not None:
                righe.append(
                    [
                        anno,
                        voce["nome"],
                        numero(voce["indiceIncidenza"]),
                        "infortuni ogni 1.000 occupati",
                        fonte_inc,
                    ]
                )
    scrivi(
        OUT / "serie-comparti.csv",
        ["anno", "comparto", "valore", "unita_misura", "fonte"],
        righe,
    )


if __name__ == "__main__":
    serie_nazionale()
    serie_regioni()
    serie_comparti()
