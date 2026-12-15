#!/usr/bin/env python3
"""Controllo delle cifre scritte nelle pagine, non solo nei dataset.

L'audit `audit_dati.py` guarda i dataset generati: 37 OK, 0 FAIL. Ma l'audit
del 14 dicembre 2026 ha trovato tutti gli errori nelle pagine: la tabella
delle patologie aveva sei conteggi che nessun dataset conteneva, e il rapporto
conteggio/quota si contraddiceva a occhio (36.518 su 175.888 = 20,8%, in
pagina 23,6%).

Questo controllo copre la classe di errore che l'audit ha trovato:

1. La tabella delle patologie deve leggere dal dataset, e ogni quota
   dichiarata in pagina deve tornare con il conteggio diviso il totale
   (±0,2 punti). La regola è interna alla tabella, non richiede una
   whitelist: se il conteggio cambia e la quota no, il controllo fallisce.
2. La somma delle tre voci biomeccaniche citata in prosa deve essere quella
   del dataset.

Il difetto dei letterali con il punto delle migliaia (104.020 letto 104,02)
è già coperto su tutti i sorgenti TypeScript da tests/numeri-italiani.test.mjs,
che gira con `npm test`.

Non pretende di verificare ogni cifra libera contro la fonte primaria:
quello resta un lavoro di audit umano. Prende il difetto che si vedeva a
occhio e quello che avrebbe fermato la pubblicazione.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGINE = ROOT / "src" / "app"

errori: list[str] = []
ok = 0


def fail(msg: str) -> None:
    errori.append(msg)


# 1. Rapporto conteggio/quota nelle tabelle delle malattie professionali.
def check_malattie_tabella() -> None:
    global ok
    pagina = PAGINE / "report" / "malattie-professionali-piu-denunciate" / "page.tsx"
    sorgente = pagina.read_text(encoding="utf-8")
    dati = json.loads((ROOT / "src" / "data" / "generated" / "malattie-professionali.json").read_text(encoding="utf-8"))
    totale = dati["nazionale"]["totale"]

    # La pagina ora legge dal dataset: ogni voce mostrata deve corrispondere
    # a una categoria con lo stesso conteggio.
    categorie = {c["nome"]: c for c in dati["categorie"]}
    if "malattie.categorie" not in sorgente:
        fail("malattie: la pagina non legge piu' dal dataset (PATOLOGIE scritte a mano?)")
        return

    for nome, c in categorie.items():
        quota_attesa = round(c["casi"] / totale * 100, 1)
        if abs(quota_attesa - c["quota"]) > 0.2:
            fail(f"malattie: {nome} casi {c['casi']} su {totale} = {quota_attesa}%, il dataset dice {c['quota']}%")
        else:
            ok += 1


# 2. Le quote pubblicate in prosa devono tornare con i conteggi del dataset.
# Le cifre scritte a mano libera sono un perimetro che solo un audit umano
# copre; qui si bloccano le due classi di errore che sono già costate:
# una tabella che si contraddice e un conteggio stampato diviso per mille
# (quest'ultimo è coperto dal test AST su TypeScript, tests/numeri-italiani.test.mjs).
def check_quote_prosa() -> None:
    global ok
    pagina = PAGINE / "report" / "malattie-professionali-piu-denunciate" / "page.tsx"
    sorgente = pagina.read_text(encoding="utf-8")
    dati = json.loads((ROOT / "src" / "data" / "generated" / "malattie-professionali.json").read_text(encoding="utf-8"))
    categorie = {c["key"]: c for c in dati["categorie"]}
    totale = dati["nazionale"]["totale"]

    # Le quote nominate nel testo: "rachide (23,5%)", "spalla (19,8%)"...
    attese = {
        "23,5%": categorie["RACHIDE"]["quota"],
        "19,8%": categorie["SPALLA"]["quota"],
        "9,9%": categorie["CANALICOLARI"]["quota"],
        "16,0%": categorie["ND"]["quota"],
    }
    for testo, quota in attese.items():
        if testo not in sorgente:
            fail(f"malattie: la quota {testo} non compare piu' nel testo (rinominata o cambiata?)")
            continue
        val = float(testo.rstrip("%").replace(",", "."))
        if abs(val - quota) > 0.2:
            fail(f"malattie: la prosa dice {testo}, il dataset {quota}%")
        else:
            ok += 1

    # Somma delle prime tre voci biomeccaniche dichiarata in pagina.
    somma = categorie["RACHIDE"]["casi"] + categorie["SPALLA"]["casi"] + categorie["CANALICOLARI"]["casi"]
    quota_somma = round(somma / totale * 100, 1)
    if f"{str(quota_somma).replace('.', ',')}%" not in sorgente:
        fail(f"malattie: la pagina non dichiara la somma delle prime tre ({quota_somma}%)")
    else:
        ok += 1


def check_risposte_brevi() -> None:
    """I blocchi "In breve" non devono contenere cifre scritte a mano.

    Il rischio non e' il numero sbagliato oggi, e' il numero giusto che
    invecchia in silenzio: "98.312 denunce nel 2025" resta in pagina anche
    quando il dataset dice altro. Il blocco deve leggere dai dataset come i
    grafici che sta introducendo. La regola e' meccanica: dentro il blocco non
    compaiono cifre letterali con separatore delle migliaia o percentuali
    scritte a mano; tutto passa da una variabile o da una funzione di formato.
    """
    global ok
    pagine = [
        "src/app/temi/europa/page.tsx",
        "src/app/temi/gravita/page.tsx",
        "src/app/temi/persone/page.tsx",
        "src/app/malattie-professionali/page.tsx",
        "src/app/vigilanza/page.tsx",
        "src/app/cronaca-infortuni/page.tsx",
        "src/app/analisi-delle-cause/analisi-cause-content.tsx",
    ]
    for rel in pagine:
        f = ROOT / rel
        if not f.exists():
            fail(f"risposta: {rel} non esiste piu'")
            continue
        sorgente = f.read_text(encoding="utf-8")
        m = re.search(r"<RispostaBreve.*?</RispostaBreve>", sorgente, re.S)
        if not m:
            fail(f"risposta: {rel} non ha il blocco <RispostaBreve>")
            continue
        blocco = m.group(0)
        # Un numero con il punto delle migliaia dentro il testo del blocco e'
        # una cifra scritta a mano: le altre arrivano da {variabile}.
        if re.search(r"(?<![\w.])\d{1,3}\.\d{3}(?!\d)", blocco):
            fail(f"risposta: {rel} contiene una cifra in chiaro con separatore migliaia")
            continue
        # Percentuali letterali: "23,5%" va da quota(), non dal testo.
        if re.search(r"(?<![\w{])\d+,\d+\s*%", blocco):
            fail(f"risposta: {rel} contiene una percentuale scritta a mano")
            continue
        ok += 1


def main() -> int:
    check_malattie_tabella()
    check_quote_prosa()
    check_risposte_brevi()
    print(f"OK={ok} FAIL={len(errori)}")
    for e in errori:
        print(f"  [FAIL] {e}")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main())
