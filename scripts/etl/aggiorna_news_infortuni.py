#!/usr/bin/env python3
"""ETL notizie infortuni sul lavoro (Italia).

Aggrega le ultime notizie da Google News RSS (query: infortunio mortale/grave
sul lavoro) e produce src/data/generated/news-infortuni.json per la dashboard.

Caratteristiche:
- assegna a ogni articolo un WORK_ACCIDENT_SCORE da 0 a 100;
- mantiene solo notizie classificate gravi o mortali e sufficientemente pertinenti;
- esclude gli infortuni in itinere (tragitto casa-lavoro e simili);
- estrae dal titolo la provincia e la regione dell'evento (best-effort);
- ogni voce mantiene link, fonte e data per rimandare all'originale.

Uso:
  python3 scripts/etl/aggiorna_news_infortuni.py
"""
from __future__ import annotations

import json
import re
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from email.utils import parsedate_to_datetime
from pathlib import Path
import hashlib

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "src" / "data" / "generated"
OUT = GEN / "news-infortuni.json"
REGISTRY = ROOT / "scripts" / "ci" / "generated-artifacts.json"

QUERIES = [
    "infortunio mortale lavoro",
    "operaio morto cantiere",
    "infortunio grave lavoro oggi",
    "incidente sul lavoro mortale",
    "caduto da impalcatura lavoro",
    "investito sul lavoro",
    "esplosione cantiere",
    "schiacciato macchinario lavoro",
]

MAX_ITEMS = 200
MAX_KEEP = 5000  # archivio: fino a 365 giorni di notizie (cap prudenziale)
MIN_WORK_ACCIDENT_SCORE = 45
ARCHIVIO_GIORNI = 365

# ---------------------------------------------------------------------------
# Riferimenti geografici (provincia -> regione)
# ---------------------------------------------------------------------------

PROVINCE = [
    ("Agrigento", "Sicilia"), ("Alessandria", "Piemonte"), ("Ancona", "Marche"),
    ("Aosta", "Valle d'Aosta"), ("Arezzo", "Toscana"), ("Ascoli Piceno", "Marche"),
    ("Asti", "Piemonte"), ("Avellino", "Campania"), ("Bari", "Puglia"),
    ("Barletta", "Puglia"), ("Belluno", "Veneto"), ("Benevento", "Campania"),
    ("Bergamo", "Lombardia"), ("Biella", "Piemonte"), ("Bologna", "Emilia-Romagna"),
    ("Bolzano", "Trentino-Alto Adige"), ("Brescia", "Lombardia"), ("Brindisi", "Puglia"),
    ("Cagliari", "Sardegna"), ("Caltanissetta", "Sicilia"), ("Campobasso", "Molise"),
    ("Caserta", "Campania"), ("Catania", "Sicilia"), ("Catanzaro", "Calabria"),
    ("Chieti", "Abruzzo"), ("Como", "Lombardia"), ("Cosenza", "Calabria"),
    ("Cremona", "Lombardia"), ("Crotone", "Calabria"), ("Cuneo", "Piemonte"),
    ("Enna", "Sicilia"), ("Ferrara", "Emilia-Romagna"), ("Firenze", "Toscana"),
    ("Foggia", "Puglia"), ("Forlì", "Emilia-Romagna"), ("Forlì-Cesena", "Emilia-Romagna"),
    ("Frosinone", "Lazio"), ("Genova", "Liguria"), ("Gorizia", "Friuli-Venezia Giulia"),
    ("Grosseto", "Toscana"), ("Imperia", "Liguria"), ("Isernia", "Molise"),
    ("L'Aquila", "Abruzzo"), ("La Spezia", "Liguria"), ("Latina", "Lazio"),
    ("Lecce", "Puglia"), ("Lecco", "Lombardia"), ("Livorno", "Toscana"),
    ("Lodi", "Lombardia"), ("Lucca", "Toscana"), ("Macerata", "Marche"),
    ("Mantova", "Lombardia"), ("Massa-Carrara", "Toscana"), ("Matera", "Basilicata"),
    ("Messina", "Sicilia"), ("Milano", "Lombardia"), ("Modena", "Emilia-Romagna"),
    ("Monza", "Lombardia"), ("Monza-Brianza", "Lombardia"), ("Napoli", "Campania"),
    ("Novara", "Piemonte"), ("Nuoro", "Sardegna"), ("Oristano", "Sardegna"),
    ("Padova", "Veneto"), ("Palermo", "Sicilia"), ("Parma", "Emilia-Romagna"),
    ("Pavia", "Lombardia"), ("Perugia", "Umbria"), ("Pesaro", "Marche"),
    ("Pesaro-Urbino", "Marche"), ("Pescara", "Abruzzo"), ("Piacenza", "Emilia-Romagna"),
    ("Pisa", "Toscana"), ("Pistoia", "Toscana"), ("Pordenone", "Friuli-Venezia Giulia"),
    ("Potenza", "Basilicata"), ("Prato", "Toscana"), ("Ragusa", "Sicilia"),
    ("Ravenna", "Emilia-Romagna"), ("Reggio Calabria", "Calabria"),
    ("Reggio Emilia", "Emilia-Romagna"), ("Rieti", "Lazio"), ("Rimini", "Emilia-Romagna"),
    ("Roma", "Lazio"), ("Rovigo", "Veneto"), ("Salerno", "Campania"),
    ("Sassari", "Sardegna"), ("Savona", "Liguria"), ("Siena", "Toscana"),
    ("Siracusa", "Sicilia"), ("Sondrio", "Lombardia"), ("Sud Sardegna", "Sardegna"),
    ("Taranto", "Puglia"), ("Teramo", "Abruzzo"), ("Terni", "Umbria"),
    ("Torino", "Piemonte"), ("Trapani", "Sicilia"), ("Trento", "Trentino-Alto Adige"),
    ("Treviso", "Veneto"), ("Trieste", "Friuli-Venezia Giulia"),
    ("Udine", "Friuli-Venezia Giulia"), ("Varese", "Lombardia"),
    ("Venezia", "Veneto"), ("Verona", "Veneto"), ("Vercelli", "Piemonte"),
    ("Vibo Valentia", "Calabria"), ("Vicenza", "Veneto"), ("Viterbo", "Lazio"),
]

# Comuni ricorrenti nei titoli: alias -> ("Provincia", "Regione")
ALIAS_COMUNI = {
    "casinalbo": ("Modena", "Emilia-Romagna"),
    "eraclea": ("Venezia", "Veneto"),
    "treia": ("Macerata", "Marche"),
    "polesine": ("Parma", "Emilia-Romagna"),
    "petrignano": ("Perugia", "Umbria"),
    "bivona": ("Agrigento", "Sicilia"),
    "santo stefano quisquina": ("Agrigento", "Sicilia"),
    "origgio": ("Varese", "Lombardia"),
}

# Comuni ricorrenti nella cronaca degli infortuni (capoluoghi e comuni citati
# spesso nei titoli). Servono per l'estrazione del luogo e per il confronto
# "stesso comune" nella deduplicazione: senza questo dizionario i titoli che
# citano solo il comune ("morto a Caivano", "tragedia a Faenza") non si
# accorpan perché il comune non è una provincia.
COMUNI_NOTI = {
    "caivano": ("Napoli", "Campania"),
    "faenza": ("Ravenna", "Emilia-Romagna"),
    "rimini": ("Rimini", "Emilia-Romagna"),
    "palagonia": ("Catania", "Sicilia"),
    "gallese": ("Viterbo", "Lazio"),
    "filago": ("Bergamo", "Lombardia"),
    "ornago": ("Monza-Brianza", "Lombardia"),
    "robbecco sul naviglio": ("Milano", "Lombardia"),
    "castelfiorentino": ("Firenze", "Toscana"),
    "borgo valsugana": ("Trento", "Trentino-Alto Adige"),
    "aponte san nicolò": ("Padova", "Veneto"),
    "borso del grappa": ("Treviso", "Veneto"),
    "castellammare": ("Napoli", "Campania"),
    "prata principato ultra": ("Avellino", "Campania"),
    "apollosa": ("Benevento", "Campania"),
    "frascineto": ("Cosenza", "Calabria"),
    "sant'agostino": ("Pistoia", "Toscana"),
    "rocco": ("Milano", "Lombardia"),
    "pistoia": ("Pistoia", "Toscana"),
    "sapri": ("Salerno", "Campania"),
    "zevio": ("Verona", "Veneto"),
    "altavilla vicentina": ("Vicenza", "Veneto"),
    "san giovanni in persiceto": ("Bologna", "Emilia-Romagna"),
    # Entità-luogo ricorrenti nella cronaca: non sono comuni, ma identificano
    # un luogo preciso anche senza citare la città. Servono al confronto evento:
    # "Fincantieri" e "cantiere del porto" nella stessa finestra temporale
    # indicano lo stesso fatto anche se il titolo non dice "Ancona".
    "fincantieri": ("Ancona", "Marche"),
    "cantiere del porto": ("Ancona", "Marche"),
    "cantiere navale": ("Ancona", "Marche"),
    "al porto": ("Ancona", "Marche"),
    "del porto": ("Ancona", "Marche"),
    # Grandi cantieri e opere identificate dal nome proprio: nel titolo
    # sostituiscono il comune ("muore nel cantiere Citywave", "crollo al
    # CityLife") e la testata spesso non ripete "Milano". Senza registrarli
    # come luoghi, dieci articoli sullo stesso morto restano dieci eventi
    # distinti nei KPI. Effetto misurato il 2026-12-10: cantiere CityLife,
    # 11 articoli contati come 11 eventi (un solo morto).
    "citylife": ("Milano", "Lombardia"),
    "city life": ("Milano", "Lombardia"),
    "citywave": ("Milano", "Lombardia"),
    "city wave": ("Milano", "Lombardia"),
    "citilyfe": ("Milano", "Lombardia"),
    # Comune di Cene (Bergamo): tre schede del 12-13 dicembre 2026 restavano
    # senza luogo e una finiva a Roma/Lazio per il "roma" dentro "retromarcia".
    "cene": ("Bergamo", "Lombardia"),
    # Comuni che ritornano nei titoli di cronaca e che il dizionario non
    # conosceva. Aggiunti con la provincia verificata, non dedotta.
    "sarezzo": ("Brescia", "Lombardia"),
    "fiano romano": ("Roma", "Lazio"),
    "galatina": ("Lecce", "Puglia"),
    "cannara": ("Perugia", "Umbria"),
    "arcore": ("Monza-Brianza", "Lombardia"),
    "san gennaro vesuviano": ("Napoli", "Campania"),
    "sgurgola": ("Frosinone", "Lazio"),
    # Comuni che sembrano nomi di persona ("Termini Imerese", "San Severo"):
    # senza questa voce victim_names li legge come vittime e la regola "stesso
    # nome = stesso evento" fonde due morti diversi nello stesso paese.
    "termini imerese": ("Palermo", "Sicilia"),
    "san severo": ("Foggia", "Puglia"),
    "civita castellana": ("Viterbo", "Lazio"),
    "porto sant'elpidio": ("Fermo", "Marche"),
    "mazara del vallo": ("Trapani", "Sicilia"),
    # Aggettivi geografici che nei titoli sostituiscono il nome della città
    # ("nel Bresciano", "il Veneziano", "casertano"). Con il confine di parola
    # non sono più presi per sottostringa: vanno elencati.
    "bresciano": ("Brescia", "Lombardia"),
    "veneziano": ("Venezia", "Veneto"),
    "lodigiano": ("Lodi", "Lombardia"),
    "casertano": ("Caserta", "Campania"),
    "ferrarese": ("Ferrara", "Emilia-Romagna"),
    "pesarese": ("Pesaro-Urbino", "Marche"),
    "aretino": ("Arezzo", "Toscana"),
    "senese": ("Siena", "Toscana"),
    "bergamasco": ("Bergamo", "Lombardia"),
    "comasco": ("Como", "Lombardia"),
    "pavese": ("Pavia", "Lombardia"),
    "cremonese": ("Cremona", "Lombardia"),
    "mantovano": ("Mantova", "Lombardia"),
    "brianzolo": ("Monza-Brianza", "Lombardia"),
    "torinese": ("Torino", "Piemonte"),
    "biellese": ("Biella", "Piemonte"),
    "vercellese": ("Vercelli", "Piemonte"),
    "novarese": ("Novara", "Piemonte"),
    "alessandrino": ("Alessandria", "Piemonte"),
    "cuneese": ("Cuneo", "Piemonte"),
    "genovese": ("Genova", "Liguria"),
    "savonese": ("Savona", "Liguria"),
    "imperiese": ("Imperia", "Liguria"),
    "bolognese": ("Bologna", "Emilia-Romagna"),
    "modenese": ("Modena", "Emilia-Romagna"),
    "parmense": ("Parma", "Emilia-Romagna"),
    "piacentino": ("Piacenza", "Emilia-Romagna"),
    "ravennate": ("Ravenna", "Emilia-Romagna"),
    "riminese": ("Rimini", "Emilia-Romagna"),
    "padovano": ("Padova", "Veneto"),
    "trevisano": ("Treviso", "Veneto"),
    "veronese": ("Verona", "Veneto"),
    "vicentino": ("Vicenza", "Veneto"),
    "rodigino": ("Rovigo", "Veneto"),
    "bellunese": ("Belluno", "Veneto"),
    "fiorentino": ("Firenze", "Toscana"),
    "pisano": ("Pisa", "Toscana"),
    "livornese": ("Livorno", "Toscana"),
    "lucchese": ("Lucca", "Toscana"),
    "grossetano": ("Grosseto", "Toscana"),
    "pistorese": ("Pistoia", "Toscana"),
    "perugino": ("Perugia", "Umbria"),
    "ternano": ("Terni", "Umbria"),
    "anconetano": ("Ancona", "Marche"),
    "maceratese": ("Macerata", "Marche"),
    "ascolano": ("Ascoli Piceno", "Marche"),
    "pesaro": ("Pesaro-Urbino", "Marche"),
    "chietino": ("Chieti", "Abruzzo"),
    "pescarese": ("Pescara", "Abruzzo"),
    "teramano": ("Teramo", "Abruzzo"),
    "frosinone": ("Frosinone", "Lazio"),
    "napoletano": ("Napoli", "Campania"),
    "salernitano": ("Salerno", "Campania"),
    "avellinese": ("Avellino", "Campania"),
    "beneventano": ("Benevento", "Campania"),
    "foggiano": ("Foggia", "Puglia"),
    "barese": ("Bari", "Puglia"),
    "tarantino": ("Taranto", "Puglia"),
    "brindisino": ("Brindisi", "Puglia"),
    "lecce": ("Lecce", "Puglia"),
    "cosentino": ("Cosenza", "Calabria"),
    "catanzarese": ("Catanzaro", "Calabria"),
    "crotone": ("Crotone", "Calabria"),
    "vibonese": ("Vibo Valentia", "Calabria"),
    "palermitano": ("Palermo", "Sicilia"),
    "catania": ("Catania", "Sicilia"),
    "messinese": ("Messina", "Sicilia"),
    "siracusano": ("Siracusa", "Sicilia"),
    "trapanese": ("Trapani", "Sicilia"),
    "agrigentino": ("Agrigento", "Sicilia"),
    "cagliaritano": ("Cagliari", "Sardegna"),
    "sassarese": ("Sassari", "Sardegna"),
    "nuorese": ("Nuoro", "Sardegna"),
    "oristanese": ("Oristano", "Sardegna"),
    "vco": ("Verbano-Cusio-Ossola", "Piemonte"),
    "verbano": ("Verbano-Cusio-Ossola", "Piemonte"),
}

# Unisce i due dizionari per la ricerca luogo: prima i comuni (più specifici),
# poi le province. L'ordine conta: "Rimini" è sia comune che provincia, ma il
# comune è più specifico e ha lo stesso risultato.
LUOGHI_ORDINATI = sorted(
    [(nome, prov, reg) for nome, (prov, reg) in COMUNI_NOTI.items()]
    + [(nome.lower(), prov, reg) for nome, (prov, reg) in ALIAS_COMUNI.items()]
    + [(prov.lower(), prov, reg) for prov, reg in PROVINCE],
    key=lambda x: -len(x[0]),
)

# Alcune testate non riportano il luogo nel titolo, ma lo rendono evidente
# nel nome della fonte. Serve come informazione ausiliaria per la deduplica.
SOURCE_PLACES = {
    "agrigento": "agrigento",
    "agrigentonotizie": "agrigento",
    "agrigentooggi": "agrigento",
    "sciacca": "agrigento",
    "corrieredisciacca": "agrigento",
    "trapanioggi": "agrigento",
}

REGIONI_NOMI = [
    "Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna",
    "Friuli-Venezia Giulia", "Lazio", "Liguria", "Lombardia", "Marche",
    "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana",
    "Trentino-Alto Adige", "Trentino", "Umbria", "Valle d'Aosta", "Veneto",
]

# L'Osservatorio racconta gli infortuni sul lavoro IN ITALIA. Google News
# restituisce anche cronaca estera ("17 operai morti in Turchia"), che in un
# contatore nazionale è rumore: gonfia i KPI e falsa la lettura del fenomeno.
# Regola: un titolo che cita un paese estero e non contiene alcun luogo
# italiano viene scartato. Se il luogo italiano c'è, l'articolo resta: può
# essere un lavoratore italiano morto all'estero o una notizia con contesto
# italiano.
PAESI_ESTERI = [
    "Turchia", "Belgio", "Austria", "Francia", "Germania", "Spagna",
    "Portogallo", "Grecia", "Croazia", "Slovenia", "Svizzera", "Polonia",
    "Romania", "Bulgaria", "Ungheria", "Cechia", "Repubblica Ceca",
    "Slovacchia", "Serbia", "Albania", "Moldavia", "Ucraina", "Russia",
    "Olanda", "Paesi Bassi", "Lussemburgo", "Danimarca", "Svezia",
    "Norvegia", "Finlandia", "Islanda", "Irlanda", "Inghilterra",
    "Scozia", "Galles", "Regno Unito", "Stati Uniti", "USA", "Canada",
    "Messico", "Brasile", "Argentina", "Cile", "Perù", "Colombia",
    "Venezuela", "Marocco", "Tunisia", "Algeria", "Libia", "Egitto",
    "Nigeria", "Ghana", "Kenya", "Etiopia", "Somalia", "Sudafrica",
    "Israele", "Palestina", "Gaza", "Libano", "Siria", "Iraq", "Iran",
    "Arabia Saudita", "Emirati", "Qatar", "Kuwait", "Afghanistan",
    "Pakistan", "India", "Bangladesh", "Nepal", "Sri Lanka", "Cina",
    "Giappone", "Corea", "Thailandia", "Vietnam", "Malesia", "Indonesia",
    "Filippine", "Australia", "Nuova Zelanda", "Kazakistan", "Uzbekistan",
    "Georgia", "Armenia", "Azerbaigian", "Cipro", "Malta",
]


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def luogo_italiano(item: dict) -> bool:
    """True se il titolo (o la localizzazione estratta) indica un luogo italiano."""
    if item.get("provincia") or item.get("regione"):
        return True
    tl = normalize_place(item.get("titolo", ""))
    for prov, reg in PROVINCE:
        if len(prov) >= 4 and re.search(rf"(?<![a-z]){re.escape(normalize_place(prov))}(?![a-z])", tl):
            return True
        if re.search(rf"(?<![a-z]){re.escape(normalize_place(reg))}(?![a-z])", tl):
            return True
    for nome, _, _ in LUOGHI_ORDINATI:
        nn = normalize_place(nome)
        if len(nn) >= 4 and re.search(rf"(?<![a-z]){re.escape(nn)}(?![a-z])", tl):
            return True
    return False


def cita_paese_estero(item: dict) -> bool:
    """True se il titolo cita un paese estero."""
    tl = normalize_place(item.get("titolo", ""))
    for paese in PAESI_ESTERI:
        pn = normalize_place(paese)
        if len(pn) < 3:
            continue
        if re.search(rf"(?<![a-z]){re.escape(pn)}(?![a-z])", tl):
            return True
    return False


def fetch_rss(query: str, when: str = "30d") -> list[dict]:
    q = urllib.parse.quote(query)
    url = (
        f"https://news.google.com/rss/search?q={q}"
        f"+when:{when}&hl=it&gl=IT&ceid=IT:it"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        xml_content = resp.read()
    root = ET.fromstring(xml_content)
    items = []
    for it in root.findall(".//item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        pub = (it.findtext("pubDate") or "").strip()
        source = it.findtext("source") or ""
        if not title or not link:
            continue
        # Google News mette la fonte nel titolo: "Titolo - Fonte"
        clean = title
        src = source.strip()
        if " - " in clean:
            parts = clean.rsplit(" - ", 1)
            if src and parts[-1].strip() == src:
                clean = parts[0].strip()
            elif src:
                clean = parts[0].strip()
        items.append({
            "titolo": clean,
            "fonte": src or "Cronaca",
            "link": link,
            "data": pub,
        })
    return items


def classify(titolo: str) -> str:
    t = titolo.lower()
    if any(k in t for k in ("mort", "decedut", "muore", "muoiono", "perde la vita", "uccis", "strage")):
        return "mortale"
    if any(k in t for k in ("grav", "prognosi riservata", "rianimazion", "eliambulanza", "intubat", "amputazion")):
        return "grave"
    return "altro"


# Marker di articoli che riportano numeri di periodo (report, bilanci, analisi)
# e non descrivono un singolo evento di cronaca. Distinguere i due piani evita
# che la timeline della cronaca venga inquinata da statistiche tipo "Inail,
# 498 morti in 8 mesi" o "15 decessi nel semestre".
REPORT_MARKERS = [
    "inail", "denunce", "dati", "istat", "eurostat",
    "primi 8 mesi", "primi otto mesi",
    "primi 7 mesi", "primi sette mesi", "primi sei mesi", "primo semestre",
    "primi 9 mesi", "primi nove mesi", "bilancio", "rapporto", "studio",
    "aumentano", "aumentati", "aumentate", "in aumento", "denunce in",
    "decessi", "rischio", "analisi", "classifica", "percentuale",
    "crescita", "calo", "calano", "record negativo", "media giornaliera",
    "morti in", "morti sul lavoro in",
    # Titoli di bilancio regionale/periodo come "Lavoro Abruzzo: meno morti ma
    # più infortuni. Terza regione in Italia per malattie professionali"
    "meno morti", "più infortuni", "malattie professionali",
    "giornata nazionale", "regione in italia",
    # Variazioni di tasso su base pluriennale: "Morti sul lavoro, cinque
    # centesimi in meno in sette anni". Sono confronti di periodo, non fatti
    # di cronaca, ma senza questi marker finivano nei KPI come eventi mortali
    # (verificato il 2026-12-10 su due articoli dello stesso giorno).
    "centesimi in meno", "centesimi in più", "ogni centomila occupati",
    "in sette anni", "negli ultimi sette anni",
]


def classify_tipo(titolo: str, fonte: str = "") -> str:
    """'evento' per la cronaca di un singolo fatto, 'report' per dati di periodo."""
    text = f"{titolo} {fonte}".lower()
    # Segnali forti di report: percentuali o numeri di periodo con andamento
    if any(m in text for m in REPORT_MARKERS):
        return "report"
    # Fallback: titoli con "%" o "+xx%" sono quasi sempre statistiche
    if "%" in text or "+8" in text or "+9" in text or "+10" in text:
        return "report"
    # Bilanci con numeri di periodo: "18 morti e oltre 10mila infortuni in un
    # anno", "15 morti sul lavoro in sette mesi", "un infortunio ogni mezz'ora",
    # "701 morti nel 2026". Un numero vicino a morti/infortuni/decessi più un
    # periodo esplicito è quasi sempre un quadro statistico, non un singolo
    # fatto imminente.
    if re.search(r"\d[\d.'\u202f]*\s*(?:morti?|infortuni?|decessi|denunce|vittime)\b", text) and re.search(
        r"(?:in un anno|all'anno|nel \d{4}|in \w+ mesi|in \d+ giorni|nel semestre|nel trimestre|ogni \w+)", text
    ):
        return "report"
    return "evento"


# Approfondimenti tematici, cerimonie e conseguenze: l'articolo parla del
# tema (numeri, prevenzione, appelli, processi, commemorazioni) senza
# raccontare un singolo fatto di cronaca. Non va in 'mortale'/'grave' anche
# se il titolo cita 'morti' o 'infortuni'.
#
# Marker FORTI: l'articolo è inequivocabilmente un approfondimento, anche se
# il titolo descrive una dinamica nel riferirsi alla vittima
# ("In otto rischiano il processo per l'operaio morto folgorato..." → analisi).
ANALISI_FORTE_MARKERS = (
    "rischiano il processo", "rischiano un processo", "rinvio a giudizio",
    "processo per la morte", "processo per l'operaio", "processo per il",
    "chiesto il processo", "chiede il processo", "condannat", "assolt",
    "commemorazion", "a un anno dalla", "anniversario", "giornata della memoria",
)

# Marker DEBOLI: approfondimento solo se il titolo non racconta anche la
# dinamica del fatto ("Operaio travolto e ucciso in A14, scatta lo sciopero
# proclamato dalla Cgil" resta un fatto mortale perché 'travolto' è la
# dinamica; "L'appello alle istituzioni" senza dinamica è un approfondimento).
ANALISI_DEBOLI_MARKERS = (
    "appello", "la sicurezza è un diritto", "cerimonia", "convegno",
    "iniziativa", "manifestazione", "basta morti", "basta stragi",
    "processo", "arrest", "indagini", "inchiesta", "sciopero",
    "cgil", "sindacat", "lutto", "cordoglio", "ricordo", "chi era",
    "funerali", "funerale", "prevenzione", "anmil", "proposta",
)


def classify_categoria(titolo: str, tipo: str) -> str:
    """Categoria pubblica della notizia: fatto (mortale/grave) o analisi.

    Regola (v6, 14/10/2026): il tag riflette la NATURA DELL'ARTICOLO, non
    la data di pubblicazione.
    - 'mortale' o 'grave' per gli articoli che RACCONTANO un fatto di cronaca
      (l'esito deriva da classify: morte, amputazione, prognosi riservata…)
      e il tag è stabile nel tempo;
    - 'analisi' per gli approfondimenti: bilanci di periodo e dati (tipo
      report), appelli, cerimonie, processi, commemorazioni e discorsi sul
      tema che non raccontano un singolo evento, anche quando citano
      'mortali' o 'gravi' nel titolo.
    """
    t = titolo.lower()
    if tipo != "evento":
        return "analisi"
    # Approfondimento tematico/giudiziario/commemorativo inequivocabile
    if any(m in t for m in ANALISI_FORTE_MARKERS):
        return "analisi"
    # Approfondimento probabile: il racconto del fatto vince solo se nel
    # titolo c'è la dinamica dell'evento (caduta, esplosione, schiacciamento)
    if any(m in t for m in ANALISI_DEBOLI_MARKERS) and not semantic_dinamica(titolo):
        return "analisi"
    return classify(titolo)


# Il punteggio è un filtro prudenziale, non una classificazione ufficiale.
# Il titolo RSS è spesso l'unico testo disponibile, quindi i segnali negativi
# devono prevalere sui termini generici come "grave" o "infortunio".
WORK_TERMS = {
    "operaio", "operaia", "operai", "lavoratore", "lavoratrice", "lavoratori",
    "cantiere", "azienda", "impresa", "ditta", "datore", "dipendente",
    "muratore", "carpentiere", "edile", "capannone", "fabbrica", "officina",
    "stabilimento", "ponteggio", "impalcatura", "macchinario", "muletto",
    "gru", "escavatore", "trattore", "tetto", "lavorando", "lavorava",
    "lavoro", "sul lavoro", "in azienda", "durante il turno",
}
EVENT_TERMS = {
    # Non è una tassonomia chiusa: questi segnali aumentano la fiducia, ma
    # l'assenza di uno di essi non esclude l'articolo. Le dinamiche reali
    # possono essere molto più numerose e il titolo RSS può usare sinonimi.
    "caduto", "caduta", "cadde", "scivolato", "scivolata", "precipitato", "precipita",
    "crollo", "crollato", "crollata", "cedimento", "sprofondato", "travolto", "travolta",
    "travolge", "investito", "investita", "schiacciato", "schiacciata", "schiacciamento",
    "folgorato", "folgorata", "elettrocuzione", "ustionato", "ustionata", "bruciato",
    "esplosione", "incendio", "fumo", "intossicato", "intossicata", "avvelenato",
    "annegato", "annegata", "soffocato", "asfissiato", "sepolto", "sepolta", "sommerso",
    "ribaltato", "ribaltata", "amputazione", "ferito", "ferita", "ferito grave",
    "malore", "colto da malore", "perde i sensi", "ustione", "lesione", "trauma",
    "incidente", "sinistro", "scontro", "urto", "morto", "morta", "morti", "muore",
    "deceduto", "deceduta", "decesso", "perde la vita", "ucciso", "uccisa",
}
SPORT_TERMS = {
    "basket", "calcio", "tennis", "pallavolo", "rugby", "sport", "atleta",
    "giocatore", "giocatrice", "partita", "stagione", "olimpico", "olimpiadi",
    "sciatore", "ciclista", "pilota", "motogp", "formula 1", "pugile",
    "kartodromo", "pista", "gara", "campionato", "allenamento",
}
ROAD_NONWORK_TERMS = {
    "incidente stradale", "scontro stradale", "schianto stradale", "auto", "automobile",
    "motocicletta", "moto", "scooter", "pedone", "statale", "autostrada",
}
NON_PROFESSIONAL_TERMS = {
    "casa", "domestico", "domestica", "tempo libero", "vacanza", "escursione",
    "spiaggia", "piscina", "scivolo", "parco giochi",
}


def _contains(text: str, terms: set[str]) -> set[str]:
    return {term for term in terms if term in text}


def work_accident_score(titolo: str, fonte: str = "") -> tuple[int, list[str]]:
    """Calcola un punteggio spiegabile di pertinenza al lavoro, 0-100."""
    text = f"{titolo} {fonte}".lower()
    score = 0
    reasons: list[str] = []
    work = _contains(text, WORK_TERMS)
    events = _contains(text, EVENT_TERMS)
    sports = _contains(text, SPORT_TERMS)
    road = _contains(text, ROAD_NONWORK_TERMS)
    non_professional = _contains(text, NON_PROFESSIONAL_TERMS)

    if work:
        score += min(42, 14 * len(work))
        reasons.append("contesto lavorativo")
    if events:
        score += min(25, 10 * len(events))
        reasons.append("evento/infortunio")
    if any(term in text for term in ("mort", "decedut", "muore", "perde la vita", "uccis")):
        score += 18
        reasons.append("esito mortale")
    elif any(term in text for term in ("grav", "ospedale", "prognosi", "rianimazione", "ambulanza")):
        score += 10
        reasons.append("conseguenza grave")
    if any(prov.lower() in text for prov, _ in PROVINCE) or any(reg.lower() in text for reg in REGIONI_NOMI):
        score += 5
        reasons.append("localizzazione geografica")

    if sports:
        score -= 75
        reasons.append("esclusione sport")
    if road and not work:
        score -= 35
        reasons.append("incidente stradale non lavorativo")
    if non_professional and not work:
        score -= 35
        reasons.append("evento non professionale")

    return max(0, min(100, score)), reasons


def is_itinere(titolo: str) -> bool:
    t = titolo.lower()
    return any(k in t for k in (
        "in itinere",
        "casa-lavoro",
        "casa lavoro",
        "tragitto casa-lavoro",
        "percorso casa-lavoro",
        "andando al lavoro",
        "si recava al lavoro",
        "si stava recando al lavoro",
        "mentre andava al lavoro",
        "mentre vanno al lavoro",
        "mentre andavano al lavoro",
        "diretta al lavoro",
        "diretto al lavoro",
        "di ritorno dal lavoro",
        "di ritorno a casa dal lavoro",
        "uscendo dal lavoro",
        "dopo il turno",
        "al termine del turno",
    ))


def _contiene_luogo(testo: str, nome: str) -> bool:
    """True se il nome compare nel testo come parola intera.

    Prima il confronto era una sottostringa semplice: "roma" sta dentro
    "retromarcia", e "operaio investito a Cene" veniva assegnato a Roma/Lazio.
    Il confine di parola (a-z) evita il caso e lascia intatti i nomi composti
    ("Reggio Emilia", "Friuli-Venezia Giulia" non hanno lettere accanto).
    """
    n = nome.lower().strip()
    if not n:
        return False
    return re.search(rf"(?<![a-z]){re.escape(n)}(?![a-z])", testo) is not None


def estrai_luogo(titolo: str) -> tuple[str | None, str | None]:
    """Best-effort: restituisce (provincia, regione) dal titolo, o (None, None)."""
    tl = titolo.lower()

    # 1) pattern esplicito "in provincia di X"
    m = re.search(r"in provincia di ([a-zà-ù' ]{2,45})", tl)
    if m:
        nome = m.group(1).strip()
        for prov, reg in PROVINCE:
            if prov.lower() == nome or prov.lower().startswith(nome):
                return prov, reg

    # 2) comuni noti (alias + dizionario comuni ricorrenti)
    # "cene" è anche il plurale di cena: vale solo con l'iniziale maiuscola,
    # come si scrive il comune di Bergamo. Senza questa guardia un titolo su
    # una cena aziendale finirebbe in Lombardia.
    for nome, prov, reg in LUOGHI_ORDINATI:
        if nome == "cene" and not re.search(r"\bCene\b", titolo):
            continue
        if _contiene_luogo(tl, nome):
            return prov, reg

    # 3) regione citata
    for reg in REGIONI_NOMI:
        if _contiene_luogo(tl, reg):
            # "Trentino" da solo è la provincia autonoma di Trento, ma nel
            # filtro è la regione: tenerlo come etichetta a sé creava due voci
            # ("Trentino" e "Trentino-Alto Adige") per lo stesso territorio.
            if reg == "Trentino":
                return None, "Trentino-Alto Adige"
            # migliora con la provincia se presente nel titolo
            for prov, preg in PROVINCE:
                if preg == reg and len(prov) > 4 and _contiene_luogo(tl, prov):
                    return prov, reg
            return None, reg

    # 4) provincia citata (vince la più lunga, evita falsi positivi corti)
    best = None
    for prov, reg in PROVINCE:
        # Soglia a 4 per coprire i capoluoghi corti (Roma, Pisa, Enna, Como,
        # Bari, Asti). "Lodi" è esclusa perché coincide con un sostantivo
        # comune (plurale di lode) e genera falsi positivi.
        if len(prov) < 4 or prov.lower() == "lodi":
            continue
        if _contiene_luogo(tl, prov):
            if best is None or len(prov) > len(best[0]):
                best = (prov, reg)
    if best:
        return best

    return None, None


def news_datetime(item: dict) -> datetime:
    """Converte pubDate RSS in una data confrontabile, con fallback stabile."""
    try:
        dt = parsedate_to_datetime(item.get("data", ""))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except (TypeError, ValueError, OverflowError):
        return datetime.min.replace(tzinfo=timezone.utc)


def giorni_copertura(date_arch: list[datetime]) -> int:
    """Giorni di calendario coperti, estremi inclusi.

    Il calcolo sui timestamp sottrae un giorno quando il primo articolo e'
    pubblicato dopo mezzanotte e l'ultimo prima: 15/09-14/12 sono 91 giorni,
    non 90. Il conteggio deve usare le date, non gli istanti.
    """
    if not date_arch:
        return 0
    return (date_arch[-1].date() - date_arch[0].date()).days + 1


EVENT_STOPWORDS = {
    "incidente", "infortunio", "infortuni", "lavoro", "operaio", "operaia",
    "operai", "lavoratore", "lavoratrice", "lavoratori", "morto", "morta",
    "morti", "morte", "muore", "muoiono", "deceduto", "deceduta", "tragedia",
    "grave", "gravissimo", "gravissima", "ferito", "ferita", "feriti", "ferite",
    "cantiere", "azienda", "ditta", "impresa", "edile", "soccorso", "soccorso",
    "sicurezza", "sindacati", "controlli", "carabinieri", "vigili", "fuoco",
    "polizia", "sanita", "san", "ospedale", "ospedali", "cronaca", "oggi",
    "ieri", "titolare", "carpentiere", "muratore", "giovane", "uomo", "donna",
    "anni", "anno", "sul", "sulla", "sullo", "nel", "nella", "della", "delle",
    "degli", "dell", "del", "di", "da", "un", "una", "uno", "il", "lo", "la",
    "i", "gli", "e", "ed", "a", "al", "alla", "con", "per", "che", "chi", "si",
}

EVENT_ANCHORS = {
    "muro", "parete", "soletta", "blocco", "cemento", "escavatore", "ponteggio",
    "ponteggi", "tetto", "tetti", "volo", "precipita", "precipitato", "folgorato",
    "folgorata", "bancale", "capannone", "macchinario", "macchina", "trattore",
    "impalcatura", "gru", "terrapieno", "crollo", "crolla", "crollato", "crollata",
    "sbriciola", "sbriciolato", "schiacciato", "schiacciata", "travolge", "travolto",
    "travolta", "caduto", "caduta", "cadde", "amputazione", "ribaltato", "ribaltata",
}

FOLLOWUP_MARKERS = {
    "lutto", "cordoglio", "ricordo", "chi era", "sindacati", "sicurezza",
    "controlli", "funerali", "funerale", "comune", "cittadino", "autopsia",
    # Seguito giudiziario o investigativo dello stesso fatto: l'articolo del
    # giorno dopo non ripete eta' o dinamica ("sequestrata l'autocisterna,
    # si indaga sulle cause"), quindi senza questi marcatori restava un
    # evento separato (Baveno, 24-25 ottobre).
    "sequestr", "si indaga",
}


def normalized_tokens(text: str) -> set[str]:
    """Token normalizzati, utili per confrontare titoli di fonti diverse."""
    ascii_text = unicodedata.normalize("NFKD", text.lower()).encode("ascii", "ignore").decode()
    return set(re.findall(r"[a-z0-9]{3,}", ascii_text))


def event_tokens(item: dict) -> set[str]:
    return normalized_tokens(item.get("titolo", "")) - EVENT_STOPWORDS


def event_anchors(item: dict) -> set[str]:
    tokens = event_tokens(item)
    anchors = set()
    for token in tokens:
        if token in EVENT_ANCHORS:
            anchors.add(token)
        elif token.startswith(("croll", "sbriciol", "schiacci", "travolg", "precipit", "folgor", "cadut")):
            anchors.add(token[:6])
    return anchors


def _titolo_senza_dettagli(item: dict) -> bool:
    """Vero se il titolo non aggiunge nulla oltre al comune.

    "INCIDENTE MORTALE SUL LAVORO A BAVENO" non dice eta', nome, dinamica ne'
    oggetto: e' un titolo di testata che va agganciato all'unico evento del
    giorno in quel comune. Un titolo con un dettaglio (tetto, macchinario,
    eta') non e' generico e non gode di questa scorciatoia.
    """
    f = _feat(item)
    if f["eta"] or f["nomi"] or f["dyn"]:
        return False
    if f["anchors"] or f["opere"]:
        return False
    residui = f["tokens"] - localita_non_nota(item) - (f["places"] | f["regione"])
    return not (residui - PAROLE_GENERICHE_TITOLO)


def is_followup(item: dict) -> bool:
    titolo = item.get("titolo", "").lower()
    return any(marker in titolo for marker in FOLLOWUP_MARKERS)


AGE_PATTERN = re.compile(r"\b(\d{1,3})\s*(?:anni|enne|enne)\b")
# "due operai di 40 e 51 anni", "vittime di 40, 51 anni": la lista va letta
# tutta, altrimenti il titolo sembra citare solo l'ultima eta' e due vittime
# dello stesso fatto risultano due eventi diversi.
AGE_LIST_PATTERN = re.compile(r"\b((?:\d{1,3}\s*(?:e|ed|,)\s*)+\d{1,3})\s*anni\b")

def victim_age(titolo: str) -> set[int]:
    """Età della vittima quando il titolo la riporta ('operaio di 52 anni', '52enne').

    L'età è un identificatore quasi univoco quanto il nome: due articoli che
    citano la stessa età nello stesso luogo e nello stesso giorno descrivono
    quasi certamente la stessa persona. Età fuori range (0 o >110) scartate.
    """
    out = set()
    for m in AGE_PATTERN.finditer(titolo):
        try:
            eta = int(m.group(1))
        except ValueError:
            continue
        if 10 <= eta <= 110:
            out.add(eta)
    for m in AGE_LIST_PATTERN.finditer(titolo):
        for pezzo in re.findall(r"\d{1,3}", m.group(1)):
            eta = int(pezzo)
            if 10 <= eta <= 110:
                out.add(eta)
    return out


def title_similarity(a: str, b: str) -> float:
    """Coefficiente Dice sui token significativi (stopword escluse).

    Cattura le parafrasi delle testate: 'Muore operaio schiacciato a Caivano'
    vs 'Caivano, operaio schiacciato dal muro: muore in ospedale' hanno quasi
    gli stessi token evento pur non essendo titoli identici.
    """
    ta = event_tokens({"titolo": a})
    tb = event_tokens({"titolo": b})
    if not ta or not tb:
        return 0.0
    inter = len(ta & tb)
    return 2 * inter / (len(ta) + len(tb))


# Nomi propri: pattern "Nome Cognome" nel titolo. È la chiave più forte per
# accorpare articoli dello stesso evento (la vittima è univoca), anche quando
# titoli e testate cambiano completamente.
NAME_PATTERN = re.compile(
    r"\b([A-ZÀ-Ž][a-zà-ž]+)\s+([A-ZÀ-Ž][a-zà-ž]+)\b"
)

def _e_toponimo(name: str) -> bool:
    """Vero se la stringa e' un luogo noto, non un nome di persona.

    "Termini Imerese" e "Vibo Valentia" hanno la forma Nome Cognome. Senza
    questo filtro la regola "stesso nome = stesso evento" unisce due morti
    diversi nello stesso comune. Oltre ai comuni in elenco si coprono i
    prefissi dei nomi composti ("Porto Sant" dentro "Porto Sant'Elpidio").
    """
    if extract_comune(name):
        return True
    cand = normalize_place(name)
    for nome, _, _ in LUOGHI_ORDINATI:
        pn = normalize_place(nome)
        if not pn:
            continue
        if pn == cand or (pn.startswith(cand) and not pn[len(cand)].isalnum()):
            return True
    return False


@lru_cache(maxsize=8192)
def _victim_names_titolo(testo: str) -> frozenset[str]:
    nomi = set()
    for m in NAME_PATTERN.finditer(testo):
        name = m.group(0)
        low = name.lower()
        # Esclude falsi positivi: inizio frase, saluti, toponimi composti noti
        if low in {"di che", "non è", "il titolare", "il datore", "la cgil", "la figlia", "la moglie"}:
            continue
        # Esclude le parole stop/vuote che sembrano nomi
        if not re.search(r"[aeiouàèéìòù]", name):
            continue
        if _e_toponimo(name):
            continue
        nomi.add(name)
    return frozenset(nomi)


def victim_names(item: dict) -> set[str]:
    """Nomi propri (Nome Cognome) estraibili dal titolo, senza toponimi."""
    return set(_victim_names_titolo(item.get("titolo", "")))


def extract_comune(titolo: str) -> str | None:
    """Cerca nel titolo un comune/provincia noto anche fuori dal pattern 'in provincia di'."""
    tl = normalize_place(titolo)
    for nome, _, _ in LUOGHI_ORDINATI:
        nome_norm = normalize_place(nome)
        if nome_norm and re.search(rf"(?<![a-z]){re.escape(nome_norm)}(?![a-z])", tl):
            return nome
    return None


def is_aggregate_report(titolo: str) -> bool:
    """Titoli che riassumono piu' eventi distinti ('Tre operai morti a Pistoia, Faenza e Treviso').

    Sono casi limite: non sono la cronaca di un singolo infortunio, ma un
    panorama di piu' fatti. Contarli come 'uno' distorcerebbe il contatore
    (contengono gia' eventi contati singolarmente), quindi vanno marcati come
    report e non entrano nel calcolo dei KPI.
    """
    tl = normalize_place(titolo)
    # Conteggio toponimi provincia/regione nel titolo: se ce ne sono piu' di
    # uno con la virgola o 'e', e' un riassunto di piu' eventi.
    toponimi = set()
    for prov, _ in PROVINCE:
        pn = normalize_place(prov)
        if len(pn) >= 4 and re.search(rf"(?<![a-z]){re.escape(pn)}(?![a-z])", tl):
            toponimi.add(pn)
    for reg in REGIONI_NOMI:
        rn = normalize_place(reg)
        if len(rn) >= 4 and re.search(rf"(?<![a-z]){re.escape(rn)}(?![a-z])", tl):
            toponimi.add(rn)
    # Numeri di vittime multiple nel titolo ("tre operai", "due operai", "3 morti")
    numeri = re.findall(r"\b(?:tre|due|quattro|cinque|3|4|5)\s+operai?\b", tl)
    return len(toponimi) >= 2 or bool(numeri)


def normalize_place(value: str) -> str:
    return unicodedata.normalize("NFKD", value.lower()).encode("ascii", "ignore").decode()


def event_places(item: dict) -> set[str]:
    """Restituisce tutti i livelli geografici utili al confronto evento."""
    titolo = normalize_place(item.get("titolo", ""))
    places: set[str] = set()

    # Comuni noti, alias e province: tutto ciò che è riconoscibile nel titolo.
    # Conserviamo tutti i livelli: Bivona deve poter combaciare con un
    # articolo che cita solo Agrigento.
    for nome, prov, reg in LUOGHI_ORDINATI:
        nome_norm = normalize_place(nome)
        if not nome_norm:
            continue
        if re.search(rf"(?<![a-z]){re.escape(nome_norm)}(?![a-z])", titolo):
            places.update({nome_norm, normalize_place(prov), normalize_place(reg)})

    for regione in REGIONI_NOMI:
        regione_norm = normalize_place(regione)
        if re.search(rf"(?<![a-z]){re.escape(regione_norm)}(?![a-z])", titolo):
            places.add(regione_norm)

    if item.get("provincia"):
        places.add(normalize_place(item["provincia"]))
    if item.get("regione"):
        places.add(normalize_place(item["regione"]))

    source = normalize_place(item.get("fonte", ""))
    for marker, place in SOURCE_PLACES.items():
        if marker in source:
            places.add(place)

    return places


def semantic_dinamica(titolo: str) -> set[str]:
    """Categorie di dinamica condivise tra fonti diverse.

    Permette di riconoscere la stessa dinamica anche quando le parole sono
    diverse: 'investito da una fiammata', 'esplosione', 'gravi ustioni' e
    'fuga di gas' appartengono tutte al batch fuoco.
    """
    t = normalize_place(titolo)
    fuoco = ("fiammata", "ustion", "incendio", "esplos", "vapore", "scoppio", "fuga di gas")
    caduta = ("cadut", "precipit", "croll", "volo", "tetto", "pontegg", "impalcatura", "sottotetto", "solaio", "scaffal")
    schiacciamento = ("schiacci", "travol", "investit", "colpit", "carico caduto", "ribalt")
    elettrico = ("folgor", "elettrocuzion", "scossa", "elettrico")
    annegamento = ("anneg", "caduto in acqua", "canale", "fiume", "vasca")
    out = set()
    if any(k in t for k in fuoco):
        out.add("fuoco")
    if any(k in t for k in caduta):
        out.add("caduta")
    if any(k in t for k in schiacciamento):
        out.add("schiacciamento")
    if any(k in t for k in elettrico):
        out.add("elettrico")
    if any(k in t for k in annegamento):
        out.add("annegamento")
    return out


DINAMICHE_RARE = {"fuoco", "elettrico", "annegamento"}

# Dinamiche troppo comuni per valere da sole come prova: due cadute o due
# schiacciamenti nello stesso comune possono essere due fatti diversi.
DINAMICHE_GENERICHE = {"caduta", "schiacciamento"}

# Parole che un titolo generico usa senza aggiungere un dettaglio: servono
# solo a riconoscere l'articolo "stub" che si aggancia all'evento del giorno.
PAROLE_GENERICHE_TITOLO = {
    "mortale", "mortali", "decesso", "tragedia", "dramma", "dolore",
    "lutto", "cordoglio", "indagine", "indagini", "cause", "sequestro",
    "cade", "cadono", "precipita", "precipitano", "investe", "colpisce",
}

# Ruolo della vittima e esito dell'incidente: due appigli che l'Audit ha
# chiesto espliciti al posto della sola soglia di somiglianza 0,35. Nello
# stesso comune fuori elenco due titoli possono somigliarsi per una parola
# in comune, ma se uno parla di un morto e l'altro di un ferito sono due
# fatti diversi; se il ruolo coincide (stesso imprenditore, stesso operaio)
# e l'esito non si contraddice, sono lo stesso fatto.
ESITI_DECESSO = (
    "mort", "muor", "decedut", "uccis", "perde la vita", "vittima", "decesso",
    "cordoglio",
)
ESITI_FERIMENTO = (
    "ferit", "codice rosso", "ricover", "ustion", "prognosi",
)


def esito(item: dict) -> str | None:
    """Esito dichiarato nel titolo: decesso, ferimento o nessuno dei due.

    Il decesso vince sul ferimento: "ferito grave, poi morto" resta un
    decesso. Serve a non unire un morto e un ferito dello stesso paese.
    """
    titolo = normalize_place(item.get("titolo", ""))
    if any(k in titolo for k in ESITI_DECESSO):
        return "decesso"
    if any(k in titolo for k in ESITI_FERIMENTO):
        return "ferimento"
    return None


def esito_incompatibile(a: dict, b: dict) -> bool:
    ea, eb = _feat(a)["esito"], _feat(b)["esito"]
    return bool(ea and eb and ea != eb)

# ---------------------------------------------------------------------------
# Grandi opere / cantieri unici (ancora di accorpamento)
# ---------------------------------------------------------------------------
# Alcuni cantieri identificano un luogo così specifico da essere quasi univoci
# in una città: la Tav/Alta velocità, la metropolitana, un viadotto, un porto.
# Due incidenti mortali nello stesso luogo e nello stesso cantiere grande
# opera sono quasi certamente lo stesso evento, anche quando i titoli usano
# parole diverse ('muore nel cantiere' vs 'cade un pilone') o citano
# denominazioni diverse ('Alta velocità' vs 'Tav').
OPERA_CATEGORIE = (
    ("alta velocit", "tav"),
    ("terzo valico", "tav"),
    ("nodo di firenze", "tav"),
    ("viadotto", "viadotto"),
    ("autostrada", "autostrada"),
    ("metropolitana", "metro"),
    ("galleria", "galleria"),
    ("tunnel", "galleria"),
)


def opere_identificative(titolo: str) -> set[str]:
    """Categorie di grande opera/cantiere unico citate nel titolo.

    Normalizza le denominazioni: 'Alta velocità' e 'Tav' sono la stessa
    opera, quindi restituiscono entrambe 'tav'. Il marker 'tav' usa il
    confine di parola per non matchare 'tavolo'.
    """
    t = normalize_place(titolo)
    out = set()
    for marker, cat in OPERA_CATEGORIE:
        if marker in t:
            out.add(cat)
    if re.search(r"\btav\b", t):
        out.add("tav")
    return out

# ---------------------------------------------------------------------------
# Sintesi breve "cosa è successo" per la card della cronaca
# ---------------------------------------------------------------------------
# Regole deterministiche di estrazione: il titolo RSS è l'unica fonte, quindi
# la sintesi resta prudente e basata su pattern riconoscibili. Quando non si
# riesce a identificare una dinamica, si produce una descrizione generica
# invece di inventare dettagli.

DINAMICA_PATTERNS: list[tuple[str, tuple[str, ...], str]] = [
    # (chiave, termini, frase)
    ("caduta", ("caduto", "caduta", "cadde", "precipitato", "precipita", "volo", "crollo", "crollato", "crollata", "cedimento", "sprofondato"), "caduto dall'alto"),
    ("schiacciamento", ("schiacciato", "schiacciata", "schiacciamento", "schiaccia", "muro", "muri", "sepolto", "sepolta", "sommerso", "carico caduto", "ribaltat", "colpito da un escavatore", "colpito da escavatore"), "schiacciato da un carico/macchinario"),
    ("folgorazione", ("folgorato", "folgorata", "elettrocuzione", "scossa elettrica", "scossa", "elettrico", "elettrica"), "folgorato da corrente elettrica"),
    ("fuoco", ("ustionato", "ustionata", "incendio", "esplosione", "esplode", "esplosa", "esploso", "vapore", "scoppio", "fiammata", "fuga di gas", "bruciato", "ustioni"), "colpito da fuoco/esplosione"),
    ("annegamento", ("annegato", "annegata", "caduta in acqua", "caduto in acqua", "finisce in acqua", "canale", "vasca"), "annegato"),
    ("investimento", ("investito", "investita", "travolto", "travolta"), "investito da un veicolo/mezzo"),
    ("malore", ("malore", "colto da malore", "perde i sensi", "malore fatale"), "colto da malore"),
    ("amputazione", ("amputazione", "amputato", "perso un arto", "perde un braccio", "perde una mano"), "amputazione di un arto"),
    ("trauma", ("trauma cranico", "trauma", "lesioni", "ferito al braccio", "ferito alla mano", "frattur"), "trauma/lesione fisica"),
]

# I follow-up (arresti, processo, famiglia, sindacati) raccontano le
# conseguenze, non la dinamica: il titolo può citare la frase di un terzo
# ("Di' che ti hanno investito") che non descrive l'evento reale.
FOLLOWUP_DINAMICA_TERMS = ("arrest", "processo", "procedimento", "giudizi", "condann", "assoluzion", "indagini", "famiglia", "famigliari", "cordoglio", "lutto", "funeral", "ricordo", "chi era", "sindacat", "commissione", "inchiesta")

# Sostantivi/verbi che segnalano la vittima senza specificare la dinamica
GENERIC_DEATH = ("morto", "morta", "morti", "muore", "muoiono", "deceduto", "deceduta", "perde la vita", "perdono la vita", "ucciso", "uccisa")


def estrai_sintesi(titolo: str) -> str:
    """Produce una breve descrizione dell'evento per la card.

    Esempi reali:
      'Caivano, Salvatore Calignano è morto dopo una caduta da un capannone'
        -> 'Caduto dall'alto, vittima deceduta'
      'Operaio folgorato a Milano' -> 'Folgorato da corrente elettrica'
      'Infortunio sul lavoro a Rimini: operaio schiacciato da un muletto'
        -> 'Schiacciato da un carico/macchinario'
    Quando non si riconosce la dinamica:
      'Infortunio sul lavoro a Treviso, operaio grave in ospedale'
        -> 'Infortunio con conseguenze gravi'
    """
    t = titolo.lower()

    # I follow-up descrivono conseguenze, non dinamica: sintesi generica.
    # Se però il titolo descrive anche la dinamica dell'evento (es. "Esplosione
    # in un'officina a Roma: morto un operaio, indagini in corso"), la dinamica
    # vince: 'indagini' da solo non rende il titolo un follow-up.
    has_dinamica_titolo = any(
        any(k in t for k in termini) for _, termini, _ in DINAMICA_PATTERNS
    )
    # Discorso riportato tra virgolette ("…"): di solito è la citazione di un
    # terzo (datore, sindacalista) e può contenere parole di dinamica che non
    # descrivono l'evento reale ("Di' che ti hanno investito").
    has_quoted = '"' in titolo or "“" in titolo or "”" in titolo
    if any(k in t for k in FOLLOWUP_DINAMICA_TERMS) and (not has_dinamica_titolo or (has_quoted and "arrest" in t)):
        if re.search(r"\b(?:mort|decedut|muore|perde la vita|uccis)", t):
            return "Infortunio con vittima deceduta"
        return "Infortunio sul lavoro"

    dinamica = None
    for chiave, termini, frase in DINAMICA_PATTERNS:
        if any(k in t for k in termini):
            dinamica = frase
            break

    esito = None
    # 'mort' senza \b finale: matcha morto/morta/mortali ecc.
    if re.search(r"\b(?:mort|decedut|muore|muoiono|perde la vita|perdono la vita|uccis)", t):
        esito = "vittima deceduta"
    elif re.search(r"\b(?:grav|prognosi|rianimazion|eliambulanza|intubat|amputazion|ospedale)", t):
        esito = "conseguenze gravi"

    if dinamica and esito:
        # La dinamica 'Trauma/lesione fisica' include già la gravità: evitare
        # la ripetizione 'Trauma/lesione fisica, conseguenze gravi'.
        if dinamica == "trauma/lesione fisica" and esito == "conseguenze gravi":
            return dinamica.capitalize()
        return f"{dinamica.capitalize()}, {esito}"
    if dinamica:
        return dinamica.capitalize()
    if esito:
        return f"Infortunio con {esito}" if esito != "vittima deceduta" else "Infortunio con vittima deceduta"
    return "Infortunio sul lavoro"


# Grandi città ad alta densità di eventi: il solo comune condiviso non basta
# ad accorpare (due fatti diversi nello stesso giorno a Roma o Napoli non
# sono lo stesso evento). Per queste serve un aggancio forte (età, nome,
# dinamica rara, anchor).
METROPOLI = {
    "roma", "napoli", "milano", "torino", "bologna", "firenze", "genova",
    "palermo", "bari", "catania", "verona", "venezia", "brescia", "bergamo",
    "salerno", "taranto", "reggio calabria", "cagliari", "messina", "padova",
    "trieste", "parma", "modena", "reggio emilia", "perugia", "rimini",
}


def luogo_specifico(item: dict) -> set[str]:
    """Solo i luoghi specifici (comune, provincia, entità), senza la regione.

    La regione da sola è una prova troppo debole: due incidenti in città
    diverse della stessa regione finirebbero per essere considerati lo stesso
    evento. Rimini e Faenza sono entrambe in Emilia-Romagna, ma non sono lo
    stesso fatto solo per questo.
    """
    places = event_places(item)
    regioni = {normalize_place(r) for r in REGIONI_NOMI}
    return places - regioni


# ---------------------------------------------------------------------------
# Cache delle features per articolo
# ---------------------------------------------------------------------------
# `dedupe_eventi` confronta ogni articolo con ogni gruppo gia' formato:
# O(n^2) chiamate a is_same_event, e ognuna ricalcolava da zero data, nome
# della vittima, eta', luoghi, token, dinamiche e opere identificate. Su 1.111
# voci erano 284 secondi su un core solo, il 60% del tempo del job, e il job
# sforava il timeout di 420 s.
#
# Le features dipendono SOLO dall'articolo, quindi si calcolano una volta.
# La cache tiene il riferimento all'articolo insieme alle sue features: cosi'
# un id riusato non puo' restituire le features di un altro dizionario (il
# riferimento impedisce la collezione), che e' l'unico modo in cui una cache
# per id puo' mentire.
_FEAT_CACHE: dict[int, tuple[dict, dict]] = {}


def _feat(item: dict) -> dict:
    chiave = id(item)
    voce = _FEAT_CACHE.get(chiave)
    if voce is not None and voce[0] is item:
        return voce[1]

    reg = event_places(item) & {normalize_place(r) for r in REGIONI_NOMI}
    f = {
        "dt": news_datetime(item),
        "nomi": victim_names(item),
        "eta": victim_age(item.get("titolo", "")),
        "places": luogo_specifico(item),
        "regione": reg,
        "tokens": event_tokens(item),
        "anchors": event_anchors(item),
        "comune": extract_comune(item.get("titolo", "")),
        "dyn": semantic_dinamica(item.get("titolo", "")),
        "opere": opere_identificative(item.get("titolo", "")),
        "followup": is_followup(item),
        "report": item.get("tipo") == "report",
        "regioni_evento": evento_regioni(item),
        "esito": esito(item),
        "ruoli": RUOLI_VITTIMA(item),
    }
    _FEAT_CACHE[chiave] = (item, f)
    return f


# Localita' citate nel titolo ma fuori dall'elenco dei comuni noti:
# "a Pollina", "nel Palermitano", "a CityLife". Servono solo al confronto
# tra articoli: non diventano provincia o regione nella scheda.
PREPOSIZIONE_LUOGO = re.compile(
    r"(?i:\b(?:a|ad|in|nel|nella|nello|nei|negli|presso|sul|sulla|dal|dalla)\s+)"
    r"([A-ZÀ-Ž][a-zà-ž]{2,}|[A-ZÀ-Ž]{3,})"
)
# "Pollina, operaio muore in cava": il toponimo apre il titolo e non ha una
# preposizione davanti. La virgola lo distingue da un titolo che inizia con
# una parola generica ("Tragedia sul lavoro..."). Il trattino copre la forma
# di testata "BAVENO - Incidente mortale sul lavoro".
TOPONIMO_A_INIZIO = re.compile(
    r"^\s*([A-ZÀ-Ž][a-zà-ž]{2,}|[A-ZÀ-Ž]{3,})\s*(?:,|\s[–—]\s|\s-\s)"
)

# Parole che seguono una preposizione e sembrano un nome proprio, ma non
# sono un luogo. La lista resta corta: meglio non riconoscere una localita'
# rara che accorpare due fatti diversi.
NON_SONO_LUOGHI = {
    "causa", "seguito", "bordo", "ospedale", "cantiere", "azienda", "lavoro",
    "casa", "strada", "provincia", "comune", "zona", "centro", "porto",
    "mare", "terra", "notte", "giorno", "mattina", "pomeriggio", "sera",
    "fine", "italia", "europa", "natale", "pasqua", "ferragosto",
    "tragedia", "incidente", "infortunio", "operaio", "morto", "muore",
    "cantiere", "lavoro", "ferito", "vittima", "uomo", "donna", "giovane",
    "lutto", "autopsia", "protesta", "dolore", "cordoglio", "sindacati",
    "sicurezza", "controlli", "funerali", "comune", "cittadino",
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
    "agosto", "settembre", "ottobre", "novembre", "dicembre",
    # Parole non-luogo osservate nelle schede reali (verifica Audit 15/12):
    # strade, testate, aziende, regioni storiche e nomi di persona che la
    # forma maiuscola faceva passare per un comune.
    "manovra", "regione", "inail", "city", "naviglio", "transpolesana",
    "salento", "samuele", "asinara", "consorzio", "distretto",
    "aggiornata", "sant",
}


# Token toponimo che ricorrono almeno due volte nel corpus delle schede.
# Una parola tutta maiuscola introdotta da preposizione ("A BAVENO") non e'
# un toponimo per il solo fatto di essere maiuscola: vale solo se il corpus
# la usa come localita' almeno un'altra volta (regola chiesta dall'Audit).
_LUOGHI_RICORRENTI: frozenset[str] = frozenset()


@lru_cache(maxsize=8192)
def _localita_non_nota_titolo(titolo: str) -> frozenset[str]:
    """Localita' non in elenco trovate nel solo titolo (risultato in cache).

    Il confronto tra gruppi chiama questa funzione centinaia di migliaia di
    volte: senza cache l'ETL passava da secondi a minuti. La cache e' per
    titolo, quindi non dipende dall'ordine degli articoli.
    """
    note = set()
    for m in PREPOSIZIONE_LUOGO.finditer(titolo):
        grezzo = m.group(1)
        token = normalize_place(grezzo)
        if len(token) < 4 or token in NON_SONO_LUOGHI:
            continue
        if grezzo.isupper() and token not in _LUOGHI_RICORRENTI:
            continue
        note.add(token)
    for m in TOPONIMO_A_INIZIO.finditer(titolo):
        token = normalize_place(m.group(1))
        if len(token) < 4 or token in NON_SONO_LUOGHI:
            continue
        note.add(token)
    if not note:
        return frozenset()

    # Toglie i toponimi che l'elenco dei comuni noti sa gia' riconoscere.
    tl = normalize_place(titolo)
    for nome, _, _ in LUOGHI_ORDINATI:
        nome_norm = normalize_place(nome)
        if nome_norm and re.search(rf"(?<![a-z]){re.escape(nome_norm)}(?![a-z])", tl):
            note.discard(nome_norm)
    for regione in REGIONI_NOMI:
        regione_norm = normalize_place(regione)
        if re.search(rf"(?<![a-z]){re.escape(regione_norm)}(?![a-z])", tl):
            note.discard(regione_norm)
    return frozenset(note)


def localita_non_nota(item: dict) -> set[str]:
    """Toponimi non in elenco, ricavati dalla preposizione che li introduce.

    Il comune di Pollina non e' in COMUNI_NOTI: senza questo passaggio i
    quattordici articoli sulla cava restavano quattordici eventi. La funzione
    restituisce solo cio' che 'event_places' non sa gia' riconoscere, cosi'
    non indebolisce i confronti sui comuni noti.
    """
    return set(_localita_non_nota_titolo(item.get("titolo", "")))


def vittime_incompatibili(a: dict, b: dict) -> bool:
    """Due articoli che parlano di persone diverse non sono lo stesso evento.

    E' la guardia che impedisce di fondere due morti distinti nello stesso
    paese nella stessa settimana: nomi diversi, o eta' dichiarate diverse,
    bastano a tenerli separati anche quando condividono il toponimo.
    """
    fa, fb = _feat(a), _feat(b)
    nomi_a, nomi_b = fa["nomi"], fb["nomi"]
    if nomi_a and nomi_b and not (nomi_a & nomi_b):
        return True
    eta_a, eta_b = fa["eta"], fb["eta"]
    # Titoli con piu' vittime citano piu' eta' nello stesso fatto: non sono
    # incompatibili, altrimenti due operai morti insieme risultano due eventi.
    if len(eta_a) >= 2 or len(eta_b) >= 2:
        return False
    if eta_a and eta_b and not (eta_a & eta_b):
        return True
    return False


REGIONI_NORMALIZZATE = {normalize_place(r) for r in REGIONI_NOMI}


@lru_cache(maxsize=8192)
def _regioni_titolo(titolo: str) -> frozenset[str]:
    """Regioni implicate dai luoghi citati nel titolo.

    Un titolo che cita comuni di due regioni diverse racconta piu' fatti:
    "Crolla un solaio a Treviso. Travolto dalla terra in una cava nel
    Palermitano" (ANSA) teneva insieme l'evento di Treviso e quello di
    Pollina. Solo i luoghi del titolo, non i campi provincia/regione del
    feed, che descrivono l'articolo e non il fatto.
    """
    luoghi = event_places({"titolo": titolo})
    return frozenset(luoghi & REGIONI_NORMALIZZATE)


def evento_regioni(item: dict) -> set[str]:
    return set(_regioni_titolo(item.get("titolo", "")))


ANCORE_OGGETTO = {
    "muro", "parete", "soletta", "blocco", "cemento", "escavatore", "ponteggio",
    "ponteggi", "tetto", "tetti", "bancale", "capannone", "macchinario",
    "macchina", "trattore", "impalcatura", "gru", "terrapieno", "cantiere",
}


def RUOLI_VITTIMA(item: dict) -> set[str]:
    """Ruoli della vittima citati nel titolo (operaio, muratore, titolare)."""
    t = " " + re.sub(r"[’']", " ", normalize_place(item.get("titolo", ""))) + " "
    return {r for r in RUOLI if f" {r} " in t}


RUOLI = {
    "operaio", "operai", "muratore", "muratori", "imprenditore", "imprenditrice",
    "titolare", "titolari", "artigiano", "artigiani", "lavoratore", "lavoratori",
    "dipendente", "manovale", "manovali", "carpentiere", "elettricista",
    "contadino", "agricoltore", "camionista", "autista", "meccanico",
    "magazziniere", "bracciante", "pescatore", "boscaiolo", "stuccatore",
}


def _identita_complementare(a: dict, b: dict) -> bool:
    """Un titolo da' il nome, l'altro l'eta' della stessa persona.

    Serve al caso Trecate: "addio ad Antonio Fasciani" ha il nome e nessuna
    eta', il pezzo della stessa giornata ha 57 anni e nessun nome. Pretendere
    un ancoraggio identico li teneva separati. Serve pero' un oggetto concreto
    in comune: nome contro eta' da soli uniscono due fatti diversi nello
    stesso paese (casi dell'Audit del 16/12).
    """
    fa, fb = _feat(a), _feat(b)
    oggetti = (fa["tokens"] & fb["tokens"]) & ANCORE_OGGETTO
    if not oggetti and not (fa["ruoli"] & fb["ruoli"]):
        return False
    nomi_a = fa["nomi"]
    nomi_b = fb["nomi"]
    eta_a = fa["eta"]
    eta_b = fb["eta"]
    return (bool(nomi_a) and not eta_a and eta_b and not nomi_b) or (
        bool(nomi_b) and not eta_b and eta_a and not nomi_a
    )


def is_same_event(a: dict, b: dict) -> bool:
    """Confronto prudente tra articoli sullo stesso evento.

    Non usa il titolo identico come unico criterio: combina luogo, vicinanza
    temporale e dettagli concreti (persona, età, oggetto o dinamica). In questo
    modo tre titoli diversi sul crollo del muro di Bivona vengono accorpati,
    mentre due eventi generici nella stessa regione restano distinti.
    """
    fa = _feat(a)
    fb = _feat(b)

    delta_days = abs((fa["dt"] - fb["dt"]).total_seconds()) / 86400
    if delta_days > 4:
        return False

    # Un titolo che copre due regioni diverse racconta piu' fatti (rassegna o
    # bilancio di giornata): non puo' fare da ponte tra due eventi, altrimenti
    # la cava di Pollina e il solaio crollato a Treviso finiscono nello stesso
    # gruppo solo perche' un'agenzia li ha messi nello stesso titolo.
    if len(fa["regioni_evento"]) >= 2 or len(fb["regioni_evento"]) >= 2:
        return False

    # I report statistici vivono su un piano diverso: un bilancio di periodo
    # ("Emergenza sicurezza a Roma, +8,1%") NON è lo stesso evento di una
    # cronaca singola ("Esplosione in officina a Roma"). Mescolarli farebbe
    # sparire l'evento vero dal gruppo e gonfierebbe/azzera i KPI.
    if fa["report"] != fb["report"]:
        # Eccezione: il follow-up locale di un fatto (lutto, autopsia,
        # funerali) resta lo stesso evento anche se il titolo allarga il
        # discorso ai numeri. Un bilancio di periodo senza aggancio locale
        # resta fuori.
        if (
            localita_non_nota(a) & localita_non_nota(b)
            and delta_days <= 1.5
            and (fa["followup"] or fb["followup"])
            and not vittime_incompatibili(a, b)
        ):
            return True
        return False

    # Localita' non in elenco ma ripetuta ("a Baveno", "a Pollina"): la
    # finestra e' stretta (36 ore) perche' il toponimo da solo non distingue
    # due fatti diversi nello stesso paese. Il toponimo non e' un luogo noto,
    # quindi non entra in luogo_specifico. Il ramo riconosce le forme di
    # testata ("BAVENO - Incidente mortale") e la parola tutta maiuscola dopo
    # preposizione solo se il corpus la usa come localita' almeno due volte:
    # altrimenti "in Manovra" o "in Transpolesana" unirebbero fatti lontani.
    if localita_non_nota(a) & localita_non_nota(b) and delta_days <= 1.5:
        if not vittime_incompatibili(a, b):
            # Il solo toponimo non basta: nello stesso paese possono
            # convivere due fatti diversi. Se le dinamiche si contraddicono
            # (caduta contro investimento) sono due eventi e restano separati.
            dyn_a = fa["dyn"]
            dyn_b = fb["dyn"]
            if dyn_a and dyn_b and not (dyn_a & dyn_b):
                return False
            if fa["nomi"] & fb["nomi"]:
                return True
            if fa["eta"] & fb["eta"]:
                return True
            # Ancoraggi forti chiesti dall'Audit: stessa opera/cantiere
            # identificativo (Tav, viadotto, metropolitana) o follow-up
            # esplicito (lutto, autopsia, funerali, indagini).
            if fa["opere"] & fb["opere"]:
                return True
            if fa["followup"] != fb["followup"]:
                return True
            # Dinamica rara condivisa (fuoco, elettrico, annegamento).
            if dyn_a & dyn_b & DINAMICHE_RARE:
                return True
            # Un morto e un ferito nello stesso paese sono due eventi diversi
            # quando nessun nome o eta' li lega: e' il falso positivo che
            # univa l'architetto morto a Paradiso con l'operaio ferito nello
            # stesso cantiere. Un "gravissimo" senza "ferito" non conta come
            # ferimento: nella cronaca locale precede spesso il decesso.
            if esito_incompatibile(a, b):
                return False
            # Identita' complementare: un articolo porta il nome, l'altro
            # l'eta' della stessa persona. L'ancoraggio non e' condiviso, ma
            # e' lo stesso fatto: Trecate, "addio ad Antonio Fasciani" contro
            # "57enne schiacciato dalla gru". Serve un oggetto concreto in
            # comune: nome contro eta' da soli unirebbero due fatti diversi
            # nello stesso paese (casi dell'Audit del 16/12: pressa contro
            # escavatore, impalcatura contro tetto).
            if _identita_complementare(a, b):
                return True
            # Un oggetto concreto condiviso (cava, autocisterna, cancello,
            # cisterna) con titolo simile: e' un ancoraggio forte anche con
            # una dinamica generica. Gli anchor generici (muro, schiacciato)
            # restano esclusi: quelli non distinguono due fatti.
            comuni = fa["tokens"] & fb["tokens"]
            comuni -= fa["anchors"] | fb["anchors"]
            comuni -= localita_non_nota(a) | localita_non_nota(b)
            comuni -= (fa["places"] | fa["regione"]) | (fb["places"] | fb["regione"])
            comuni -= PAROLE_GENERICHE_TITOLO
            if comuni and title_similarity(a.get("titolo", ""), b.get("titolo", "")) >= 0.35:
                return True
            # Titolo senza dettagli (solo comune e parole generiche): si
            # aggancia all'evento del giorno in quel comune.
            if _titolo_senza_dettagli(a) or _titolo_senza_dettagli(b):
                return True
            # Caduta e schiacciamento sono dinamiche generiche: nello stesso
            # comune non bastano ad accorpare, nemmeno con titoli quasi
            # identici (due incidenti diversi nello stesso paese).
            if (dyn_a | dyn_b) & DINAMICHE_GENERICHE:
                return False
            # Compromesso deciso il 16/12: con un titolo quasi identico
            # (Dice >= 0,70) due articoli dello stesso comune sono lo stesso
            # evento anche senza nome o eta'. Resta sotto la guardia sulle
            # dinamiche generiche, quindi due cadute o due schiacciamenti
            # diversi nello stesso paese restano separati.
            if title_similarity(a.get("titolo", ""), b.get("titolo", "")) >= 0.70:
                return True
            return False

    # Due località esplicite diverse non sono lo stesso evento anche se il
    # titolo cita la stessa destinazione (per esempio un trasferimento in
    # ospedale): Licata e Lampedusa hanno entrambe "Palermo" nel titolo, ma
    # sono due fatti distinti.
    localita_a = localita_non_nota(a)
    localita_b = localita_non_nota(b)
    if localita_a and localita_b and not (localita_a & localita_b):
        return False

    # Un decesso e un ferimento sono eventi diversi anche quando il luogo è
    # noto (stesso comune o stessa provincia) e condividono un ancoraggio
    # come "impalcatura": la guardia valeva solo per le località fuori
    # elenco. Caso reale: Licata (ferito), Lampedusa (grave) e Mazara del
    # Vallo (morto) finivano nello stesso gruppo perché la provincia è
    # Palermo.
    if esito_incompatibile(a, b):
        return False

    # La guardia sulle vittime viene prima delle chiavi forti: se i nomi o
    # le eta' dichiarate sono incompatibili, sono due persone diverse anche
    # quando condividono il paese e la dinamica.
    if vittime_incompatibili(a, b):
        return False

    # Chiave fortissima: stesso nome della vittima -> stesso evento
    if fa["nomi"] & fb["nomi"]:
        return True

    # Chiave forte: stessa età dichiarata + stesso luogo (specifico o regione)
    # nella stessa finestra. Un "52enne" e un "operaio di 53 anni" nello stesso
    # comune nello stesso giorno sono quasi certamente la stessa persona.
    if fa["eta"] & fb["eta"] and delta_days <= 3:
        places_match = bool(fa["places"] & fb["places"])
        # La regione da sola non basta se entrambi i titoli indicano luoghi
        # specifici diversi: Palermo e Mazara hanno entrambe 40 anni e la
        # Sicilia, ma sono due morti lontani tra loro.
        region_match = bool(fa["regione"] & fb["regione"]) and not (fa["places"] and fb["places"])
        if places_match or region_match:
            return True

    # Parafrasi delle testate: stesso luogo + titoli con alta sovrapposizione
    # di token evento (Dice >= 0.6) nella stessa finestra. Cattura "Muore
    # operaio schiacciato a Caivano" vs "Caivano, operaio schiacciato dal
    # muro: muore in ospedale" senza richiedere il nome della vittima.
    same_place = bool(fa["places"] & fb["places"])
    if delta_days <= 3 and same_place:
        sim = title_similarity(a.get("titolo", ""), b.get("titolo", ""))
        if sim >= 0.6:
            return True

    # La sola regione condivisa (senza luogo specifico) è una prova debole.
    same_region_only = bool(fa["regione"] & fb["regione"]) and not same_place

    common = fa["tokens"] & fb["tokens"]
    anchors = fa["anchors"] & fb["anchors"]

    # Un nome, un'età o un dettaglio concreto condiviso è un forte indicatore.
    numbers = {t for t in common if t.isdigit()}
    concrete = common - {"sicilia", "agrigento", "lombardia", "varese", "veneto"}
    if same_place and (numbers or len(concrete) >= 2):
        return True

    # Per le cronache dello stesso giorno è sufficiente una dinamica comune
    # chiaramente identificabile: muro/parete, escavatore, folgorazione, ecc.
    if same_place and anchors and delta_days <= 2:
        return True

    # Alcune fonti riprendono l'evento senza ripetere il comune o la
    # provincia nel titolo. Per collegarle in modo prudente richiediamo un
    # aggancio forte (età o nome) oltre alla dinamica, nello stesso arco di
    # 48 ore. Due soli anchor generici ("schiacciato", "macchinario")
    # senza luogo non bastano: è così che Zevio finiva dentro il gruppo
    # Faenza (stessa dinamica, eventi diversi).
    if not same_place and delta_days <= 2:
        if numbers and anchors:
            return True
        if anchors and len(concrete) >= 2 and numbers:
            return True

    # Comune/provincia esplicito condiviso + stessa finestra di 3 giorni:
    # descrivono normalmente lo stesso fatto anche se le dinamiche nei titoli
    # sono rese in modo diverso ("morto a Caivano", "tragedia a Caivano").
    comune_a = fa["comune"]
    comune_b = fb["comune"]
    if comune_a and comune_b and comune_a == comune_b and delta_days <= 3:
        # Nelle grandi città il solo comune non basta: due eventi diversi
        # nello stesso giorno a Roma o Napoli condividono il capoluogo senza
        # essere lo stesso fatto. Serve un aggancio forte (anchor, età, o
        # dinamica rara) oltre al luogo.
        if normalize_place(comune_a) in METROPOLI:
            dyn_rare = fa["dyn"] & fb["dyn"] & DINAMICHE_RARE
            if anchors or numbers or dyn_rare:
                return True
        else:
            return True

    # Dinamica rara e inequivocabile condivisa (fuoco, elettrico, annegamento)
    # nello stesso luogo specifico e nella stessa finestra temporale: quasi
    # certamente lo stesso evento anche con titoli molto diversi. Copre il
    # caso Fincantieri ("investito da una fiammata", "esplosione", "gravi
    # ustioni", "cantiere del porto") dove manca il nome della vittima.
    if same_place and (fa["dyn"] & fb["dyn"] & DINAMICHE_RARE) and delta_days <= 6:
        return True

    # Stesso cantiere grande opera (Tav, viadotto, metro, galleria) nello
    # stesso luogo e nella stessa finestra: l'opera è un luogo quasi univoco,
    # quindi due incidenti mortali lì nello stesso giorno sono lo stesso
    # evento anche se i titoli raccontano la dinamica in modo diverso
    # ("muore nel cantiere dell'Alta Velocità" vs "cade un pilone nel
    # cantiere della Tav").
    if same_place and (fa["opere"] & fb["opere"]) and delta_days <= 3:
        return True

    # Follow-up sulla stessa provincia con un aggancio (nome, età o dinamica)
    if delta_days <= 2 and same_place:
        if fa["followup"] != fb["followup"]:
            other = fb if fa["followup"] else fa
            if other["anchors"] or any(t.isdigit() for t in other["tokens"]):
                return True

    # Solo la regione condivisa: serve una combinazione forte (età identica
    # + almeno un dettaglio concreto) nello stesso giorno. È l'unico caso in
    # cui la regione da sola può bastare, per non perdere eventi regionali
    # raccontati da testate che non ripetono la città.
    if same_region_only and delta_days <= 1:
        if numbers and len(concrete - numbers) >= 1:
            return True

    return False


def _luoghi_ricorrenti(items: list[dict]) -> frozenset[str]:
    """Token localita' che compaiono in almeno due titoli del corpus.

    Il maiuscolo da solo non distingue un comune da una parola generica
    ("in Manovra"). L'Audit ha chiesto due occorrenze nel repo: un token
    visto due volte come localita' e' affidabile, uno visto una volta no.
    """
    conteggi: dict[str, int] = {}
    for item in items:
        titolo = item.get("titolo", "")
        for pattern in (PREPOSIZIONE_LUOGO, TOPONIMO_A_INIZIO):
            for m in pattern.finditer(titolo):
                token = normalize_place(m.group(1))
                if len(token) < 4 or token in NON_SONO_LUOGHI:
                    continue
                conteggi[token] = conteggi.get(token, 0) + 1
    return frozenset(t for t, n in conteggi.items() if n >= 2)


def dedupe_eventi(items: list[dict]) -> list[dict]:
    """Riduce i diversi articoli dello stesso incidente a una sola voce.

    Ogni gruppo evento produce il rappresentante (capo), arricchito con:
    - `eventGroupId`: id stabile del gruppo;
    - `fonti`: le notizie raggruppate (titolo, data, fonte, link, score) così
      la UI può mostrare "1 evento · N fonti" ed eventualmente un elenco
      espandibile delle testate che ne hanno parlato.
    Il contatore dei KPI resta quindi "eventi distinti", non notizie.
    """
    global _LUOGHI_RICORRENTI
    _LUOGHI_RICORRENTI = _luoghi_ricorrenti(items)
    _localita_non_nota_titolo.cache_clear()

    ordinati = sorted(items, key=news_datetime, reverse=True)
    # Primo passo: stesso link, stesso articolo. Due titoli che differiscono
    # per una coda ("... Proclamato lo sciopero") non devono produrre due
    # righe ne' due eventi nei KPI.
    gruppi: list[list[dict]] = []
    per_link: dict[str, list[dict]] = {}
    for item in ordinati:
        link = item.get("link")
        if link and link in per_link:
            per_link[link].append(item)
        else:
            gruppo = [item]
            gruppi.append(gruppo)
            if link:
                per_link[link] = gruppo

    # Secondo passo: unisce i gruppi che descrivono lo stesso evento.
    # La soglia vive in is_same_event (nome, eta', luogo noto o non noto,
    # similarita' dei titoli). L'unione e' a chiusura transitiva: se A
    # somiglia a C e B somiglia a C, allora A, B e C sono lo stesso evento
    # anche quando A e B non si somigliano. Con il solo passo greedy questo
    # non succedeva: C veniva assorbito in un gruppo prima che l'altro lo
    # incontrasse, e lo stesso fatto restava spezzato in due (Baveno,
    # 24 ottobre: due gruppi con la stessa testata in entrambi).
    genitore = list(range(len(gruppi)))

    def _radice(x: int) -> int:
        while genitore[x] != x:
            genitore[x] = genitore[genitore[x]]
            x = genitore[x]
        return x

    # Le vittime sono un vincolo anche a livello di gruppo: la chiusura
    # transitiva puo' altrimenti incatenare due eventi diversi passando per
    # articoli che non citano ne' eta' ne' nomi (due fatti in provincia di
    # Palermo finivano nello stesso evento per il solo toponimo).
    eta_gruppo = {
        i: set().union(*(_feat(x)["eta"] for x in gruppo))
        for i, gruppo in enumerate(gruppi)
    }
    nomi_gruppo = {
        i: set().union(*(_feat(x)["nomi"] for x in gruppo))
        for i, gruppo in enumerate(gruppi)
    }

    def _vittime_compatibili(i: int, j: int) -> bool:
        eta_i, eta_j = eta_gruppo[i], eta_gruppo[j]
        # Gruppi con piu' eta' citate descrivono piu' vittime dello stesso
        # fatto: l'eta' non e' piu' un discriminante.
        if len(eta_i) < 2 and len(eta_j) < 2:
            if eta_i and eta_j and not (eta_i & eta_j):
                return False
        nomi_i, nomi_j = nomi_gruppo[i], nomi_gruppo[j]
        if nomi_i and nomi_j and not (nomi_i & nomi_j):
            return False
        return True

    for i in range(len(gruppi)):
        for j in range(i + 1, len(gruppi)):
            ri, rj = _radice(i), _radice(j)
            if ri == rj:
                continue
            if not _vittime_compatibili(ri, rj):
                continue
            if any(is_same_event(a, b) for a in gruppi[i] for b in gruppi[j]):
                genitore[rj] = ri
                eta_gruppo[ri] |= eta_gruppo.pop(rj)
                nomi_gruppo[ri] |= nomi_gruppo.pop(rj)

    fusi: dict[int, list[dict]] = {}
    for i, gruppo in enumerate(gruppi):
        fusi.setdefault(_radice(i), []).extend(gruppo)
    gruppi = list(fusi.values())

    out = []
    for g in gruppi:
        # Il rappresentante è l'articolo più fresco del gruppo, con la
        # localizzazione migliore (provincia/regione nota se disponibile).
        # La categoria guida la scelta: un fatto mortale raccontato poi come
        # analisi (processo, commemorazione) deve restare mortale nel gruppo.
        PRIORITA_CATEGORIA = {"mortale": 3, "grave": 2, "analisi": 1}
        g_ordinato = sorted(
            g,
            key=lambda x: (
                PRIORITA_CATEGORIA.get(x.get("categoria", "analisi"), 0),
                1 if x.get("provincia") or x.get("regione") else 0,
                news_datetime(x),
            ),
            reverse=True,
        )
        capo = g_ordinato[0]
        gid = f"evt-{abs(hash(capo['link'])):012x}"
        for m in g:
            m["eventGroupId"] = gid
        # Una testata che segue lo stesso evento con piu' articoli resta una
        # fonte sola: il sito promette "N testate", non "N articoli".
        viste = {normalize_place(capo.get("fonte", ""))}
        fonti = []
        for m in sorted(g, key=news_datetime, reverse=True):
            if m is capo:
                continue
            testata = normalize_place(m.get("fonte", ""))
            if testata in viste:
                continue
            viste.add(testata)
            fonti.append(
                {
                    "titolo": m.get("titolo"),
                    "data": m.get("data"),
                    "fonte": m.get("fonte"),
                    "link": m.get("link"),
                    "score": m.get("workAccidentScore"),
                }
            )
        capo["fonti"] = fonti
        out.append(capo)
    return out


def dedupe_titoli(items: list[dict]) -> list[dict]:
    """Elimina duplicati tecnici prima della deduplicazione per evento."""
    seen = set()
    out = []
    for it in sorted(items, key=news_datetime, reverse=True):
        key = re.sub(r"[^a-z0-9]+", "", it["titolo"].lower())
        if key in seen:
            continue
        seen.add(key)
        out.append(it)
    return out


def calcola_stats(notizie: list[dict]) -> dict:
    """Statistiche di periodo per KPI e contatore mensile (cronaca congiunturale).

    Conta gli eventi di cronaca (tipo == 'evento') per il loro esito grezzo
    (`esito`), sempre, a prescindere dall'età: la categoria ormai coincide con
    la natura del fatto (mortale/grave, stabile), quindi anche gli eventi
    raccontati settimane fa restano fatti di cronaca nei KPI di periodo.
    I report e i bilanci (tipo 'report') restano fuori per non mischiare
    i fatti con i numeri.
    """
    now = datetime.now(timezone.utc)
    eventi = [
        n for n in notizie
        if n.get("tipo") == "evento" and n.get("esito") in ("mortale", "grave")
    ]

    # Nomi mese in italiano senza dipendere dal locale di sistema (non
    # disponibile in container: it_IT non installato).
    MESI_IT = {
        1: "Gennaio", 2: "Febbraio", 3: "Marzo", 4: "Aprile", 5: "Maggio", 6: "Giugno",
        7: "Luglio", 8: "Agosto", 9: "Settembre", 10: "Ottobre", 11: "Novembre", 12: "Dicembre",
    }

    def giorni(n: dict) -> int:
        return max(0, int((now - news_datetime(n)).total_seconds() / 86400))

    def conta(cond) -> int:
        return sum(1 for n in eventi if cond(n))

    # Finestra mobile 7 giorni vs i 7 giorni precedenti (confronto parità)
    ultimi7 = [n for n in eventi if giorni(n) <= 7]
    precedenti7 = [n for n in eventi if 7 < giorni(n) <= 14]

    def split_categorie(items: list[dict]) -> dict:
        return {
            "mortali": sum(1 for n in items if n["esito"] == "mortale"),
            "gravi": sum(1 for n in items if n["esito"] == "grave"),
            "totale": len(items),
        }

    # Contatore mensile alla data di generazione (per il dato LinkedIn)
    mese_corrente = now.strftime("%Y-%m")
    mese_precedente = (now.replace(day=1) - timedelta(days=1)).strftime("%Y-%m")
    in_mese = [n for n in eventi if news_datetime(n).strftime("%Y-%m") == mese_corrente]
    mese_scorso = [n for n in eventi if news_datetime(n).strftime("%Y-%m") == mese_precedente]

    return {
        "finestra": 365,
        "generatoIl": utc_now(),
        "ultimi7": split_categorie(ultimi7),
        "precedenti7": split_categorie(precedenti7),
        "mese": {
            "codice": mese_corrente,
            "etichetta": f"{MESI_IT[now.month]} {now.year}",
            "mortali": sum(1 for n in in_mese if n["esito"] == "mortale"),
            "totale": len(in_mese),
        },
        "mesePrecedente": {
            "codice": mese_precedente,
            "mortali": sum(1 for n in mese_scorso if n["esito"] == "mortale"),
        },
    }


def carica_archivio() -> list[dict]:
    """Legge le notizie già salvate nel file (archivio storico).

    L'archivio si accumula giorno per giorno: ogni run aggiunge ciò che i
    fetch giornalieri raccolgono e il trim a 365 giorni scarta il resto.
    Non c'è scansione retroattiva del web.
    """
    if not OUT.exists():
        return []
    try:
        payload = json.loads(OUT.read_text(encoding="utf-8"))
        salvate = payload.get("notizie", []) if isinstance(payload, dict) else []
    except (json.JSONDecodeError, OSError):
        return []

    # Il file salvato contiene i CAPI gruppo, non gli articoli assorbiti: le
    # testate "secondarie" vivono solo dentro `fonti`. Rileggerli così
    # com'erano significa riapplicare le nuove regole di deduplica solo al
    # capo, mai ai suoi membri, quindi un gruppo sbagliato resta sbagliato per
    # sempre. Qui si riespandono i membri: ogni run riverifica l'intero
    # archivio con il codice corrente, come già avviene per la
    # classificazione. Costo: più voci da confrontare, ma la finestra è 365
    # giorni e il dedupe è O(n²) su poche migliaia di righe.
    espansi: list[dict] = []
    for voce in salvate:
        if not isinstance(voce, dict):
            continue
        capo = {k: v for k, v in voce.items() if k not in ("fonti", "eventGroupId")}
        espansi.append(capo)
        for membro in voce.get("fonti") or []:
            if not isinstance(membro, dict) or not membro.get("titolo"):
                continue
            riga = dict(capo)
            riga.update({
                "titolo": membro.get("titolo"),
                "data": membro.get("data"),
                "fonte": membro.get("fonte"),
                "link": membro.get("link"),
                "workAccidentScore": membro.get("score", capo.get("workAccidentScore")),
            })
            espansi.append(riga)
    return espansi


def main() -> int:
    archivio = carica_archivio()
    tutti: list[dict] = []
    # Fetch giornaliero: finestra 30 giorni (densa, per la cronaca corrente).
    # L'archivio non va a cercare articoli passati: si accumula con quello
    # che raccogliamo ogni giorno fino a coprire gli ultimi 365 giorni.
    for q in QUERIES:
        try:
            tutti.extend(fetch_rss(q, when="30d"))
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] query '{q}' (30d) fallita: {exc}")

    # Merge con l'archivio già salvato: gli item storici vengono riprocessati
    # dal pipeline attuale (stesse regole, deterministiche), quindi quando i
    # parametri di classificazione migliorano tutto l'archivio si rietichetta
    # da solo. I doppioni per titolo vengono eliminati da dedupe_titoli.
    tutti.extend(archivio)

    filtrate: list[dict] = []
    for n in dedupe_titoli(tutti):
        if is_itinere(n["titolo"]):
            continue
        prov, reg = estrai_luogo(n["titolo"])
        n["provincia"] = prov
        n["regione"] = reg
        n["tipo"] = classify_tipo(n["titolo"], n["fonte"])
        # I riassunti di più eventi ("Tre operai morti a Pistoia, Faenza e
        # Treviso") vanno trattati come report: contengono già eventi contati
        # singolarmente e distorcerebbero i KPI.
        if is_aggregate_report(n["titolo"]):
            n["tipo"] = "report"
        # Esito grezzo dal titolo: resta il gate di ammissione (come prima,
        # solo articoli che segnalano mortale o grave entrano nel dataset).
        n["esito"] = classify(n["titolo"])
        if n["esito"] not in ("mortale", "grave"):
            continue
        # Categoria pubblica: NATURA dell'articolo (fatto mortale/grave o
        # analisi), stabile nel tempo: non cambia con l'età della notizia.
        n["categoria"] = classify_categoria(n["titolo"], n["tipo"])
        score, reasons = work_accident_score(n["titolo"], n["fonte"])
        n["workAccidentScore"] = score
        n["scoreReasons"] = reasons
        n["sintesi"] = "" if n["tipo"] != "evento" else estrai_sintesi(n["titolo"])
        if score < MIN_WORK_ACCIDENT_SCORE:
            continue
        # Perimetro Italia: gli eventi esteri senza alcun riferimento
        # italiano restano fuori dal contatore nazionale.
        if cita_paese_estero(n) and not luogo_italiano(n):
            continue
        filtrate.append(n)

    filtrate = dedupe_eventi(filtrate)
    # Archivio: conserva gli ultimi 365 giorni di cronaca (gli item con data
    # non parsabile cadono, come già succedeva in coda all'ordinamento).
    ora = datetime.now(timezone.utc)
    filtrate = [
        n for n in filtrate
        if (ora - news_datetime(n)).total_seconds() / 86400 <= ARCHIVIO_GIORNI
    ]
    filtrate.sort(key=news_datetime, reverse=True)

    # Le stats devono contare gli EVENTI DISTINTI (un capo per gruppo), non
    # le notizie: altrimenti i KPI tornano gonfiati dai doppioni della cronaca
    # (stesso infortunio raccontato da più testate).
    stats = calcola_stats(filtrate)
    # Copertura reale dell'archivio: la finestra dichiarata è 365 giorni, ma
    # l'archivio si popola giorno per giorno, quindi all'inizio copre meno.
    # Dichiarare 365 quando i dati arrivano a 60 giorni sarebbe falso.
    date_arch = sorted(news_datetime(n) for n in filtrate)
    copertura = {
        "dal": date_arch[0].date().isoformat() if date_arch else None,
        "al": date_arch[-1].date().isoformat() if date_arch else None,
        "giorni": giorni_copertura(date_arch),
        "finestraMassima": ARCHIVIO_GIORNI,
        "nota": (
            "L'archivio si costruisce giorno per giorno e conserva al massimo "
            f"{ARCHIVIO_GIORNI} giorni: la copertura reale è quella indicata da "
            "'giorni', non la finestra massima."
        ),
    }
    payload = {
        "schemaVersion": 8,
        "datasetId": "news_infortuni",
        "generatedAt": utc_now(),
        "fonte": "Google News RSS, filtro WORK_ACCIDENT_SCORE >= 45 (query: infortuni sul lavoro Italia)",
        "periodo": f"archivio {copertura['giorni']} giorni ({copertura['dal']} - {copertura['al']})",
        "copertura": copertura,
        "stats": stats,
        "notizie": filtrate[:MAX_KEEP],
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    # Tiene il registro artifact allineato: il file cambia a ogni esecuzione
    # (radar quotidiano), quindi si aggiorna subito hash e byte count così
    # la validazione in CI (validate-generated-artifacts.py) non fallisce.
    if REGISTRY.exists():
        try:
            registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
            entries = registry if isinstance(registry, list) else registry.get("artifacts", registry)
            if isinstance(entries, dict):
                entries = list(entries.values())
            content = OUT.read_bytes()
            sha = hashlib.sha256(content).hexdigest()
            for entry in entries:
                if isinstance(entry, dict) and entry.get("path") == "src/data/generated/news-infortuni.json":
                    entry["sha256"] = sha
                    entry["bytes"] = len(content)
                    break
            REGISTRY.write_text(json.dumps(registry, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"[registry] aggiornato generated-artifacts.json ({sha[:12]}…)")
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] registro artifact non aggiornato: {exc}")
    print(f"[ok] {len(payload['notizie'])} notizie gravi/mortali -> {OUT}")
    for n in payload["notizie"][:8]:
        print(f"  [{n['categoria']}] score={n['workAccidentScore']} {n['titolo']} | {n.get('provincia')} ({n.get('regione')}) | {n['fonte']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
