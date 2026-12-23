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


def check_percentuali_derivate() -> None:
    """Le percentuali calcolate da un rapporto devono tornare col dataset.

    Sono le tre che il 15/12 erano scritte a mano e sbagliate: la crescita
    della sanità, la quota di veicoli in itinere e il tasso di rigetto sulle
    pratiche definite. Il controllo legge il dataset, non la pagina, e
    fallisce se il testo non porta il valore atteso (o non usa la variabile).
    """
    global ok
    md = json.loads((ROOT / "src" / "data" / "generated" / "inail-multidimensionale.json").read_text(encoding="utf-8"))
    anni = md["anniDisponibili"]
    anno = anni[-1]

    # Sanità e assistenza sociale: ATECO Q, 2021 -> 2022.
    def casi_settore(anno_dati: str) -> int:
        for r in md["perAnno"][anno_dati]["atecoMacro"]:
            if r["key"] == "Q":
                return r["casi"]
        return 0
    q21, q22 = casi_settore("2021"), casi_settore("2022")
    if q21 and q22:
        atteso = round((q22 / q21 - 1) * 100, 1)
        testo = f"+{str(atteso).replace('.', ',')}%"
        sorgente = (ROOT / "src" / "components" / "charts" / "serie-decennale-widget.tsx").read_text(encoding="utf-8")
        if testo not in sorgente:
            fail(f"sanita: la pagina non dichiara {testo} ({q22}/{q21})")
        else:
            ok += 1

    # Veicoli in itinere: con mezzo che sono in itinere / con mezzo totali.
    # La formula vive in src/lib/kpi.ts e il test Node la confronta col
    # dataset. Qui si controlla che temi.ts la usi davvero, senza correzioni
    # a mano: se qualcuno aggiunge "* 1,21" il controllo fallisce.
    mezzo = md["perAnno"][anno].get("mezzo", {}).get("CON_MEZZO", 0)
    mezzo_itinere = md["perAnno"][anno].get("mezzoItinere", {}).get("CON_MEZZO", 0)
    if mezzo:
        atteso = round(mezzo_itinere / mezzo * 100, 1)
        if atteso != 80.9:
            fail(f"itinere: il dataset non da' piu' 80,9% ({mezzo_itinere}/{mezzo} = {atteso}%)")
        else:
            ok += 1
        pagina = (ROOT / "src" / "app" / "temi" / "andamento" / "page.tsx").read_text(encoding="utf-8")
        temi = (ROOT / "src" / "lib" / "temi.ts").read_text(encoding="utf-8")
        kpi = (ROOT / "src" / "lib" / "kpi.ts").read_text(encoding="utf-8")
        if "quotaVeicoloItinere" not in pagina:
            fail(f"itinere: la pagina non usa il valore calcolato ({atteso}%)")
        elif not re.search(
            r"export const quotaVeicoloItinere = calcolaQuotaVeicoloItinere\(\s*"
            r"corrente\.mezzo,\s*corrente\.mezzoItinere\s*\)\s*;",
            temi,
        ):
            fail("itinere: temi.ts non assegna il risultato della funzione, senza correzioni a mano")
        elif "conMezzoItinere / conMezzo" not in kpi:
            fail("itinere: kpi.ts non calcola piu' conMezzoItinere / conMezzo")
        else:
            ok += 1

    # Pratiche definite: P + N + F. Il tasso deve usare questo denominatore,
    # non il totale delle denunce, e il numeratore N deve restare N.
    pagina = (ROOT / "src" / "app" / "temi" / "persone" / "page.tsx").read_text(encoding="utf-8")
    kpi = (ROOT / "src" / "lib" / "kpi.ts").read_text(encoding="utf-8")
    esito = md["perAnno"][anno]["esito"]
    respinte = esito["N"]
    definite = esito["P"] + esito["N"] + esito["F"]
    tasso = round(respinte / definite * 100, 1)
    if (respinte, definite, tasso) != (85904, 584148, 14.7):
        fail(f"persone: il dataset non da' piu' 85.904/584.148 = 14,7% ({respinte}/{definite} = {tasso}%)")
    elif "const respinte = esito?.[\"N\"] ?? 0" not in kpi:
        fail("persone: kpi.ts non usa N come numeratore")
    elif "(esito?.[\"P\"] ?? 0) + respinte + (esito?.[\"F\"] ?? 0)" not in kpi:
        fail("persone: kpi.ts non usa P + N + F come denominatore")
    elif "import { calcolaEsitoPratiche }" not in pagina:
        fail("persone: la pagina non usa la funzione di calcolo")
    elif "mille(respinte)" not in pagina or "mille(praticheDefinite)" not in pagina:
        fail("persone: la pagina non espone numeratore e denominatore")
    else:
        ok += 1


def check_gravita_quadratura() -> None:
    """Le quattro voci di gravità devono sommare al totale pubblicato."""
    global ok
    md = json.loads((ROOT / "src" / "data" / "generated" / "inail-multidimensionale.json").read_text(encoding="utf-8"))
    anno = md["anniDisponibili"][-1]
    dati = md["perAnno"][anno]
    g = dati["gravita"]
    somma = g["nessuna"] + g["franchigia"] + g["capitale"] + g["rendita"]
    if somma != dati["totale"]:
        fail(f"gravita: le quattro voci sommano {somma}, il totale e' {dati['totale']}")
    else:
        ok += 1


def check_contatore_progetto() -> None:
    """Il contatore "dati trattati" di /progetto deve uscire dai dati.

    Il 17 dicembre 2026 la pagina dichiarava "~3,5 mln record INAIL elaborati"
    scritto a mano: nessun dataset lo produceva, quindi nessuno poteva
    controllarlo, e il numero non tornava con i meta degli ETL (3.052.561
    consolidati + 1.016.227 mensili = 4.068.788). Ora il valore si calcola dai
    due meta a build time. Questa guardia tiene la pagina agganciata ai dati:
    se qualcuno rimette una cifra a mano, il controllo fallisce.
    """
    global ok
    pagina = PAGINE / "progetto" / "page.tsx"
    sorgente = pagina.read_text(encoding="utf-8")

    # La serie consolidata arriva da getInailMeta(), che la legge dal suo meta
    # con il contratto zod; la congiuntura mensile si legge qui in pagina.
    libreria = (ROOT / "src" / "lib" / "inail-infortuni.ts").read_text(encoding="utf-8")
    if "inail-infortuni-serie.meta.json" not in libreria:
        fail("progetto: la serie consolidata non viene piu' dal meta")
        return
    if "getInailMeta" not in sorgente:
        fail("progetto: il contatore non legge la serie consolidata da getInailMeta()")
        return
    if "inail-infortuni-mensile.meta.json" not in sorgente:
        fail("progetto: il contatore non legge il meta della congiuntura mensile")
        return
    if "calcolaRecordElaborati" not in sorgente:
        fail("progetto: il contatore non passa da calcolaRecordElaborati")
        return

    # Una cifra in milioni scritta nel sorgente e' il difetto che questa
    # guardia esiste per impedire: il valore deve venire da milioniIt().
    # I commenti si tolgono prima: il commento che racconta il vecchio
    # "~3,5 mln" non e' una cifra pubblicata.
    codice = re.sub(r"/\*.*?\*/", "", sorgente, flags=re.S)
    codice = re.sub(r"^\s*//.*$", "", codice, flags=re.M)
    letterali = re.findall(r"[~≈]?\d+[.,]\d+\s*mln", codice)
    if letterali:
        fail(f"progetto: cifra in milioni scritta a mano nel sorgente: {letterali}")
        return

    serie = json.loads((ROOT / "src" / "data" / "generated" / "inail-infortuni-serie.meta.json").read_text(encoding="utf-8"))
    mensile = json.loads((ROOT / "src" / "data" / "generated" / "inail-infortuni-mensile.meta.json").read_text(encoding="utf-8"))
    totale = serie["coverage"]["record"] + mensile["coverage"]["record"]
    if totale <= 0:
        fail("progetto: i meta non portano record, il contatore resterebbe a zero")
        return
    ok += 1


def main() -> int:
    check_malattie_tabella()
    check_quote_prosa()
    check_risposte_brevi()
    check_percentuali_derivate()
    check_gravita_quadratura()
    check_contatore_progetto()
    print(f"OK={ok} FAIL={len(errori)}")
    for e in errori:
        print(f"  [FAIL] {e}")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main())
