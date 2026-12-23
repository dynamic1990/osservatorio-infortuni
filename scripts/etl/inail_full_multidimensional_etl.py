#!/usr/bin/env python3
"""
ETL Completo Multidimensionale per Osservatorio Infortuni.
Estrae da:
1. 20 CSV semestrali (2021-2025, rilevazione 31/10/2026)
2. JSON mensili congiunturali 2025 e 2026 (Gen-Giu, pari perimetro)
3. Eurostat/ISTAT occupati regionali (lfst_r_lfe2emp)

Genera:
- src/data/generated/inail-congiunturale-pari-perimetro.json
- src/data/generated/inail-multidimensionale.json
"""

import json
import glob
import csv
import zipfile
import io
import os
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

# Import con fallback: quando lo script gira da scripts/etl/ (python etl.py)
# il package "scripts" non e' sul path, importa il modulo vicino.
try:
    from scripts.etl.ateco_divisioni import ATECO_DIVISIONI, ATECO_MACRO_NAMES
except ModuleNotFoundError:
    from ateco_divisioni import ATECO_DIVISIONI, ATECO_MACRO_NAMES

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw"
GEN_DIR = ROOT / "src" / "data" / "generated"
GEN_DIR.mkdir(parents=True, exist_ok=True)

# Nomi dei mesi in italiano: servono per le etichette di periodo generate dai
# dati (nei container il locale di sistema non è disponibile).
MESI_IT_CAP = {
    1: "Gennaio", 2: "Febbraio", 3: "Marzo", 4: "Aprile", 5: "Maggio", 6: "Giugno",
    7: "Luglio", 8: "Agosto", 9: "Settembre", 10: "Ottobre", 11: "Novembre", 12: "Dicembre",
}

REG_CODES = {
    "Piemonte": "01", "ValledAosta": "02", "Lombardia": "03", "TrentinoAltoAdige": "04",
    "Veneto": "05", "FriuliVeneziaGiulia": "06", "Liguria": "07", "EmiliaRomagna": "08",
    "Toscana": "09", "Umbria": "10", "Marche": "11", "Lazio": "12",
    "Abruzzo": "13", "Molise": "14", "Campania": "15", "Puglia": "16",
    "Basilicata": "17", "Calabria": "18", "Sicilia": "19", "Sardegna": "20"
}

YEARS = ["2020", "2021", "2022", "2023", "2024", "2025"]

def fascia_eta(eta_str):
    try:
        e = int(eta_str)
        if e < 15: return "0-14"
        if e <= 24: return "15-24"
        if e <= 34: return "25-34"
        if e <= 44: return "35-44"
        if e <= 54: return "45-54"
        if e <= 64: return "55-64"
        return "65+"
    except:
        return "ND"

def map_gravita(gm_str):
    try:
        gm = int(gm_str)
        if gm < 0: return "nessuna"
        if gm <= 5: return "franchigia"
        if gm <= 15: return "capitale"
        return "rendita"
    except:
        return "nessuna"

def tasso_rigetto(r_data):
    """Quota di denunce con esito NEGATIVO (N) sul totale.

    ATTENZIONE alla decodifica ufficiale INAIL (DefinizioneAmministrativa.csv):
      P = Positivo · F = Franchigia · I = In istruttoria · N = Negativo · ND = Non applicabile

    F non significa "in fase di definizione" e non e' nemmeno la franchigia sulla
    menomazione: e' la franchigia legale, cioe' infortunio con assenza dal lavoro
    non superiore a 3 giorni (sotto la soglia dell'art. 54 D.Lgs. 81/2008).
    Sommare F a N (come si faceva fino al 15/11/2026) produceva un numero che non
    e' un tasso di rigetto: mescolava i casi respinti con quelli sotto soglia di
    comunicazione. L'errore gonfiava il dato nazionale dal 13,8% al 30,9% e
    allargava la forbice tra regioni da 7,9 a 29,1 punti, creando un falso
    fenomeno territoriale.

    I casi in istruttoria (I) restano fuori: sono denunce non ancora decise.
    """
    tot = r_data["totale"]
    if not tot:
        return 0.0
    esiti = r_data["esito"]
    return round(esiti.get("N", 0) / tot * 100, 1)


def tasso_franchigia(r_data):
    """Quota di denunce definite in franchigia (esito F).

    ATTENZIONE, due istituti diversi si chiamano "franchigia":

    1) FRANCHIGIA LEGALE (questo campo). Definizione ufficiale INAIL: "un caso
       d'infortunio si definisce in franchigia se provoca assenza dal lavoro non
       superiore a tre giorni" (Glossario PSAL; cfr. anche Atlante Infortuni
       Veneto). Sono gli infortuni sotto la soglia dell'art. 54 D.Lgs. 81/2008:
       il datore deve comunicarli a fini statistici (assenza di almeno un giorno,
       escluso quello dell'evento) ma la denuncia INAIL non e' obbligatoria, e
       l'INAIL non eroga prestazioni. Nel file hanno sempre Indennizzo=NE,
       GradoMenomazione=-1 e GiorniIndennizzati=0.

    2) FRANCHIGIA SULLA MENOMAZIONE. Istituto diverso: menomazioni sotto il 6%
       non indennizzabili (DPR 1124/1965). NON ha un codice proprio: quei casi
       restano dentro P con Indennizzo=NE. In Lombardia 2025 sono 238 su 71.918
       positivi (0,33%). Non vanno cercati nel codice F.

    Verificato sui microdati: nessun caso F ha grado di menomazione tra 1 e 5,
    mentre i gradi 1-5 compaiono solo dentro P. Se F fosse la franchigia sulla
    menomazione, il contrario sarebbe vero.
    """
    tot = r_data["totale"]
    if not tot:
        return 0.0
    return round(r_data["esito"].get("F", 0) / tot * 100, 1)


def map_durata(g_str):
    try:
        g = int(g_str)
        if g <= 0: return "zero"
        if g <= 7: return "breve"
        if g <= 30: return "media"
        if g <= 90: return "lunga"
        return "grave90"
    except:
        return "zero"

def main():
    print("1. Caricamento dati occupati regionali...")
    occupati_data = json.loads((GEN_DIR / "occupati-regione.json").read_text(encoding="utf-8"))
    occ_reg = occupati_data["regioni"]

    occ_sett_data = json.loads((GEN_DIR / "occupati-settore.json").read_text(encoding="utf-8"))
    occ_sett = occ_sett_data["settori"]

    occ_prov_pa = {
        "021": {"2020": 242.9, "2021": 241.1, "2022": 250.7, "2023": 250.6, "2024": 253.1, "2025": 255.0},
        "022": {"2020": 233.5, "2021": 231.6, "2022": 240.7, "2023": 241.5, "2024": 243.3, "2025": 245.0}
    }
    
    # 2. Elaborazione Congiuntura 2025 vs 2026 a pari perimetro
    # La finestra è quella pubblicata dalla cadenza mensile: si legge dai dati
    # invece di fissarla a mano, così il primo mese nuovo di INAIL non resta
    # fuori da un ETL dimenticato.
    print("2. Elaborazione congiuntura 2025 vs 2026 (mesi comuni a pari perimetro)...")
    temporale_data = json.loads((GEN_DIR / "inail-infortuni-temporale.json").read_text(encoding="utf-8"))
    mensile = temporale_data.get("serieMensile", [])

    # Raggruppamento per mese e regione
    # Solo i mesi presenti in ENTRAMBI gli anni: un mese pubblicato per il
    # 2026 e non per il 2025 romperebbe la parità del confronto.
    mesi_2025 = {r["mese"] for r in mensile if r["anno"] == 2025}
    mesi_2026 = {r["mese"] for r in mensile if r["anno"] == 2026}
    pari_mesi = sorted(mesi_2025 & mesi_2026)
    if not pari_mesi:
        raise SystemExit("ERRORE: nessun mese comune tra 2025 e 2026 nella serie mensile")
    mese_finale = pari_mesi[-1]
    etichetta_periodo = f"{MESI_IT_CAP[1]} - {MESI_IT_CAP[mese_finale]} {2026}"
    congiuntura = {
        "schemaVersion": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "periodo": f"{MESI_IT_CAP[1]} - {MESI_IT_CAP[mese_finale]}",
        "mesi": pari_mesi,
        "nazionale": {
            "totale": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "lavoro": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "itinere": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "mortali": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "mortaliLavoro": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "mortaliItinere": {"anno2025": 0, "anno2026": 0, "delta": 0, "deltaPerc": 0.0},
            "occupati2024": sum(occ_reg[r]["2024"] * 1000 for r in occ_reg if occ_reg[r].get("2024")),
            "incidenzaPeriodo2025": 0.0,
            "incidenzaPeriodo2026": 0.0,
        },
        "perMese": [],
        "perRegione": {}
    }
    
    mese_naz = {m: {"mese": m, "tot2025": 0, "tot2026": 0, "lav2025": 0, "lav2026": 0, "iti2025": 0, "iti2026": 0, "mor2025": 0, "mor2026": 0, "morL2025": 0, "morL2026": 0, "morS2025": 0, "morS2026": 0} for m in pari_mesi}
    reg_congiuntura = {r: {"tot2025": 0, "tot2026": 0, "lav2025": 0, "lav2026": 0, "iti2025": 0, "iti2026": 0, "mor2025": 0, "mor2026": 0} for r in [f"{i:02d}" for i in range(1, 21)]}
    
    for row in mensile:
        a = row["anno"]
        m = row["mese"]
        r = row["regione"]
        if a in (2025, 2026) and m in pari_mesi:
            t = row.get("totale", 0)
            l = row.get("lavoro", 0)
            it = row.get("itinere", 0)
            mor = row.get("mortali", 0)
            mor_l = row.get("mortaliLavoro")
            mor_s = row.get("mortaliItinere")
            if mor_l is None or mor_s is None:
                mor_l, mor_s = mor, 0
            
            if a == 2025:
                congiuntura["nazionale"]["totale"]["anno2025"] += t
                congiuntura["nazionale"]["lavoro"]["anno2025"] += l
                congiuntura["nazionale"]["itinere"]["anno2025"] += it
                congiuntura["nazionale"]["mortali"]["anno2025"] += mor
                congiuntura["nazionale"]["mortaliLavoro"]["anno2025"] += mor_l
                congiuntura["nazionale"]["mortaliItinere"]["anno2025"] += mor_s
                mese_naz[m]["tot2025"] += t
                mese_naz[m]["lav2025"] += l
                mese_naz[m]["iti2025"] += it
                mese_naz[m]["mor2025"] += mor
                mese_naz[m]["morL2025"] += mor_l
                mese_naz[m]["morS2025"] += mor_s
                reg_congiuntura[r]["tot2025"] += t
                reg_congiuntura[r]["lav2025"] += l
                reg_congiuntura[r]["iti2025"] += it
                reg_congiuntura[r]["mor2025"] += mor
            elif a == 2026:
                congiuntura["nazionale"]["totale"]["anno2026"] += t
                congiuntura["nazionale"]["lavoro"]["anno2026"] += l
                congiuntura["nazionale"]["itinere"]["anno2026"] += it
                congiuntura["nazionale"]["mortali"]["anno2026"] += mor
                congiuntura["nazionale"]["mortaliLavoro"]["anno2026"] += mor_l
                congiuntura["nazionale"]["mortaliItinere"]["anno2026"] += mor_s
                mese_naz[m]["tot2026"] += t
                mese_naz[m]["lav2026"] += l
                mese_naz[m]["iti2026"] += it
                mese_naz[m]["mor2026"] += mor
                mese_naz[m]["morL2026"] += mor_l
                mese_naz[m]["morS2026"] += mor_s
                reg_congiuntura[r]["tot2026"] += t
                reg_congiuntura[r]["lav2026"] += l
                reg_congiuntura[r]["iti2026"] += it
                reg_congiuntura[r]["mor2026"] += mor

    # Calcolo delta
    for k in ["totale", "lavoro", "itinere", "mortali", "mortaliLavoro", "mortaliItinere"]:
        v25 = congiuntura["nazionale"][k]["anno2025"]
        v26 = congiuntura["nazionale"][k]["anno2026"]
        d = v26 - v25
        dp = round((d / v25 * 100), 2) if v25 > 0 else 0.0
        congiuntura["nazionale"][k]["delta"] = d
        congiuntura["nazionale"][k]["deltaPerc"] = dp
        
    occ_tot_k = congiuntura["nazionale"]["occupati2024"] / 1000.0
    congiuntura["nazionale"]["incidenzaPeriodo2025"] = round(congiuntura["nazionale"]["totale"]["anno2025"] / occ_tot_k, 2)
    congiuntura["nazionale"]["incidenzaPeriodo2026"] = round(congiuntura["nazionale"]["totale"]["anno2026"] / occ_tot_k, 2)

    for m in pari_mesi:
        d = mese_naz[m]
        congiuntura["perMese"].append(d)
        
    for r, rd in sorted(reg_congiuntura.items()):
        occ_r = occ_reg.get(r, {}).get("2024", 1) # migliaia
        inc25 = round(rd["tot2025"] / occ_r, 2) if occ_r else 0.0
        inc26 = round(rd["tot2026"] / occ_r, 2) if occ_r else 0.0
        congiuntura["perRegione"][r] = {
            **rd,
            "occupati2024": int(occ_r * 1000) if occ_r else 0,
            "incidenza2025": inc25,
            "incidenza2026": inc26,
            "deltaTotalePerc": round((rd["tot2026"] - rd["tot2025"]) / rd["tot2025"] * 100, 2) if rd["tot2025"] > 0 else 0.0
        }
        
    (GEN_DIR / "inail-congiunturale-pari-perimetro.json").write_text(json.dumps(congiuntura, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Scritto inail-congiunturale-pari-perimetro.json")

    # 3. Elaborazione Multidimensionale per Anno (2020..2024 + Totale)
    print("3. Elaborazione consolidata 2020-2024 per singolo anno...")
    
    def new_dimension_container():
        return {
            "totale": 0, "mortali": 0, "lavoro": 0, "itinere": 0, "giorni": 0,
            "casi_con_giorni": 0, "menomati": 0,
            "generi": defaultdict(int),
            "generiLavoro": defaultdict(int),
            "generiItinere": defaultdict(int),
            "generiMortali": defaultdict(int),
            "fasceEta": defaultdict(int),
            "fasceEtaLavoro": defaultdict(int),
            "fasceEtaItinere": defaultdict(int),
            "fasceEtaMortali": defaultdict(int),
            "modalita": defaultdict(int),
            "gestione": defaultdict(int),
            "gestioneLavoro": defaultdict(int),
            "gestioneItinere": defaultdict(int),
            "esito": defaultdict(int),
            "esitoLavoro": defaultdict(int),
            "esitoItinere": defaultdict(int),
            # Perimetro franchigia legale (assenza <=3 gg) a livello nazionale.
            "franchigia": defaultdict(int),
            "indennizzo": defaultdict(int),
            "indennizzoLavoro": defaultdict(int),
            "indennizzoItinere": defaultdict(int),
            "gravita": defaultdict(int),
            "gravitaLavoro": defaultdict(int),
            "gravitaItinere": defaultdict(int),
            "durata": defaultdict(int),
            "durataLavoro": defaultdict(int),
            "durataItinere": defaultdict(int),
            "nascita": defaultdict(int),
            "nascitaLavoro": defaultdict(int),
            "nascitaItinere": defaultdict(int),
            "mezzo": defaultdict(int),
            "mezzoLavoro": defaultdict(int),
            "mezzoItinere": defaultdict(int),
            "atecoMacro": defaultdict(lambda: {"totale": 0, "mortali": 0, "lavoro": 0, "itinere": 0, "giorni": 0, "menomati": 0, "casi_con_giorni": 0, "mortaliLavoro": 0, "mortaliItinere": 0, "giorniLavoro": 0, "giorniItinere": 0, "casi_giorni_lavoro": 0, "casi_giorni_itinere": 0}),
            "atecoMacroLavoro": defaultdict(int),
            "atecoMacroItinere": defaultdict(int),
            "atecoMacroMortali": defaultdict(int),
            "atecoDivisione": defaultdict(int),
            "atecoDivisioneLavoro": defaultdict(int),
            "atecoDivisioneItinere": defaultdict(int),
            "atecoDivisioneMortali": defaultdict(int),
            "mensile": defaultdict(int),
            "mensileLavoro": defaultdict(int),
            "mensileItinere": defaultdict(int),
            "regioni": defaultdict(lambda: {"totale": 0, "mortali": 0, "lavoro": 0, "itinere": 0, "giorni": 0, "menomati": 0, "casi_con_giorni": 0, "esito": defaultdict(int), "settoreND": 0,
                                       # Perimetro per soglia di denuncia: separa i casi in
                                       # franchigia legale (assenza <=3 gg, codice F) dal resto,
                                       # cosi' la UI puo' mostrare denunce e comunicazioni distinte.
                                       "franchigia": {"totale": 0, "mortali": 0, "lavoro": 0, "itinere": 0}}),
            "provinceAutonome": defaultdict(lambda: {"totale": 0, "mortali": 0, "lavoro": 0, "itinere": 0, "giorni": 0, "menomati": 0, "casi_con_giorni": 0})
        }

    dataset_by_year = {y: new_dimension_container() for y in YEARS}
    dataset_all = new_dimension_container()

    def aggrega_riga(T, row, idx, reg_cod, anno_label, mese_num, is_mortale, mod, gen, f_eta, gest, es, ind, gr, is_menomato, g_val, dur, nascita_key, mezzo_key, macro, div):
        """Aggrega una riga nel contenitore T replicando la logica del loop principale."""
        is_itinere = (mod == "S")
        T["totale"] += 1
        if is_mortale:
            T["mortali"] += 1
            T["generiMortali"][gen] += 1
            T["fasceEtaMortali"][f_eta] += 1
            if macro != "ND": T["atecoMacroMortali"][macro] += 1
        if is_itinere:
            T["itinere"] += 1
            T["modalita"]["itinere"] += 1
            T["generiItinere"][gen] += 1
            T["fasceEtaItinere"][f_eta] += 1
            T["gravitaItinere"][gr] += 1
            T["durataItinere"][dur] += 1
            T["atecoMacroItinere"][macro] += 1
            T["atecoDivisioneItinere"][div] += 1
            if 1 <= mese_num <= 12: T["mensileItinere"][mese_num] += 1
        else:
            T["lavoro"] += 1
            T["modalita"]["lavoro"] += 1
            T["generiLavoro"][gen] += 1
            T["fasceEtaLavoro"][f_eta] += 1
            T["gravitaLavoro"][gr] += 1
            T["durataLavoro"][dur] += 1
            T["atecoMacroLavoro"][macro] += 1
            T["atecoDivisioneLavoro"][div] += 1
            if 1 <= mese_num <= 12: T["mensileLavoro"][mese_num] += 1
        T["generi"][gen] += 1
        T["fasceEta"][f_eta] += 1
        T["gestione"][gest] += 1
        if is_itinere:
            T["gestioneItinere"][gest] += 1
            T["esitoItinere"][es] += 1
            T["indennizzoItinere"][ind] += 1
            T["nascitaItinere"][nascita_key] += 1
            T["mezzoItinere"][mezzo_key] += 1
        else:
            T["gestioneLavoro"][gest] += 1
            T["esitoLavoro"][es] += 1
            T["indennizzoLavoro"][ind] += 1
            T["nascitaLavoro"][nascita_key] += 1
            T["mezzoLavoro"][mezzo_key] += 1
        T["esito"][es] += 1
        T["indennizzo"][ind] += 1
        T["gravita"][gr] += 1
        # Perimetro franchigia legale (assenza <=3 gg): aggregato nazionale e per modalita'.
        if es == "F":
            T["franchigia"]["totale"] += 1
            if is_mortale: T["franchigia"]["mortali"] += 1
            if is_itinere: T["franchigia"]["itinere"] += 1
            else: T["franchigia"]["lavoro"] += 1
        if is_menomato: T["menomati"] += 1
        T["durata"][dur] += 1
        if g_val > 0:
            T["giorni"] += g_val
            T["casi_con_giorni"] += 1
        T["nascita"][nascita_key] += 1
        T["mezzo"][mezzo_key] += 1
        m_stat = T["atecoMacro"][macro]
        m_stat["totale"] += 1
        if is_mortale:
            m_stat["mortali"] += 1
            if is_itinere: m_stat["mortaliItinere"] += 1
            else: m_stat["mortaliLavoro"] += 1
        if is_itinere: m_stat["itinere"] += 1
        else: m_stat["lavoro"] += 1
        if is_menomato: m_stat["menomati"] += 1
        if g_val > 0:
            m_stat["giorni"] += g_val
            m_stat["casi_con_giorni"] += 1
            if is_itinere:
                m_stat["giorniItinere"] += g_val
                m_stat["casi_giorni_itinere"] += 1
            else:
                m_stat["giorniLavoro"] += g_val
                m_stat["casi_giorni_lavoro"] += 1
        T["atecoDivisione"][div] += 1
        if is_mortale: T["atecoDivisioneMortali"][div] += 1
        if 1 <= mese_num <= 12: T["mensile"][mese_num] += 1
        r_stat = T["regioni"][reg_cod]
        r_stat["totale"] += 1
        if is_mortale: r_stat["mortali"] += 1
        if is_itinere: r_stat["itinere"] += 1
        else: r_stat["lavoro"] += 1
        if is_menomato: r_stat["menomati"] += 1
        # Esito amministrativo per regione: serve a calcolare il tasso di rigetto
        # territoriale (soli esiti negativi N sul totale delle denunce).
        r_stat["esito"][es] += 1
        # Casi in franchigia legale (assenza <=3 giorni): sotto la soglia dell'art. 54
        # D.Lgs. 81/2008 il datore comunica a fini statistici ma la denuncia non e'
        # obbligatoria. Servono separati per poter mostrare denunce e comunicazioni
        # come due perimetri distinti e filtrabili in UI.
        if es == "F":
            r_stat["franchigia"]["totale"] += 1
            if is_mortale: r_stat["franchigia"]["mortali"] += 1
            if is_itinere: r_stat["franchigia"]["itinere"] += 1
            else: r_stat["franchigia"]["lavoro"] += 1
        # Casi senza settore ATECO attribuito: misura la copertura della
        # classificazione per territorio, che cambia molto da regione a regione.
        if macro == "ND":
            r_stat["settoreND"] += 1
        if g_val > 0:
            r_stat["giorni"] += g_val
            r_stat["casi_con_giorni"] += 1
        # Province Autonome per Trentino-Alto Adige (021 Bolzano, 022 Trento)
        if reg_cod == "04" and "LuogoAccadimento" in idx:
            luogo_cod = row[idx["LuogoAccadimento"]].strip()
            if luogo_cod in ("021", "022"):
                p_stat = T["provinceAutonome"][luogo_cod]
                p_stat["totale"] += 1
                if is_mortale: p_stat["mortali"] += 1
                if is_itinere: p_stat["itinere"] += 1
                else: p_stat["lavoro"] += 1
                if is_menomato: p_stat["menomati"] += 1
                if g_val > 0:
                    p_stat["giorni"] += g_val
                    p_stat["casi_con_giorni"] += 1

    def process_csv(zf, fname, reg_cod, anno_target=None):
        """Processa un CSV dentro zip; se anno_target specificato, filtra solo quell'anno."""
        with zf.open(fname) as bf:
            text_f = io.TextIOWrapper(bf, encoding='utf-8-sig', errors='replace')
            reader = csv.reader(text_f, delimiter=';')
            header = next(reader)
            idx = {col: i for i, col in enumerate(header)}
            idx_dt = idx["DataAccadimento"]
            idx_morte = idx["DataMorte"]
            idx_mod = idx["ModalitaAccadimento"]
            idx_gen = idx["Genere"]
            idx_eta = idx["Eta"]
            idx_gest = idx["Gestione"]
            idx_esito = idx["DefinizioneAmministrativa"]
            idx_ind = idx["Indennizzo"]
            idx_gm = idx["GradoMenomazione"]
            idx_gi = idx["GiorniIndennizzati"]
            idx_ln = idx["LuogoNascita"]
            idx_mz = idx["ConSenzaMezzoTrasporto"]
            idx_ateco = idx["SettoreAttivitaEconomica"]
            idx_luogo = idx["LuogoAccadimento"]
            for row in reader:
                if not row or len(row) < len(header): continue
                raw_dt = row[idx_dt].strip()
                parts = raw_dt.split('/')
                if len(parts) != 3: continue
                anno = parts[2]
                if anno_target is not None and anno != anno_target: continue
                if anno not in dataset_by_year: continue
                try:
                    mese_num = int(parts[1])
                except:
                    mese_num = 0
                targets = [dataset_by_year[anno], dataset_all]
                is_mortale = bool(row[idx_morte].strip())
                mod = row[idx_mod].strip()
                gen = row[idx_gen].strip().upper()
                if gen not in ("M", "F"): gen = "ND"
                f_eta = fascia_eta(row[idx_eta].strip())
                gest = row[idx_gest].strip().upper()
                if gest not in ("I", "S", "A"): gest = "ND"
                es = row[idx_esito].strip().upper()
                if es not in ("P", "N", "F", "I"): es = "ND"
                ind = row[idx_ind].strip().upper()
                if ind not in ("TE", "NE", "CA", "RD", "RS"): ind = "ND"
                gr = map_gravita(row[idx_gm].strip())
                gm_val = -1
                try: gm_val = int(row[idx_gm].strip())
                except: pass
                is_menomato = (gm_val >= 0)
                g_val = 0
                try: g_val = int(row[idx_gi].strip())
                except: pass
                dur = map_durata(row[idx_gi].strip())
                ln = row[idx_ln].strip().upper()
                nascita_key = "ITAL" if (ln == "ITAL" or ln == "IT") else ("ESTERO" if ln else "ND")
                mz = row[idx_mz].strip().upper()
                mezzo_key = "CON_MEZZO" if mz in ("S", "SI", "1") else "SENZA_MEZZO"
                ateco = row[idx_ateco].strip()
                if ateco and ateco != "ND":
                    macro = ateco[0].upper()
                    div = ateco[:4].strip()
                else:
                    macro = "ND"; div = "ND"
                for T in targets:
                    aggrega_riga(T, row, idx, reg_cod, anno, mese_num, is_mortale, mod, gen, f_eta, gest, es, ind, gr, is_menomato, g_val, dur, nascita_key, mezzo_key, macro, div)

    zips = sorted(glob.glob(str(RAW_DIR / "semestrale-*.zip")))
    backup_dir = ROOT / "data" / "raw.bak_2020_2024"
    for zpath in zips:
        reg_name = Path(zpath).stem.replace("semestrale-", "")
        reg_cod = REG_CODES.get(reg_name, "ND")
        # 2021-2025 dai raw aggiornati (rilevazione 31/10/2026)
        with zipfile.ZipFile(zpath) as zf:
            for fname in zf.namelist():
                process_csv(zf, fname, reg_cod)
        # 2020 dal backup (rilevazione 31/10/2025, unica fonte con il 2020)
        bz_path = backup_dir / f"semestrale-{reg_name}.zip"
        if bz_path.exists():
            with zipfile.ZipFile(bz_path) as zfb:
                for fname in zfb.namelist():
                    process_csv(zfb, fname, reg_cod, anno_target="2020")

    # Costruzione JSON strutturato
    def format_container(c, anno_label):
        # Calcolo incidenza regionale per l'anno
        reg_list = []
        for r_cod in [f"{i:02d}" for i in range(1, 21)]:
            r_data = c["regioni"][r_cod]
            # occupati
            if anno_label == "ALL":
                # media occupati sugli anni con dato disponibile (2021-2025)
                occ_vals = [occ_reg.get(r_cod, {}).get(y, 0) for y in YEARS if occ_reg.get(r_cod, {}).get(y)]
                occ_k = sum(occ_vals) / len(occ_vals) if occ_vals else 1
            else:
                occ_k = occ_reg.get(r_cod, {}).get(anno_label, 1)
            
            inc = round(r_data["totale"] / occ_k, 2) if occ_k else 0.0
            inc_mor = round(r_data["mortali"] / occ_k, 3) if occ_k else 0.0
            durata_media = round(r_data["giorni"] / r_data["casi_con_giorni"], 1) if r_data["casi_con_giorni"] > 0 else 0.0
            indice_gravita = round(r_data["giorni"] / occ_k, 1) if occ_k else 0.0
            reg_list.append({
                "regione": r_cod,
                "totale": r_data["totale"],
                "lavoro": r_data["lavoro"],
                "itinere": r_data["itinere"],
                "mortali": r_data["mortali"],
                "menomati": r_data["menomati"],
                "giorni": r_data["giorni"],
                "casiConGiorni": r_data["casi_con_giorni"],
                "durataMedia": durata_media,
                "indiceGravita": indice_gravita,
                "occupati": int(occ_k * 1000),
                "indiceIncidenza": inc,
                "indiceMortali": inc_mor,
                "esito": dict(r_data["esito"]),
                "tassoRigetto": tasso_rigetto(r_data),
                "tassoFranchigia": tasso_franchigia(r_data),
                # Perimetro franchigia legale (assenza <=3 gg): casi che il datore comunica
                # a fini statistici ma che non rientrano nella denuncia obbligatoria.
                # Nazione: zero mortali osservati nel 2025 su 102.529 casi.
                "franchigia": dict(r_data["franchigia"]),
                "settoreND": r_data["settoreND"],
                "quotaSettoreND": round(r_data["settoreND"] / r_data["totale"] * 100, 1) if r_data["totale"] else 0.0
            })

        # Province Autonome Bolzano (021) e Trento (022) per il Trentino-Alto Adige
        prov_list = []
        for p_cod, p_name in [("021", "P.A. Bolzano / Bozen"), ("022", "P.A. Trento")]:
            p_data = c["provinceAutonome"][p_cod]
            if anno_label == "ALL":
                occ_vals = [occ_prov_pa[p_cod].get(y, 0) for y in YEARS if occ_prov_pa[p_cod].get(y)]
                occ_k = sum(occ_vals) / len(occ_vals) if occ_vals else 1
            else:
                occ_k = occ_prov_pa[p_cod].get(anno_label, 1)
            inc = round(p_data["totale"] / occ_k, 2) if occ_k else 0.0
            inc_mor = round(p_data["mortali"] / occ_k, 3) if occ_k else 0.0
            durata_media = round(p_data["giorni"] / p_data["casi_con_giorni"], 1) if p_data["casi_con_giorni"] > 0 else 0.0
            indice_gravita = round(p_data["giorni"] / occ_k, 1) if occ_k else 0.0
            prov_list.append({
                "codice": p_cod,
                "nome": p_name,
                "totale": p_data["totale"],
                "lavoro": p_data["lavoro"],
                "itinere": p_data["itinere"],
                "mortali": p_data["mortali"],
                "menomati": p_data["menomati"],
                "giorni": p_data["giorni"],
                "casiConGiorni": p_data["casi_con_giorni"],
                "durataMedia": durata_media,
                "indiceGravita": indice_gravita,
                "occupati": int(occ_k * 1000),
                "indiceIncidenza": inc,
                "indiceMortali": inc_mor
            })

        # Nazionale
        if anno_label == "ALL":
            occ_tot_k = sum(sum(occ_reg.get(r, {}).get(y, 0) for y in YEARS if occ_reg.get(r, {}).get(y)) / len([y for y in YEARS if occ_reg.get(r, {}).get(y)]) for r in occ_reg)
        else:
            occ_tot_k = sum(occ_reg.get(r, {}).get(anno_label, 0) for r in occ_reg)
            
        inc_naz = round(c["totale"] / occ_tot_k, 2) if occ_tot_k else 0.0
        inc_mor_naz = round(c["mortali"] / occ_tot_k, 3) if occ_tot_k else 0.0
        durata_media_naz = round(c["giorni"] / c["casi_con_giorni"], 1) if c["casi_con_giorni"] > 0 else 0.0
        indice_gravita_naz = round(c["giorni"] / occ_tot_k, 1) if occ_tot_k else 0.0

        # ATECO divisioni: tutte le divisioni (non solo top 20), con nome e sezione
        div_list = []
        for k, v in c["atecoDivisione"].items():
            if k == "ND":
                continue
            macro_key = k[0]
            div_list.append({
                "key": k,
                "nome": ATECO_DIVISIONI.get(k, k),
                "sezione": macro_key,
                "sezioneNome": ATECO_MACRO_NAMES.get(macro_key, macro_key),
                "casi": v,
                "lavoro": c["atecoDivisioneLavoro"].get(k, 0),
                "itinere": c["atecoDivisioneItinere"].get(k, 0),
                "mortali": c["atecoDivisioneMortali"].get(k, 0),
            })
        div_list.sort(key=lambda x: x["casi"], reverse=True)
        top_div = div_list[:20]
        
        # ATECO Macro list con occupati settoriali e tassi (incidenza, gravita')
        macro_list = []
        for m_key, m_stat in c["atecoMacro"].items():
            if m_key == "ND":
                occ_k = 0
                inc = 0.0
                inc_mor = 0.0
                ind_grav = 0.0
                nome_sett = "Settore non attribuito (ND)"
            else:
                s_info = occ_sett.get(m_key, {})
                nome_sett = s_info.get("nome", m_key)
                if anno_label == "ALL":
                    occ_vals = [s_info.get(y, 0) for y in YEARS if s_info.get(y)]
                    occ_k = sum(occ_vals) / len(occ_vals) if occ_vals else 0
                else:
                    occ_k = s_info.get(anno_label, 0)
                inc = round(m_stat["totale"] / occ_k, 2) if occ_k > 0 else 0.0
                inc_mor = round(m_stat["mortali"] / occ_k, 3) if occ_k > 0 else 0.0
                ind_grav = round(m_stat["giorni"] / occ_k, 1) if occ_k > 0 else 0.0
            dur_m = round(m_stat["giorni"] / m_stat["casi_con_giorni"], 1) if m_stat["casi_con_giorni"] > 0 else 0.0
            dur_m_lav = round(m_stat["giorniLavoro"] / m_stat["casi_giorni_lavoro"], 1) if m_stat["casi_giorni_lavoro"] > 0 else 0.0
            dur_m_iti = round(m_stat["giorniItinere"] / m_stat["casi_giorni_itinere"], 1) if m_stat["casi_giorni_itinere"] > 0 else 0.0
            ind_grav_lav = round(m_stat["giorniLavoro"] / occ_k, 1) if occ_k > 0 else 0.0
            ind_grav_iti = round(m_stat["giorniItinere"] / occ_k, 1) if occ_k > 0 else 0.0
            macro_list.append({
                "key": m_key,
                "nome": nome_sett,
                "casi": m_stat["totale"],
                "mortali": m_stat["mortali"],
                "mortaliLavoro": m_stat["mortaliLavoro"],
                "mortaliItinere": m_stat["mortaliItinere"],
                "lavoro": m_stat["lavoro"],
                "itinere": m_stat["itinere"],
                "menomati": m_stat["menomati"],
                "giorni": m_stat["giorni"],
                "giorniLavoro": m_stat["giorniLavoro"],
                "giorniItinere": m_stat["giorniItinere"],
                "casiConGiorni": m_stat["casi_con_giorni"],
                "casiConGiorniLavoro": m_stat["casi_giorni_lavoro"],
                "casiConGiorniItinere": m_stat["casi_giorni_itinere"],
                "durataMedia": dur_m,
                "durataMediaLavoro": dur_m_lav,
                "durataMediaItinere": dur_m_iti,
                "indiceGravita": ind_grav,
                "indiceGravitaLavoro": ind_grav_lav,
                "indiceGravitaItinere": ind_grav_iti,
                "occupati": int(occ_k * 1000) if occ_k else 0,
                "indiceIncidenza": inc,
                "indiceMortali": inc_mor
            })
        macro_list.sort(key=lambda x: x["casi"], reverse=True)

        return {
            "anno": anno_label,
            "totale": c["totale"],
            "mortali": c["mortali"],
            "lavoro": c["lavoro"],
            "itinere": c["itinere"],
            "giorni": c["giorni"],
            "casiConGiorni": c["casi_con_giorni"],
            "durataMedia": durata_media_naz,
            "indiceGravita": indice_gravita_naz,
            "menomati": c["menomati"],
            "occupati": int(occ_tot_k * 1000),
            "indiceIncidenza": inc_naz,
            "indiceMortali": inc_mor_naz,
            "generi": dict(c["generi"]),
            "generiLavoro": dict(c["generiLavoro"]),
            "generiItinere": dict(c["generiItinere"]),
            "generiMortali": dict(c["generiMortali"]),
            "fasceEta": dict(c["fasceEta"]),
            "fasceEtaLavoro": dict(c["fasceEtaLavoro"]),
            "fasceEtaItinere": dict(c["fasceEtaItinere"]),
            "fasceEtaMortali": dict(c["fasceEtaMortali"]),
            "modalita": dict(c["modalita"]),
            "gestione": dict(c["gestione"]),
            "gestioneLavoro": dict(c["gestioneLavoro"]),
            "gestioneItinere": dict(c["gestioneItinere"]),
            "esito": dict(c["esito"]),
            "esitoLavoro": dict(c["esitoLavoro"]),
            "esitoItinere": dict(c["esitoItinere"]),
            "tassoRigetto": round(c["esito"].get("N", 0) / c["totale"] * 100, 1) if c["totale"] else 0.0,
            "tassoFranchigia": round(c["esito"].get("F", 0) / c["totale"] * 100, 1) if c["totale"] else 0.0,
            # Perimetro franchigia legale a livello nazionale: la UI lo usa per il
            # filtro "solo denunce" (esclude i casi con assenza <=3 giorni).
            # Chiavi esplicite: un defaultdict non toccato non finisce nel JSON,
            # e "mortali" a zero deve comunque essere presente per la UI.
            "franchigia": {
                "totale": c["franchigia"].get("totale", 0),
                "mortali": c["franchigia"].get("mortali", 0),
                "lavoro": c["franchigia"].get("lavoro", 0),
                "itinere": c["franchigia"].get("itinere", 0),
            },
            "franchigiaLavoro": c["franchigia"].get("lavoro", 0),
            "franchigiaItinere": c["franchigia"].get("itinere", 0),
            "franchigiaMortali": c["franchigia"].get("mortali", 0),
            "indennizzo": dict(c["indennizzo"]),
            "indennizzoLavoro": dict(c["indennizzoLavoro"]),
            "indennizzoItinere": dict(c["indennizzoItinere"]),
            "gravita": dict(c["gravita"]),
            "gravitaLavoro": dict(c["gravitaLavoro"]),
            "gravitaItinere": dict(c["gravitaItinere"]),
            "durata": dict(c["durata"]),
            "durataLavoro": dict(c["durataLavoro"]),
            "durataItinere": dict(c["durataItinere"]),
            "nascita": dict(c["nascita"]),
            "nascitaLavoro": dict(c["nascitaLavoro"]),
            "nascitaItinere": dict(c["nascitaItinere"]),
            "mezzo": dict(c["mezzo"]),
            "mezzoLavoro": dict(c["mezzoLavoro"]),
            "mezzoItinere": dict(c["mezzoItinere"]),
            "mensile": {str(m): c["mensile"].get(m, 0) for m in range(1, 13)},
            "mensileLavoro": {str(m): c["mensileLavoro"].get(m, 0) for m in range(1, 13)},
            "mensileItinere": {str(m): c["mensileItinere"].get(m, 0) for m in range(1, 13)},
            "atecoMacro": macro_list,
            "atecoMacroLavoro": dict(c["atecoMacroLavoro"]),
            "atecoMacroItinere": dict(c["atecoMacroItinere"]),
            "atecoDivisioni": div_list,
            "atecoDivisioniTop": top_div,
            "regioni": reg_list,
            "provinceAutonome": prov_list
        }

    output_multidim = {
        "schemaVersion": 4,
        # Data di generazione: senza, la sitemap non puo' dare una lastmod a
        # questa pagina e il Dataset non puo' dichiarare dateModified. E' lo
        # stesso campo che gli altri artefatti scrivono gia'.
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "anniDisponibili": YEARS,
        "perAnno": {y: format_container(dataset_by_year[y], y) for y in YEARS},
        "consolidatoTotale": format_container(dataset_all, "ALL"),
        "atecoDivisioneSerie": {
            k: {y: dataset_by_year[y]["atecoDivisione"].get(k, 0) for y in YEARS}
            for k in sorted(dataset_all["atecoDivisione"].keys())
            if k != "ND"
        },
        "atecoDivisioneSerieLavoro": {
            k: {y: dataset_by_year[y]["atecoDivisioneLavoro"].get(k, 0) for y in YEARS}
            for k in sorted(dataset_all["atecoDivisioneLavoro"].keys())
            if k != "ND"
        },
        "atecoDivisioneSerieItinere": {
            k: {y: dataset_by_year[y]["atecoDivisioneItinere"].get(k, 0) for y in YEARS}
            for k in sorted(dataset_all["atecoDivisioneItinere"].keys())
            if k != "ND"
        },
        "atecoDivisioneSerieMortali": {
            k: {y: dataset_by_year[y]["atecoDivisioneMortali"].get(k, 0) for y in YEARS}
            for k in sorted(dataset_all["atecoDivisioneMortali"].keys())
            if k != "ND"
        },
    }

    out_file = GEN_DIR / "inail-multidimensionale.json"
    out_file.write_text(json.dumps(output_multidim, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Scritto inail-multidimensionale.json ({out_file.stat().st_size / 1024:.1f} KB)")
    print("ETL completato con successo!")

if __name__ == "__main__":
    main()
